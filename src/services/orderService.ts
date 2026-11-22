import { supabase } from '@/lib/supabase';
import { calculateCommission } from '@/lib/utils';
import type { CartItem, Order, SubOrder, SubOrderStatus } from '@/types/models';

export interface CheckoutAddress {
  fullName: string;
  phone: string;
  commune: string;
  addressDetails: string;
  notes?: string;
}

export interface CreateOrderParams {
  buyerId?: string;
  delivery: CheckoutAddress;
  paymentMethod: 'wave' | 'orange_money' | 'cash_on_delivery';
  items: CartItem[];
}

export const orderService = {
  /**
   * Crée la commande globale et effectue le découpage transactionnel
   * en sous-commandes indépendantes par marchand (Order Splitting).
   */
  async createOrder(params: CreateOrderParams): Promise<{ order?: Order; error?: Error }> {
    if (!params.items || params.items.length === 0) {
      return { error: new Error('Le panier est vide.') };
    }

    // 1. Groupement des articles par vendeur
    const grouped = params.items.reduce<Record<string, CartItem[]>>((acc, item) => {
      if (!acc[item.sellerId]) acc[item.sellerId] = [];
      acc[item.sellerId].push(item);
      return acc;
    }, {});

    const deliveryFeePerSeller = 1500; // Frais de coursier standard Abidjan par marchand (1 500 FCFA)
    const sellerIds = Object.keys(grouped);

    // Calculs totaux
    let globalTotalAmount = 0;
    const subOrdersPrepared: SubOrder[] = [];

    sellerIds.forEach((sellerId, idx) => {
      const sellerItems = grouped[sellerId];
      const eligibleAmount = sellerItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const deliveryFee = deliveryFeePerSeller;
      const totalSubOrder = eligibleAmount + deliveryFee;
      const commissionAmount = calculateCommission(eligibleAmount); // 12%

      globalTotalAmount += totalSubOrder;

      subOrdersPrepared.push({
        id: `sub-order-${Date.now()}-${idx + 1}`,
        order_id: '',
        seller_id: sellerId,
        seller: {
          id: sellerId,
          user_id: '',
          shop_name: sellerItems[0]?.sellerName || 'Marchand SAPÉA',
          shop_slug: '',
          commune: params.delivery.commune,
          phone_business: '+225 07 00 00 00 00',
          status: 'active',
          is_active: true,
          id_card_url: '',
          created_at: '',
          updated_at: '',
        },
        eligible_amount_xof: eligibleAmount,
        delivery_fee_xof: deliveryFee,
        total_amount_xof: totalSubOrder,
        commission_amount_xof: commissionAmount,
        status: 'pending_confirmation',
        created_at: new Date().toISOString(),
        items: sellerItems.map((item, itemIdx) => ({
          id: `sub-item-${Date.now()}-${itemIdx}`,
          sub_order_id: `sub-order-${Date.now()}-${idx + 1}`,
          product_id: item.productId,
          product_name: item.name,
          variant_size: item.size,
          variant_color: item.color,
          unit_price_xof: item.price,
          quantity: item.quantity,
          total_price_xof: item.price * item.quantity,
          product_image: item.image,
        })),
      });
    });

    const orderId = `ord-${Date.now()}`;
    const fullOrder: Order = {
      id: orderId,
      buyer_id: params.buyerId || 'guest-buyer',
      total_amount_xof: globalTotalAmount,
      status: 'pending_payment',
      delivery_address: {
        fullName: params.delivery.fullName,
        phone: params.delivery.phone,
        commune: params.delivery.commune,
        details: params.delivery.addressDetails + (params.delivery.notes ? ` (${params.delivery.notes})` : ''),
      },
      payment_method: params.paymentMethod,
      created_at: new Date().toISOString(),
      sub_orders: subOrdersPrepared.map((so) => ({ ...so, order_id: orderId })),
    };

    // Tentative d'insertion Supabase si connecté
    const isMockOrTest = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('placeholder') || import.meta.env.MODE === 'test';
    if (!isMockOrTest) {
      try {
        const { error: ordError } = await supabase.from('orders').insert({
          id: fullOrder.id,
          buyer_id: fullOrder.buyer_id,
          total_amount_xof: fullOrder.total_amount_xof,
          status: 'pending_payment',
          delivery_full_name: params.delivery.fullName,
          delivery_phone: params.delivery.phone,
          delivery_commune: params.delivery.commune,
          delivery_address_details: params.delivery.addressDetails,
          delivery_notes: params.delivery.notes || null,
          payment_method: params.paymentMethod,
        });

        if (!ordError) {
          for (const so of fullOrder.sub_orders || []) {
            await supabase.from('sub_orders').insert({
              id: so.id,
              order_id: fullOrder.id,
              seller_id: so.seller_id,
              eligible_amount_xof: so.eligible_amount_xof,
              delivery_fee_xof: so.delivery_fee_xof,
              total_amount_xof: so.total_amount_xof,
              commission_amount_xof: so.commission_amount_xof,
              status: 'pending_confirmation',
            });
          }
        }
      } catch (err) {
        console.warn('Persistance en mode local simulé:', err);
      }
    }

    // Sauvegarde locale pour la session client
    try {
      localStorage.setItem(`sapea_order_${orderId}`, JSON.stringify(fullOrder));
    } catch {
      // Ignorer erreur storage
    }

    return { order: fullOrder };
  },

  /**
   * Met à jour le statut d'une sous-commande vendeur avec gestion des réservations
   */
  async updateSubOrderStatus(
    subOrderId: string,
    sellerId: string,
    newStatus: SubOrderStatus,
    trackingNotes?: string
  ): Promise<{ error?: Error }> {
    const isMockOrTest = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('placeholder') || import.meta.env.MODE === 'test';

    if (!isMockOrTest) {
      try {
        // Si confirmation par le vendeur, déclencher la réservation de commission (12%)
        if (newStatus === 'confirmed') {
          await supabase.rpc('reserve_commission', {
            p_seller_id: sellerId,
            p_sub_order_id: subOrderId,
            p_eligible_amount: 10000,
          });
        } else if (newStatus === 'cancelled') {
          await supabase.rpc('release_commission', {
            p_sub_order_id: subOrderId,
            p_reason: 'Annulation vendeur',
          });
        }

        const { error } = await supabase
          .from('sub_orders')
          .update({
            status: newStatus,
            delivery_tracking_notes: trackingNotes || null,
            delivered_at: newStatus === 'delivered' ? new Date().toISOString() : null,
          })
          .eq('id', subOrderId);

        if (error) return { error };
      } catch (err: any) {
        return { error: err };
      }
    }

    return {};
  },

  /**
   * Récupère une commande par son identifiant
   */
  getOrderById(orderId: string): Order | null {
    try {
      const raw = localStorage.getItem(`sapea_order_${orderId}`);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignorer
    }
    return null;
  },
};

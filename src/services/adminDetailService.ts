import { supabase } from '@/lib/supabase';
import type { Seller, Product, Order, SubOrder } from '@/types/models';
import type { AdminSellerWallet } from '@/services/adminBackofficeService';

const isSupabaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

function toArray(data: unknown): any[] {
  return Array.isArray(data) ? data : [];
}

export interface SellerDetail {
  seller: Seller;
  userName: string | null;
  userEmail: string | null;
  products: Product[];
  subOrders: SubOrder[];
  wallet: AdminSellerWallet | null;
  topups: Array<Record<string, any>>;
  verificationLogs: Array<Record<string, any>>;
  transactions: Array<Record<string, any>>;
  refunds: Array<Record<string, any>>;
}

export interface OrderDetail {
  order: Order;
  buyerName: string | null;
  buyerPhone: string | null;
  delivery: Record<string, any>;
  subOrders: Array<{
    subOrder: SubOrder;
    sellerName: string | null;
    items: Array<Record<string, any>>;
    reservation: Record<string, any> | null;
  }>;
  refunds: Array<Record<string, any>>;
  disputes: Array<Record<string, any>>;
  transactions: Array<Record<string, any>>;
}

export const adminDetailService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getSellerDetail(sellerId: string): Promise<{ detail?: SellerDetail; error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const [sellerRes, productsRes, subOrdersRes, walletRes, topupsRes, logsRes, txRes, refundsRes] =
        await Promise.all([
          supabase.from('sellers').select('*').eq('id', sellerId).single(),
          supabase.from('products').select('*').eq('seller_id', sellerId).order('created_at', { ascending: false }),
          supabase.from('sub_orders').select('*').eq('seller_id', sellerId).order('created_at', { ascending: false }),
          supabase.from('seller_wallets').select('*').eq('seller_id', sellerId).maybeSingle(),
          supabase.from('wallet_topup_requests').select('*').eq('seller_id', sellerId).order('created_at', { ascending: false }),
          supabase.from('seller_verification_logs').select('*').eq('seller_id', sellerId).order('created_at', { ascending: false }),
          supabase.from('wallet_transactions').select('*').eq('wallet_id', sellerId).order('created_at', { ascending: false }),
          supabase.from('refunds').select('*').eq('seller_id', sellerId).order('created_at', { ascending: false }),
        ]);
      if (sellerRes.error || !sellerRes.data) return { error: new Error('Vendeur introuvable.') };

      const seller = sellerRes.data as unknown as Seller;
      let userName: string | null = null;
      let userEmail: string | null = null;
      if (seller.user_id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, email')
          .eq('id', seller.user_id)
          .maybeSingle();
        if (profile) {
          userName = (profile as any).full_name ?? null;
          userEmail = (profile as any).email ?? null;
        }
      }

      const w = walletRes.data as any;
      const wallet: AdminSellerWallet | null = w
        ? {
            available: Number(w.available_balance || 0),
            reserved: Number(w.reserved_balance || 0),
            total: Number(w.available_balance || 0) + Number(w.reserved_balance || 0),
            restricted: Boolean(w.is_restricted),
            alertThreshold: Number(w.alert_threshold || 0),
          }
        : null;

      return {
        detail: {
          seller,
          userName,
          userEmail,
          products: toArray(productsRes.data) as unknown as Product[],
          subOrders: toArray(subOrdersRes.data) as unknown as SubOrder[],
          wallet,
          topups: toArray(topupsRes.data),
          verificationLogs: toArray(logsRes.data),
          transactions: toArray(txRes.data),
          refunds: toArray(refundsRes.data),
        },
      };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getOrderDetail(orderId: string): Promise<{ detail?: OrderDetail; error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const [orderRes, subOrdersRes, refundsRes] = await Promise.all([
        supabase.from('orders').select('*, buyer:profiles(full_name, phone_number)').eq('id', orderId).single(),
        supabase.from('sub_orders').select('*, seller:sellers(shop_name)').eq('order_id', orderId),
        supabase.from('refunds').select('*').eq('order_id', orderId).order('created_at', { ascending: false }),
      ]);
      if (orderRes.error || !orderRes.data) return { error: new Error('Commande introuvable.') };

      const orderRow = orderRes.data as any;
      const subRows = toArray(subOrdersRes.data);
      const subIds = subRows.map((s: any) => s.id);

      const [itemsRes, reservationsRes, txRes, disputesRes] = await Promise.all([
        subIds.length
          ? supabase.from('sub_order_items').select('*').in('sub_order_id', subIds)
          : Promise.resolve({ data: [], error: null }),
        subIds.length
          ? supabase.from('commission_reservations').select('*').in('sub_order_id', subIds)
          : Promise.resolve({ data: [], error: null }),
        subIds.length
          ? supabase.from('wallet_transactions').select('*').in('sub_order_id', subIds).order('created_at', { ascending: false })
          : Promise.resolve({ data: [], error: null }),
        subIds.length
          ? supabase.from('disputes').select('*').in('sub_order_id', subIds).order('created_at', { ascending: false })
          : Promise.resolve({ data: [], error: null }),
      ]);
      const items = toArray(itemsRes.data);
      const reservations = toArray(reservationsRes.data);
      const disputes = toArray(disputesRes.data);

      const buyer =
        orderRow.buyer && typeof orderRow.buyer === 'object' ? orderRow.buyer : null;

      return {
        detail: {
          order: orderRow as unknown as Order,
          buyerName: buyer ? buyer.full_name ?? null : null,
          buyerPhone: buyer ? buyer.phone_number ?? null : null,
          delivery: {
            fullName: orderRow.delivery_full_name,
            phone: orderRow.delivery_phone,
            commune: orderRow.delivery_commune,
            address: orderRow.delivery_address_details,
            notes: orderRow.delivery_notes,
          },
          subOrders: subRows.map((so: any) => ({
            subOrder: so as unknown as SubOrder,
            sellerName: so.seller && typeof so.seller === 'object' ? so.seller.shop_name ?? null : null,
            items: items.filter((i: any) => i.sub_order_id === so.id),
            reservation: reservations.find((r: any) => r.sub_order_id === so.id) || null,
          })),
          refunds: toArray(refundsRes.data),
          disputes,
          transactions: toArray(txRes.data),
        },
      };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

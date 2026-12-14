import { supabase } from '@/lib/supabase';
import type { Seller, Product, Order, SubOrder, SubOrderItem } from '@/types/models';

// ==============================================================================
// Service back-office : lecture des données réelles (Supabase) et actions
// administrateur traçables (journaux de vérification / modération).
// Toute donnée affichée provient de la base Supabase. En mode hors ligne,
// les listes retournent vide et les actions signalent que Supabase est absent.
// ==============================================================================

const isSupabaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

function toArray(data: unknown): any[] {
  return Array.isArray(data) ? data : [];
}

async function getCurrentUserId(): Promise<string | null> {
  try {
    const { data } = await supabase.auth.getUser();
    return data?.user?.id ?? null;
  } catch {
    return null;
  }
}

// ---------- Types ----------

export interface AdminSellerWallet {
  available: number;
  reserved: number;
  total: number;
  restricted: boolean;
  alertThreshold: number;
}

export interface AdminSellerView {
  seller: Seller;
  userName: string | null;
  productCount: number;
  orderCount: number;
  salesValueXOF: number;
  wallet: AdminSellerWallet | null;
}

export interface AdminProductView {
  product: Product;
  sellerName: string | null;
  categoryName: string | null;
  variantCount: number;
}

export type TopupRequestStatus = 'pending_verification' | 'approved' | 'rejected';

export interface TopupRequestView {
  id: string;
  seller_id: string;
  amount_xof: number;
  payment_method: string;
  payment_reference: string | null;
  proof_url: string | null;
  status: TopupRequestStatus;
  rejection_reason: string | null;
  created_at: string;
  seller_name: string | null;
}

export interface AdminWalletView {
  seller_id: string;
  shop_name: string | null;
  available: number;
  reserved: number;
  total: number;
  restricted: boolean;
  alertThreshold: number;
}

export interface AdminSubOrderView {
  subOrder: SubOrder;
  sellerName: string | null;
  items: SubOrderItem[];
}

export interface AdminOrderView {
  order: Order;
  buyerName: string | null;
  subOrders: AdminSubOrderView[];
}

export interface AdminCommissionView {
  subOrderId: string;
  sellerId: string;
  sellerName: string | null;
  eligibleAmountXOF: number;
  commissionAmountXOF: number;
  commissionCalculatedXOF: number;
  totalAmountXOF: number;
  status: string;
  reservationStatus: string | null;
}

export interface AdminTransactionView {
  id: string;
  transactionType: string;
  amountXOF: number;
  balanceBeforeXOF: number;
  balanceAfterXOF: number;
  paymentReference: string | null;
  notes: string | null;
  createdAt: string;
  subOrderId: string | null;
  sellerId: string | null;
}

// ---------- Service ----------

export const adminBackofficeService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getSellersWithStats(): Promise<{ sellers?: AdminSellerView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { sellers: [] };

    try {
      const [sellersRes, productsRes, subOrdersRes, walletsRes, profilesRes] = await Promise.all([
        supabase.from('sellers').select('*'),
        supabase.from('products').select('seller_id'),
        supabase.from('sub_orders').select('seller_id, total_amount_xof'),
        supabase.from('seller_wallets').select('*'),
        supabase.from('profiles').select('id, full_name'),
      ]);

      if (sellersRes.error || productsRes.error || subOrdersRes.error || walletsRes.error || profilesRes.error) {
        return { error: new Error('Erreur de chargement des vendeurs.') };
      }

      const sellers = toArray(sellersRes.data) as unknown as Seller[];
      const productRows = toArray(productsRes.data) as Array<{ seller_id: string }>;
      const subOrderRows = toArray(subOrdersRes.data) as Array<{ seller_id: string; total_amount_xof: number }>;
      const walletRows = toArray(walletsRes.data) as Array<Record<string, any>>;
      const profileRows = toArray(profilesRes.data) as Array<Record<string, any>>;

      const productCountBySeller = new Map<string, number>();
      for (const p of productRows) {
        productCountBySeller.set(p.seller_id, (productCountBySeller.get(p.seller_id) || 0) + 1);
      }

      const orderCountBySeller = new Map<string, number>();
      const salesBySeller = new Map<string, number>();
      for (const so of subOrderRows) {
        orderCountBySeller.set(so.seller_id, (orderCountBySeller.get(so.seller_id) || 0) + 1);
        salesBySeller.set(so.seller_id, (salesBySeller.get(so.seller_id) || 0) + Number(so.total_amount_xof || 0));
      }

      const walletBySeller = new Map<string, AdminSellerWallet>();
      for (const w of walletRows) {
        const available = Number(w.available_balance || 0);
        const reserved = Number(w.reserved_balance || 0);
        walletBySeller.set(w.seller_id, {
          available,
          reserved,
          total: available + reserved,
          restricted: Boolean(w.is_restricted),
          alertThreshold: Number(w.alert_threshold || 0),
        });
      }

      const nameByUserId = new Map<string, string | null>();
      for (const p of profileRows) {
        nameByUserId.set(p.id, p.full_name || null);
      }

      const result: AdminSellerView[] = sellers.map((seller) => ({
        seller,
        userName: seller.user_id ? (nameByUserId.get(seller.user_id) ?? null) : null,
        productCount: productCountBySeller.get(seller.id) || 0,
        orderCount: orderCountBySeller.get(seller.id) || 0,
        salesValueXOF: salesBySeller.get(seller.id) || 0,
        wallet: walletBySeller.get(seller.id) || null,
      }));

      return { sellers: result };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getProductsWithMeta(): Promise<{ products?: AdminProductView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { products: [] };

    try {
      const [productsRes, variantsRes] = await Promise.all([
        supabase.from('products').select('*, seller:sellers(shop_name), category:categories(name)'),
        supabase.from('product_variants').select('product_id'),
      ]);

      if (productsRes.error || variantsRes.error) {
        return { error: new Error('Erreur de chargement des produits.') };
      }

      const productRows = toArray(productsRes.data) as Array<Record<string, any>>;
      const variantRows = toArray(variantsRes.data) as Array<{ product_id: string }>;

      const variantCountByProduct = new Map<string, number>();
      for (const v of variantRows) {
        variantCountByProduct.set(v.product_id, (variantCountByProduct.get(v.product_id) || 0) + 1);
      }

      const products: AdminProductView[] = productRows.map((row) => {
        const product = row as unknown as Product;
        const seller = row.seller;
        const category = row.category;
        const sellerName = seller && typeof seller === 'object' ? (seller as any).shop_name ?? null : null;
        const categoryName = category && typeof category === 'object' ? (category as any).name ?? null : null;
        return {
          product,
          sellerName,
          categoryName,
          variantCount: variantCountByProduct.get(product.id) || 0,
        };
      });

      return { products };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getTopupRequests(): Promise<{ requests?: TopupRequestView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { requests: [] };

    try {
      const { data, error } = await supabase
        .from('wallet_topup_requests')
        .select('*, seller:sellers(shop_name)')
        .order('created_at', { ascending: false });

      if (error) return { error: new Error(error.message) };

      const rows = toArray(data) as Array<Record<string, any>>;
      const requests: TopupRequestView[] = rows.map((row) => {
        const seller = row.seller;
        return {
          id: row.id,
          seller_id: row.seller_id,
          amount_xof: Number(row.amount_xof || 0),
          payment_method: row.payment_method,
          payment_reference: row.payment_reference ?? null,
          proof_url: row.proof_url ?? null,
          status: row.status as TopupRequestStatus,
          rejection_reason: row.rejection_reason ?? null,
          created_at: row.created_at,
          seller_name: seller && typeof seller === 'object' ? (seller as any).shop_name ?? null : null,
        };
      });

      return { requests };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getWallets(): Promise<{ wallets?: AdminWalletView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { wallets: [] };

    try {
      const { data, error } = await supabase
        .from('seller_wallets')
        .select('*, seller:sellers(shop_name)')
        .order('seller_id', { ascending: true });

      if (error) return { error: new Error(error.message) };

      const rows = toArray(data) as Array<Record<string, any>>;
      const wallets: AdminWalletView[] = rows.map((row) => {
        const seller = row.seller;
        return {
          seller_id: row.seller_id,
          shop_name: seller && typeof seller === 'object' ? (seller as any).shop_name ?? null : null,
          available: Number(row.available_balance || 0),
          reserved: Number(row.reserved_balance || 0),
          total: Number(row.available_balance || 0) + Number(row.reserved_balance || 0),
          restricted: Boolean(row.is_restricted),
          alertThreshold: Number(row.alert_threshold || 0),
        };
      });

      return { wallets };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  // ---------- Actions administrateur ----------

  async setSellerStatus(
    sellerId: string,
    action: 'approve' | 'reject' | 'suspend' | 'reactivate',
    reason?: string
  ): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };

    try {
      const updates: Record<string, unknown> = {};
      let logAction: 'approved' | 'rejected' | 'suspended' | 'reactivated';

      if (action === 'approve') {
        updates.status = 'active';
        updates.is_active = true;
        updates.rejection_reason = null;
        logAction = 'approved';
      } else if (action === 'reject') {
        updates.status = 'rejected';
        updates.is_active = false;
        updates.rejection_reason = reason && reason.trim() ? reason : 'Refusé par l administrateur';
        logAction = 'rejected';
      } else if (action === 'suspend') {
        updates.status = 'suspended';
        updates.is_active = false;
        logAction = 'suspended';
      } else {
        updates.status = 'active';
        updates.is_active = true;
        logAction = 'reactivated';
      }

      const { error } = await supabase.from('sellers').update(updates).eq('id', sellerId);
      if (error) return { error: new Error(error.message) };

      try {
        const adminId = await getCurrentUserId();
        await supabase.from('seller_verification_logs').insert({
          seller_id: sellerId,
          admin_id: adminId,
          action: logAction,
          reason: reason && reason.trim() ? reason : null,
        });
      } catch (logErr) {
        console.warn('Journal de vérification du vendeur indisponible', logErr);
      }

      return {};
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setProductStatus(
    productId: string,
    action: 'approve' | 'reject' | 'archive',
    reason?: string
  ): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };

    try {
      const updates: Record<string, unknown> = {};
      let logAction: 'approved' | 'rejected' | 'archived';

      if (action === 'approve') {
        updates.status = 'approved';
        logAction = 'approved';
      } else if (action === 'reject') {
        updates.status = 'rejected';
        updates.moderation_notes = reason && reason.trim() ? reason : 'Produit rejeté par l administrateur';
        logAction = 'rejected';
      } else {
        updates.status = 'archived';
        logAction = 'archived';
      }

      const { error } = await supabase.from('products').update(updates).eq('id', productId);
      if (error) return { error: new Error(error.message) };

      try {
        const adminId = await getCurrentUserId();
        await supabase.from('product_moderation_logs').insert({
          product_id: productId,
          admin_id: adminId,
          action: logAction,
          reason: reason && reason.trim() ? reason : null,
        });
      } catch (logErr) {
        console.warn('Journal de modération du produit indisponible', logErr);
      }

      return {};
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async reviewTopupRequest(
    requestId: string,
    decision: 'approve' | 'reject',
    reason?: string
  ): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };

    try {
      const { data: req, error: reqError } = await supabase
        .from('wallet_topup_requests')
        .select('*')
        .eq('id', requestId)
        .single();

      if (reqError || !req) return { error: new Error('Demande de recharge introuvable.') };

      const row = req as unknown as Record<string, any>;

      if (decision === 'approve') {
        const { error: rpcError } = await supabase.rpc('credit_wallet_topup', {
          p_seller_id: row.seller_id,
          p_amount: row.amount_xof,
          p_payment_reference: row.payment_reference || 'WAVE-RECHARGE-APPROUVÉE',
          p_proof_url: row.proof_url || null,
        });
        if (rpcError) return { error: new Error(rpcError.message) };
      }

      const adminId = await getCurrentUserId();
      const { error } = await supabase.from('wallet_topup_requests').update({
        status: decision === 'approve' ? 'approved' : 'rejected',
        reviewed_by: adminId,
        reviewed_at: new Date().toISOString(),
        rejection_reason:
          decision === 'reject' ? (reason && reason.trim() ? reason : 'Recharge refusée par l administrateur') : null,
      }).eq('id', requestId);

      if (error) return { error: new Error(error.message) };

      return {};
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  // ---------- Commandes et sous-commandes ----------

  async getOrdersWithSubOrders(): Promise<{ orders?: AdminOrderView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { orders: [] };

    try {
      const [ordersRes, subOrdersRes, itemsRes] = await Promise.all([
        supabase.from('orders').select('*, buyer:profiles(full_name, phone_number)'),
        supabase.from('sub_orders').select('*, seller:sellers(shop_name)'),
        supabase.from('sub_order_items').select('*'),
      ]);

      if (ordersRes.error || subOrdersRes.error || itemsRes.error) {
        return { error: new Error('Erreur de chargement des commandes.') };
      }

      const orders = toArray(ordersRes.data) as Array<Record<string, any>>;
      const subOrderRows = toArray(subOrdersRes.data) as Array<Record<string, any>>;
      const itemRows = toArray(itemsRes.data) as Array<Record<string, any>>;

      const itemsBySubOrder = new Map<string, any[]>();
      for (const item of itemRows) {
        const list = itemsBySubOrder.get(item.sub_order_id) || [];
        list.push(item);
        itemsBySubOrder.set(item.sub_order_id, list);
      }

      const subOrdersByOrder = new Map<string, any[]>();
      for (const so of subOrderRows) {
        const list = subOrdersByOrder.get(so.order_id) || [];
        list.push(so);
        subOrdersByOrder.set(so.order_id, list);
      }

      const ordersView: AdminOrderView[] = orders.map((order) => {
        const buyer = order.buyer;
        return {
          order: order as unknown as Order,
          buyerName: buyer && typeof buyer === 'object' ? (buyer as any).full_name || null : null,
          subOrders: (subOrdersByOrder.get(order.id) || []).map((so) => {
            const seller = so.seller;
            return {
              subOrder: so as unknown as SubOrder,
              sellerName: seller && typeof seller === 'object' ? (seller as any).shop_name || null : null,
              items: itemsBySubOrder.get(so.id) || [],
            };
          }),
        };
      });

      return { orders: ordersView };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getCommissions(): Promise<{ commissions?: AdminCommissionView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { commissions: [] };

    try {
      const { data, error } = await supabase
        .from('sub_orders')
        .select('*, seller:sellers(shop_name), reservation:commission_reservations(*)');

      if (error) return { error: new Error(error.message) };

      const rows = toArray(data) as Array<Record<string, any>>;
      const commissions: AdminCommissionView[] = rows.map((so) => {
        const seller = so.seller;
        const reservation = so.reservation;
        return {
          subOrderId: so.id,
          sellerId: so.seller_id,
          sellerName: seller && typeof seller === 'object' ? (seller as any).shop_name || null : null,
          eligibleAmountXOF: Number(so.eligible_amount_xof || 0),
          commissionAmountXOF: Number(so.commission_amount_xof || 0),
          commissionCalculatedXOF: Math.round((Number(so.eligible_amount_xof || 0) * 0.12) * 100) / 100,
          totalAmountXOF: Number(so.total_amount_xof || 0),
          status: so.status,
          reservationStatus: reservation && typeof reservation === 'object' ? reservation.status : null,
        };
      });

      return { commissions };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getTransactions(): Promise<{ transactions?: AdminTransactionView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { transactions: [] };

    try {
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*, sub_order:sub_orders(seller_id, order_id, total_amount_xof)');

      if (error) return { error: new Error(error.message) };

      const rows = toArray(data) as Array<Record<string, any>>;
      const transactions: AdminTransactionView[] = rows.map((t) => {
        const subOrder = t.sub_order;
        return {
          id: t.id,
          transactionType: t.transaction_type,
          amountXOF: Number(t.amount || 0),
          balanceBeforeXOF: Number(t.balance_before || 0),
          balanceAfterXOF: Number(t.balance_after || 0),
          paymentReference: t.payment_reference || null,
          notes: t.notes || null,
          createdAt: t.created_at,
          subOrderId: subOrder ? subOrder.id : null,
          sellerId: subOrder ? subOrder.seller_id : null,
        };
      });

      return { transactions };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

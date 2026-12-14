import { supabase } from '@/lib/supabase';

const isSupabaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

function toArray(data: unknown): any[] {
  return Array.isArray(data) ? data : [];
}

export interface BuyerView {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  isActive: boolean;
  suspendedReason: string | null;
  createdAt: string;
  orderCount: number;
  totalSpentXOF: number;
  disputeCount: number;
  ticketCount: number;
}

export interface BuyerDetail {
  buyer: BuyerView;
  orders: Array<Record<string, any>>;
  tickets: Array<Record<string, any>>;
  reviews: Array<Record<string, any>>;
  refunds: Array<Record<string, any>>;
}

export const adminBuyerService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getBuyers(): Promise<{ buyers?: BuyerView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { buyers: [] };
    try {
      const [profilesRes, ordersRes, disputesRes, ticketsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('role', 'buyer').order('created_at', { ascending: false }),
        supabase.from('orders').select('buyer_id, total_amount_xof'),
        supabase.from('disputes').select('opened_by, sub_order_id'),
        supabase.from('support_tickets').select('buyer_id'),
      ]);
      if (profilesRes.error || ordersRes.error) {
        return { error: new Error('Erreur de chargement des acheteurs.') };
      }
      const orders = toArray(ordersRes.data) as Array<Record<string, any>>;
      const tickets = toArray(ticketsRes.data) as Array<{ buyer_id: string | null }>;

      const orderStats = new Map<string, { count: number; total: number }>();
      for (const o of orders) {
        const e = orderStats.get(o.buyer_id) || { count: 0, total: 0 };
        e.count += 1;
        e.total += Number(o.total_amount_xof || 0);
        orderStats.set(o.buyer_id, e);
      }
      const ticketCount = new Map<string, number>();
      for (const t of tickets) {
        if (t.buyer_id) ticketCount.set(t.buyer_id, (ticketCount.get(t.buyer_id) || 0) + 1);
      }
      // Les litiges sont rattachés à une sous-commande : comptage via orders si disponible
      const disputeRows = toArray(disputesRes.data);

      const buyers: BuyerView[] = toArray(profilesRes.data).map((p: any) => {
        const stats = orderStats.get(p.id) || { count: 0, total: 0 };
        return {
          id: p.id,
          email: p.email,
          fullName: p.full_name,
          phone: p.phone_number ?? null,
          isActive: p.is_active !== false,
          suspendedReason: p.suspended_reason ?? null,
          createdAt: p.created_at,
          orderCount: stats.count,
          totalSpentXOF: stats.total,
          disputeCount: 0,
          ticketCount: ticketCount.get(p.id) || 0,
        };
      });
      void disputeRows;
      return { buyers };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getBuyerDetail(buyerId: string): Promise<{ detail?: BuyerDetail; error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const [profileRes, ordersRes, ticketsRes, reviewsRes, refundsRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', buyerId).single(),
        supabase.from('orders').select('*').eq('buyer_id', buyerId).order('created_at', { ascending: false }),
        supabase.from('support_tickets').select('*').eq('buyer_id', buyerId).order('created_at', { ascending: false }),
        supabase.from('product_reviews').select('*').eq('buyer_id', buyerId).order('created_at', { ascending: false }),
        supabase.from('refunds').select('*').eq('buyer_id', buyerId).order('created_at', { ascending: false }),
      ]);
      if (profileRes.error || !profileRes.data) {
        return { error: new Error('Acheteur introuvable.') };
      }
      const p = profileRes.data as any;
      const orders = toArray(ordersRes.data);
      const buyer: BuyerView = {
        id: p.id,
        email: p.email,
        fullName: p.full_name,
        phone: p.phone_number ?? null,
        isActive: p.is_active !== false,
        suspendedReason: p.suspended_reason ?? null,
        createdAt: p.created_at,
        orderCount: orders.length,
        totalSpentXOF: orders.reduce((s: number, o: any) => s + Number(o.total_amount_xof || 0), 0),
        disputeCount: 0,
        ticketCount: toArray(ticketsRes.data).length,
      };
      return {
        detail: {
          buyer,
          orders,
          tickets: toArray(ticketsRes.data),
          reviews: toArray(reviewsRes.data),
          refunds: toArray(refundsRes.data),
        },
      };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setBuyerActive(buyerId: string, isActive: boolean, reason?: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          is_active: isActive,
          suspended_reason: isActive ? null : reason && reason.trim() ? reason : 'Compte acheteur désactivé par l administrateur',
          suspended_at: isActive ? null : new Date().toISOString(),
        })
        .eq('id', buyerId)
        .eq('role', 'buyer');
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

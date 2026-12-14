import { supabase } from '@/lib/supabase';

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

export type RefundStatus = 'pending_verification' | 'approved' | 'rejected' | 'completed' | 'failed';

export interface RefundView {
  id: string;
  order_id: string;
  sub_order_id: string | null;
  buyer_id: string;
  seller_id: string | null;
  amount_xof: number;
  reason: string;
  status: RefundStatus;
  payment_method: string | null;
  payment_reference: string | null;
  commission_reversed: boolean;
  rejection_reason: string | null;
  created_at: string;
  buyerName: string | null;
  sellerName: string | null;
}

export interface CreateRefundInput {
  order_id: string;
  sub_order_id?: string;
  buyer_id: string;
  seller_id?: string;
  amount_xof: number;
  reason: string;
  payment_method?: string;
}

export const adminRefundService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getRefunds(): Promise<{ refunds?: RefundView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { refunds: [] };
    try {
      const { data, error } = await supabase
        .from('refunds')
        .select('*, buyer:profiles!refunds_buyer_id_fkey(full_name), seller:sellers(shop_name)')
        .order('created_at', { ascending: false });
      if (error) {
        const fallback = await supabase.from('refunds').select('*').order('created_at', { ascending: false });
        if (fallback.error) return { error: new Error(fallback.error.message) };
        const refunds: RefundView[] = toArray(fallback.data).map((r: any) => ({
          id: r.id,
          order_id: r.order_id,
          sub_order_id: r.sub_order_id ?? null,
          buyer_id: r.buyer_id,
          seller_id: r.seller_id ?? null,
          amount_xof: Number(r.amount_xof || 0),
          reason: r.reason,
          status: r.status as RefundStatus,
          payment_method: r.payment_method ?? null,
          payment_reference: r.payment_reference ?? null,
          commission_reversed: Boolean(r.commission_reversed),
          rejection_reason: r.rejection_reason ?? null,
          created_at: r.created_at,
          buyerName: null,
          sellerName: null,
        }));
        return { refunds };
      }
      const refunds: RefundView[] = toArray(data).map((r: any) => ({
        id: r.id,
        order_id: r.order_id,
        sub_order_id: r.sub_order_id ?? null,
        buyer_id: r.buyer_id,
        seller_id: r.seller_id ?? null,
        amount_xof: Number(r.amount_xof || 0),
        reason: r.reason,
        status: r.status as RefundStatus,
        payment_method: r.payment_method ?? null,
        payment_reference: r.payment_reference ?? null,
        commission_reversed: Boolean(r.commission_reversed),
        rejection_reason: r.rejection_reason ?? null,
        created_at: r.created_at,
        buyerName: r.buyer && typeof r.buyer === 'object' ? r.buyer.full_name ?? null : null,
        sellerName: r.seller && typeof r.seller === 'object' ? r.seller.shop_name ?? null : null,
      }));
      return { refunds };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async createRefund(input: CreateRefundInput): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    if (!input.order_id || !input.buyer_id || !(input.amount_xof > 0) || !input.reason.trim()) {
      return { error: new Error('Commande, acheteur, montant positif et motif sont requis.') };
    }
    try {
      const { error } = await supabase.from('refunds').insert({
        order_id: input.order_id,
        sub_order_id: input.sub_order_id || null,
        buyer_id: input.buyer_id,
        seller_id: input.seller_id || null,
        amount_xof: input.amount_xof,
        reason: input.reason.trim(),
        payment_method: input.payment_method || null,
        status: 'pending_verification',
      });
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async reviewRefund(
    refundId: string,
    decision: 'approve' | 'reject' | 'complete' | 'fail',
    reason?: string,
    commissionReversed?: boolean
  ): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const statusMap: Record<string, RefundStatus> = {
        approve: 'approved',
        reject: 'rejected',
        complete: 'completed',
        fail: 'failed',
      };
      const updates: Record<string, unknown> = {
        status: statusMap[decision],
        reviewed_by: await getCurrentUserId(),
        reviewed_at: new Date().toISOString(),
      };
      if (decision === 'reject') {
        updates.rejection_reason = reason && reason.trim() ? reason : 'Remboursement refusé par l administrateur';
      }
      if (typeof commissionReversed === 'boolean') {
        updates.commission_reversed = commissionReversed;
      }
      const { error } = await supabase.from('refunds').update(updates).eq('id', refundId);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

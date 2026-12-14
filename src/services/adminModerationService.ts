import { supabase } from '@/lib/supabase';

const isSupabaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

const toArray = (data: unknown): any[] => (Array.isArray(data) ? data : []);

// ---------- Types ----------

export interface ProductReviewView {
  id: string;
  product_id: string;
  product_name: string | null;
  buyer_id: string | null;
  buyer_name: string | null;
  rating: number;
  comment: string | null;
  is_hidden: boolean;
  created_at: string;
}

export interface SupportTicketView {
  id: string;
  subject: string;
  description: string;
  category: string | null;
  status: string;
  created_at: string;
  buyer_id: string | null;
  buyer_name: string | null;
}

export interface DisputeView {
  id: string;
  reason: string;
  details: string;
  status: string;
  created_at: string;
  sub_order_id: string;
  seller_name: string | null;
  evidence_urls: string[];
}

// ---------- Service ----------

export const adminModerationService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getProductReviews(): Promise<{ reviews?: ProductReviewView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { reviews: [] };
    try {
      const { data, error } = await supabase
        .from('product_reviews')
        .select('*, product:products(name), buyer:profiles(full_name)')
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { reviews: toArray(data) as unknown as ProductReviewView[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setReviewHidden(id: string, is_hidden: boolean): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('product_reviews').update({ is_hidden }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getSupportTickets(): Promise<{ tickets?: SupportTicketView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { tickets: [] };
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .select('*, buyer:profiles(full_name)')
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { tickets: toArray(data) as unknown as SupportTicketView[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setSupportTicketStatus(id: string, status: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('support_tickets').update({ status }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getDisputes(): Promise<{ disputes?: DisputeView[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { disputes: [] };
    try {
      const { data, error } = await supabase
        .from('disputes')
        .select('*, sub_order:sub_orders(seller:sellers(shop_name))')
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { disputes: toArray(data) as unknown as DisputeView[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setDisputeStatus(id: string, status: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('disputes').update({ status }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getAdminNotifications(): Promise<{ notifications?: any[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { notifications: [] };
    try {
      const { data, error } = await supabase
        .from('platform_notifications')
        .select('*')
        .eq('audience', 'admin')
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { notifications: toArray(data) };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async createPlatformNotification(input: {
    audience: 'buyer' | 'seller' | 'admin';
    title: string;
    body: string;
    type?: string;
  }): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('platform_notifications').insert({
        audience: input.audience,
        title: input.title,
        body: input.body,
        type: input.type || 'info',
      });
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

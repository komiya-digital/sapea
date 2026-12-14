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

// ---------- Types ----------

export interface MarketingBanner {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  link_url: string | null;
  placement: string;
  sort_order: number;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface CreateBannerInput {
  title: string;
  subtitle?: string;
  image_url?: string;
  link_url?: string;
  placement?: string;
  sort_order?: number;
  starts_at?: string;
  ends_at?: string;
}

export interface MarketingCollection {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  category_id: string | null;
  seller_id: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface CreateCollectionInput {
  title: string;
  slug: string;
  description?: string;
  image_url?: string;
  category_id?: string;
  sort_order?: number;
}

export interface MarketingPromotion {
  id: string;
  title: string;
  code: string;
  description: string | null;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_amount_xof: number | null;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  created_at: string;
}

export interface CreatePromotionInput {
  title: string;
  code: string;
  description?: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_amount_xof?: number;
  starts_at?: string;
  ends_at?: string;
}

export type CmsPageKind = 'faq' | 'cgu' | 'privacy' | 'returns' | 'about' | 'other';

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  kind: CmsPageKind;
  content: string;
  is_published: boolean;
  sort_order: number;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCmsPageInput {
  slug: string;
  title: string;
  kind: CmsPageKind;
  content: string;
  is_published?: boolean;
  sort_order?: number;
}

// ---------- Service ----------

export const adminMarketingService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  // ----- Bannières -----
  async getBanners(): Promise<{ banners?: MarketingBanner[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { banners: [] };
    try {
      const { data, error } = await supabase
        .from('marketing_banners')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { banners: toArray(data) as unknown as MarketingBanner[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async createBanner(input: CreateBannerInput): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_banners').insert({
        title: input.title,
        subtitle: input.subtitle || null,
        image_url: input.image_url || null,
        link_url: input.link_url || null,
        placement: input.placement || 'home_hero',
        sort_order: input.sort_order ?? 0,
        starts_at: input.starts_at ? new Date(input.starts_at).toISOString() : null,
        ends_at: input.ends_at ? new Date(input.ends_at).toISOString() : null,
        created_by: await getCurrentUserId(),
      });
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setBannerActive(id: string, is_active: boolean): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_banners').update({ is_active }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async deleteBanner(id: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_banners').delete().eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  // ----- Collections -----
  async getCollections(): Promise<{ collections?: MarketingCollection[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { collections: [] };
    try {
      const { data, error } = await supabase
        .from('marketing_collections')
        .select('*, category:categories(name)')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { collections: toArray(data) as unknown as MarketingCollection[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async createCollection(input: CreateCollectionInput): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_collections').insert({
        title: input.title,
        slug: input.slug,
        description: input.description || null,
        image_url: input.image_url || null,
        category_id: input.category_id || null,
        sort_order: input.sort_order ?? 0,
        created_by: await getCurrentUserId(),
      });
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setCollectionActive(id: string, is_active: boolean): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_collections').update({ is_active }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async deleteCollection(id: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_collections').delete().eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  // ----- Promotions -----
  async getPromotions(): Promise<{ promotions?: MarketingPromotion[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { promotions: [] };
    try {
      const { data, error } = await supabase
        .from('marketing_promotions')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { promotions: toArray(data) as unknown as MarketingPromotion[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async createPromotion(input: CreatePromotionInput): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_promotions').insert({
        title: input.title,
        code: input.code.trim().toUpperCase(),
        description: input.description || null,
        discount_type: input.discount_type,
        discount_value: input.discount_value,
        min_amount_xof: input.min_amount_xof ?? null,
        starts_at: input.starts_at ? new Date(input.starts_at).toISOString() : null,
        ends_at: input.ends_at ? new Date(input.ends_at).toISOString() : null,
        is_active: false,
        created_by: await getCurrentUserId(),
      });
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setPromotionActive(id: string, is_active: boolean): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_promotions').update({ is_active }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async deletePromotion(id: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('marketing_promotions').delete().eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  // ----- Pages CMS -----
  async getCmsPages(): Promise<{ pages?: CmsPage[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { pages: [] };
    try {
      const { data, error } = await supabase
        .from('cms_pages')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { pages: toArray(data) as unknown as CmsPage[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async saveCmsPage(input: CreateCmsPageInput, id?: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const payload = {
        slug: input.slug,
        title: input.title,
        kind: input.kind,
        content: input.content,
        is_published: Boolean(input.is_published),
        sort_order: input.sort_order ?? 0,
        updated_by: await getCurrentUserId(),
      };
      const result = id
        ? await supabase.from('cms_pages').update(payload).eq('id', id)
        : await supabase.from('cms_pages').insert(payload);
      return { error: result.error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setCmsPublished(id: string, is_published: boolean): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('cms_pages').update({ is_published }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async deleteCmsPage(id: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('cms_pages').delete().eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

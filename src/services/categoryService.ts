import { supabase } from '@/lib/supabase';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
}

export interface CreateCategoryInput {
  name: string;
  slug: string;
  icon?: string;
  description?: string;
  sort_order?: number;
}

const isSupabaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    if (!isSupabaseConfigured()) return [];
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) return [];
      return (Array.isArray(data) ? data : []) as unknown as Category[];
    } catch {
      return [];
    }
  },

  async createCategory(input: CreateCategoryInput): Promise<{ category?: Category; error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          name: input.name,
          slug: input.slug,
          icon: input.icon || null,
          description: input.description || null,
          sort_order: input.sort_order ?? 0,
        })
        .select()
        .single();
      if (error || !data) return { error: error || new Error('Erreur création catégorie') };
      return { category: data as unknown as Category };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async updateCategory(
    id: string,
    patch: Partial<Pick<Category, 'name' | 'icon' | 'description' | 'sort_order' | 'is_active'>>
  ): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('categories').update(patch).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setActive(id: string, is_active: boolean): Promise<{ error?: Error }> {
    return this.updateCategory(id, { is_active });
  },
};

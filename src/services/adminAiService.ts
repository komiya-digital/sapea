import { supabase } from '@/lib/supabase';

const isSupabaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_SUPABASE_URL) &&
  !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

export interface AiModelReference {
  id: string;
  code: string;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface AiProductGeneration {
  id: string;
  seller_id: string | null;
  product_id: string | null;
  model_code: string | null;
  prompt: string | null;
  status: 'pending' | 'success' | 'failed';
  cost_estimate: number | null;
  created_at: string;
  seller?: { shop_name: string } | null;
  product?: { name: string } | null;
}

export interface CreateAiModelReferenceInput {
  code: string;
  name: string;
  description?: string;
  image_url?: string;
}

const toArray = (data: unknown): any[] => (Array.isArray(data) ? data : []);

export const adminAiService = {
  isConfigured(): boolean {
    return isSupabaseConfigured();
  },

  async getAiModelReferences(): Promise<{ references?: AiModelReference[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { references: [] };
    try {
      const { data, error } = await supabase.from('ai_model_references').select('*').order('created_at', { ascending: true });
      if (error) return { error: new Error(error.message) };
      return { references: toArray(data) as unknown as AiModelReference[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async createAiModelReference(input: CreateAiModelReferenceInput): Promise<{ reference?: AiModelReference; error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { data, error } = await supabase
        .from('ai_model_references')
        .insert({ code: input.code, name: input.name, description: input.description || null, image_url: input.image_url || null })
        .select()
        .single();
      if (error || !data) return { error: error || new Error('Erreur création référence') };
      return { reference: data as unknown as AiModelReference };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setAiModelActive(id: string, is_active: boolean): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('ai_model_references').update({ is_active }).eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async deleteAiModelReference(id: string): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('ai_model_references').delete().eq('id', id);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getAiProductGenerations(): Promise<{ generations?: AiProductGeneration[]; error?: Error }> {
    if (!isSupabaseConfigured()) return { generations: [] };
    try {
      const { data, error } = await supabase
        .from('ai_product_generations')
        .select('*, seller:sellers(shop_name), product:products(name)')
        .order('created_at', { ascending: false });      if (error) return { error: new Error(error.message) };
      return { generations: toArray(data) as unknown as AiProductGeneration[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getStylistConfig(): Promise<{ config?: Record<string, any>; error?: Error }> {
    if (!isSupabaseConfigured()) return { config: {} };
    try {
      const { data, error } = await supabase.from('stylist_config').select('key, value');
      if (error) return { error: new Error(error.message) };
      const config: Record<string, any> = {};
      for (const row of toArray(data)) {
        config[row.key] = row.value;
      }
      return { config };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async updateStylistConfig(key: string, value: unknown): Promise<{ error?: Error }> {
    if (!isSupabaseConfigured()) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('stylist_config').update({ value }).eq('key', key);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

import { supabase } from '@/lib/supabase';

export interface MarketplaceSetting {
  key: string;
  value: any;
  description: string | null;
  updated_at: string;
}

export const adminSettingsService = {
  async getSettings(): Promise<{ settings?: MarketplaceSetting[]; error?: Error }> {
    try {
      const { data, error } = await supabase.from('marketplace_settings').select('*');
      if (error) return { error: new Error(error.message) };
      return { settings: Array.isArray(data) ? data : [] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async updateSetting(key: string, value: unknown): Promise<{ error?: Error }> {
    try {
      const { error } = await supabase.from('marketplace_settings').update({ value }).eq('key', key);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

import { supabase } from '@/lib/supabase';

const toArray = (data: unknown): any[] => (Array.isArray(data) ? data : []);

export interface AuditLogRow {
  id: string;
  action: string;
  entity_name: string;
  entity_id: string | null;
  metadata: any;
  ip_address: string | null;
  created_at: string;
  user_name: string | null;
}

export const adminAuditService = {
  async getAuditLogs(): Promise<{ logs?: AuditLogRow[]; error?: Error }> {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*, user:profiles(full_name)')
        .order('created_at', { ascending: false });
      if (error) return { error: new Error(error.message) };
      return { logs: toArray(data) as unknown as AuditLogRow[] };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

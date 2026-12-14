import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminAuditService, type AuditLogRow } from '@/services/adminAuditService';
import { formatDateFR } from '@/lib/utils';

export const AdminAuditPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { logs: data, error: err } = await adminAuditService.getAuditLogs();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setLogs(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    return !q || l.action.toLowerCase().includes(q) || l.entity_name.toLowerCase().includes(q) || (l.user_name || '').toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Journal d’Audit</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Traçabilité complète des opérations administratives. Historique immuable.
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher action, ressource ou admin..."
          className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
        />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement du journal...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun événement d’audit</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Action</th>
                <th className="px-4 py-3 text-left">Ressource</th>
                <th className="px-4 py-3 text-left">Admin</th>
                <th className="px-4 py-3 text-left">IP</th>
                <th className="px-4 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 font-heading font-bold text-[#1F1F1F]">{l.action}</td>
                  <td className="px-4 py-3">{l.entity_name}{l.entity_id ? ` (#${l.entity_id.slice(0, 8)})` : ''}</td>
                  <td className="px-4 py-3">{l.user_name || '—'}</td>
                  <td className="px-4 py-3">{l.ip_address || '—'}</td>
                  <td className="px-4 py-3">{formatDateFR(l.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

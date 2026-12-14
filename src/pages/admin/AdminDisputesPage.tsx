import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminModerationService, type DisputeView } from '@/services/adminModerationService';
import { formatDateFR } from '@/lib/utils';

const STATUS_LABELS: Record<string, string> = {
  open: 'Ouvert',
  under_review: 'Sous révision',
  resolved_seller: 'Résolu (vendeur)',
  resolved_buyer: 'Résolu (acheteur)',
  cancelled: 'Annulé',
};

export const AdminDisputesPage: React.FC = () => {
  const [disputes, setDisputes] = useState<DisputeView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { disputes: data, error: err } = await adminModerationService.getDisputes();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setDisputes(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = disputes.filter((d) => {
    const q = search.trim().toLowerCase();
    return !q || d.reason.toLowerCase().includes(q) || d.details.toLowerCase().includes(q) || (d.seller_name || '').toLowerCase().includes(q);
  });

  const handleStatus = async (id: string, status: string) => {
    const { error: err } = await adminModerationService.setDisputeStatus(id, status);
    if (err) {
      setError(err.message);
      return;
    }
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Litiges et Contestations</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Litiges liés aux sous-commandes. Un litige actif doit bloquer la capture automatique de la commission.
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher motif, détails ou vendeur..."
          className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
        />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des litiges...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun litige trouvé</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Motif</th>
                <th className="px-4 py-3 text-left">Détails</th>
                <th className="px-4 py-3 text-left">Vendeur</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((d) => (
                <tr key={d.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 max-w-[220px] truncate">{d.reason}</td>
                  <td className="px-4 py-3 text-[#1F1F1F]/70 max-w-[220px] truncate">{d.details}</td>
                  <td className="px-4 py-3">{d.seller_name || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={d.status === 'cancelled' ? 'charcoal' : d.status === 'resolved_seller' || d.status === 'resolved_buyer' ? 'green' : 'orange'} size="sm">
                      {STATUS_LABELS[d.status] || d.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{formatDateFR(d.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {d.status === 'open' && (
                        <button type="button" onClick={() => handleStatus(d.id, 'under_review')} className="text-xs font-heading font-bold text-[#0B5D3B] hover:underline">
                          Sous-revue
                        </button>
                      )}
                      {d.status === 'under_review' && (
                        <button type="button" onClick={() => handleStatus(d.id, 'resolved_seller')} className="text-xs font-heading font-bold text-[#0B5D3B] hover:underline">
                          Résoudre
                        </button>
                      )}
                      {['open', 'under_review'].includes(d.status) && (
                        <button type="button" onClick={() => handleStatus(d.id, 'cancelled')} className="text-xs font-heading font-bold text-red-600 hover:underline">
                          Annuler
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

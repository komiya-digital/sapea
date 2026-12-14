import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminBackofficeService, type AdminCommissionView } from '@/services/adminBackofficeService';
import { formatFCFA } from '@/lib/utils';

type ReservationFilter = 'all' | 'pending' | 'captured' | 'released';

function matchesFilter(c: AdminCommissionView, filter: ReservationFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'pending':
      return c.reservationStatus === 'pending';
    case 'captured':
      return c.reservationStatus === 'captured';
    case 'released':
      return c.reservationStatus === 'released';
  }
}

export const AdminCommissionsPage: React.FC = () => {
  const [commissions, setCommissions] = useState<AdminCommissionView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ReservationFilter>('all');

  const load = useCallback(async () => {
    setLoading(true);
    const { commissions: data, error: err } = await adminBackofficeService.getCommissions();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setCommissions(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = commissions.filter((c) => {
    const matchFilter = matchesFilter(c, filter);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || (c.sellerName || '').toLowerCase().includes(q) || c.subOrderId.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Commissions SAPÉA (12%)</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Base de calcul = montant éligible des articles (frais de livraison exclus). Le taux de 12 % est appliqué côté serveur.
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      {/* Filtres */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher vendeur ou sous-commande..."
            className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {(['all', 'pending', 'captured', 'released'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg transition ${
                filter === s ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'
              }`}
            >
              {s === 'all' ? 'Toutes' : s === 'pending' ? 'Réservées' : s === 'captured' ? 'Capturées' : 'Libérées'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des commissions...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune commission trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Sous-commande</th>
                <th className="px-4 py-3 text-left">Vendeur</th>
                <th className="px-4 py-3 text-left">Éligible</th>
                <th className="px-4 py-3 text-left">Commission (12%)</th>
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-left">Réservation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((c) => (
                <tr key={c.subOrderId} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 font-mono text-[11px]">{c.subOrderId.slice(0, 8)}</td>
                  <td className="px-4 py-3">{c.sellerName || '—'}</td>
                  <td className="px-4 py-3">{formatFCFA(c.eligibleAmountXOF)}</td>
                  <td className="px-4 py-3">{formatFCFA(c.commissionAmountXOF)}</td>
                  <td className="px-4 py-3">{formatFCFA(c.totalAmountXOF)}</td>
                  <td className="px-4 py-3">
                    <Badge variant="green" size="sm">{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    {c.reservationStatus ? (
                      <Badge variant={c.reservationStatus === 'captured' ? 'green' : c.reservationStatus === 'released' ? 'outline' : 'orange'} size="sm">
                        {c.reservationStatus}
                      </Badge>
                    ) : (
                      '—'
                    )}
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

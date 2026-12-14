import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminAiService, type AiProductGeneration } from '@/services/adminAiService';
import { formatDateFR, formatFCFA } from '@/lib/utils';

export const AdminAiGenerationsPage: React.FC = () => {
  const [generations, setGenerations] = useState<AiProductGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { generations: data, error: err } = await adminAiService.getAiProductGenerations();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setGenerations(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = generations.filter((g) => {
    const q = search.trim().toLowerCase();
    return !q || (g.model_code || '').toLowerCase().includes(q) || (g.prompt || '').toLowerCase().includes(q) || g.id.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Générations de Photos</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Historique des rendus IA par vendeur et par modèle de mannequin de référence.
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par modèle, prompt ou id..."
            className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des générations...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune génération trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Vendeur</th>
                <th className="px-4 py-3 text-left">Produit</th>
                <th className="px-4 py-3 text-left">Modèle</th>
                <th className="px-4 py-3 text-left">Prompt</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-left">Coût estimé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((g) => (
                <tr key={g.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">{formatDateFR(g.created_at)}</td>
                  <td className="px-4 py-3">{g.seller?.shop_name || '—'}</td>
                  <td className="px-4 py-3">{g.product?.name || '—'}</td>
                  <td className="px-4 py-3">{g.model_code || '—'}</td>
                  <td className="px-4 py-3 max-w-[220px] truncate" title={g.prompt || undefined}>{g.prompt || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={g.status === 'success' ? 'green' : g.status === 'failed' ? 'charcoal' : 'orange'} size="sm">
                      {g.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{g.cost_estimate != null ? formatFCFA(g.cost_estimate) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

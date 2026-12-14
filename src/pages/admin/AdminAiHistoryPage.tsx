import React, { useCallback, useEffect, useState } from 'react';
import { Search, History } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminAiService, type AiProductGeneration } from '@/services/adminAiService';
import { formatDateFR } from '@/lib/utils';

type StatusFilter = 'all' | 'pending' | 'success' | 'failed';

export const AdminAiHistoryPage: React.FC = () => {
  const [generations, setGenerations] = useState<AiProductGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const load = useCallback(async () => {
    setLoading(true);
    const { generations: data, error: err } = await adminAiService.getAiProductGenerations();
    if (err) setError(err.message); else { setError(null); setGenerations(data || []); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = generations.filter((g) => {
    const matchFilter = filter === 'all' || g.status === filter;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || (g.model_code || '').toLowerCase().includes(q) || (g.prompt || '').toLowerCase().includes(q) || g.id.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Historique IA</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Journal d’utilisation du Studio IA et du Styliste IA, à partir des générations réellement enregistrées.</p>
      </div>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par modèle, prompt ou id..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {(['all', 'pending', 'success', 'failed'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg transition ${filter === f ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'}`}>
              {f === 'all' ? 'Toutes' : f === 'pending' ? 'En cours' : f === 'success' ? 'Réussies' : 'Échecs'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement de l’historique IA...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><History className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune génération trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Date</th><th className="px-4 py-3 text-left">Vendeur / Produit</th><th className="px-4 py-3 text-left">Modèle</th><th className="px-4 py-3 text-left">Prompt</th><th className="px-4 py-3 text-left">Statut</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((g) => (
                <tr key={g.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">{formatDateFR(g.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="font-heading font-bold text-[#1F1F1F]">{g.seller?.shop_name || '—'}</div>
                    <div className="text-[#1F1F1F]/50">{g.product?.name || ''}</div>
                  </td>
                  <td className="px-4 py-3">{g.model_code || '—'}</td>
                  <td className="px-4 py-3 max-w-[320px] truncate" title={g.prompt || ''}>{g.prompt || '—'}</td>
                  <td className="px-4 py-3"><Badge variant={g.status === 'failed' ? 'charcoal' : 'green'} size="sm">{g.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

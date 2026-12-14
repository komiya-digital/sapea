import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminModerationService, type ProductReviewView } from '@/services/adminModerationService';
import { formatDateFR } from '@/lib/utils';

export const AdminReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<ProductReviewView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { reviews: data, error: err } = await adminModerationService.getProductReviews();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setReviews(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = reviews.filter((r) => {
    const q = search.trim().toLowerCase();
    return !q || (r.product_name || '').toLowerCase().includes(q) || (r.buyer_name || '').toLowerCase().includes(q) || (r.comment || '').toLowerCase().includes(q);
  });

  const handleToggleHidden = async (r: ProductReviewView) => {
    const { error: err } = await adminModerationService.setReviewHidden(r.id, !r.is_hidden);
    if (err) {
      setError(err.message);
      return;
    }
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Modération des Avis</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Consulter les notes et commentaires clients, masquer ou restaurer les avis non conformes.
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher produit, auteur ou commentaire..."
          className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
        />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des avis...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun avis trouvé</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Produit</th>
                <th className="px-4 py-3 text-left">Auteur</th>
                <th className="px-4 py-3 text-left">Note</th>
                <th className="px-4 py-3 text-left">Commentaire</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Visibilité</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">{r.product_name || '—'}</td>
                  <td className="px-4 py-3">{r.buyer_name || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={r.rating >= 4 ? 'green' : r.rating >= 3 ? 'orange' : 'charcoal'} size="sm">
                      {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[#1F1F1F]/70 max-w-[220px] truncate">{r.comment || '—'}</td>
                  <td className="px-4 py-3">{formatDateFR(r.created_at)}</td>
                  <td className="px-4 py-3">{r.is_hidden ? 'Masqué' : 'Visible'}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleHidden(r)}
                      className="text-xs font-heading font-bold text-[#0B5D3B] hover:underline"
                    >
                      {r.is_hidden ? 'Restaurer' : 'Masquer'}
                    </button>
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

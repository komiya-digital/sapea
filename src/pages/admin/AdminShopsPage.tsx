import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Search, CheckCircle, PauseCircle, PlayCircle, Eye } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import { adminBackofficeService, type AdminSellerView } from '@/services/adminBackofficeService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

type ShopFilter = 'all' | 'active' | 'pending' | 'suspended' | 'inactive';
type ConfirmState = { action: 'approve' | 'suspend' | 'reactivate'; seller: AdminSellerView } | null;

export const AdminShopsPage: React.FC = () => {
  const [shops, setShops] = useState<AdminSellerView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ShopFilter>('all');
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { sellers: data, error: err } = await adminBackofficeService.getSellersWithStats();
    if (err) setError(err.message); else { setError(null); setShops(data || []); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleConfirm = async () => {
    if (!confirm) return;
    setSubmitting(true);
    const result = await adminBackofficeService.setSellerStatus(confirm.seller.seller.id, confirm.action);
    setSubmitting(false);
    if (result.error) { setError(result.error.message); return; }
    setFeedback(`Action enregistrée sur la boutique « ${confirm.seller.seller.shop_name} ».`);
    setTimeout(() => setFeedback(null), 3500);
    setConfirm(null);
    await load();
  };

  const filtered = shops.filter((s) => {
    const matchFilter =
      filter === 'all' ||
      (filter === 'active' && s.seller.status === 'active' && s.seller.is_active) ||
      (filter === 'pending' && s.seller.status === 'pending_approval') ||
      (filter === 'suspended' && s.seller.status === 'suspended') ||
      (filter === 'inactive' && !s.seller.is_active);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || s.seller.shop_name.toLowerCase().includes(q) || s.seller.shop_slug.toLowerCase().includes(q) || (s.userName || '').toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Gestion des Boutiques</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Validation, suspension et suivi des boutiques SAPÉA. Une boutique suspendue est masquée du catalogue public et inéligible aux nouvelles commandes.</p>
      </div>
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par boutique, slug ou responsable..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {(['all', 'active', 'pending', 'suspended', 'inactive'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg transition ${filter === f ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'}`}>
              {f === 'all' ? 'Toutes' : f === 'active' ? 'Actives' : f === 'pending' ? 'En attente' : f === 'suspended' ? 'Suspendues' : 'Inactives'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des boutiques...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><Building2 className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune boutique trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Boutique</th><th className="px-4 py-3 text-left">Commune</th><th className="px-4 py-3 text-left">Produits</th><th className="px-4 py-3 text-left">Ventes</th><th className="px-4 py-3 text-left">Inscrite le</th><th className="px-4 py-3 text-left">Statut</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((s) => (
                <tr key={s.seller.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">
                    <Link to={`/admin/vendeurs/${s.seller.id}`} className="font-heading font-bold text-[#0B5D3B] hover:underline">{s.seller.shop_name}</Link>
                    <div className="text-[#1F1F1F]/50">/{s.seller.shop_slug} · {s.userName || '—'}</div>
                  </td>
                  <td className="px-4 py-3">{s.seller.commune}</td>
                  <td className="px-4 py-3">{s.productCount}</td>
                  <td className="px-4 py-3">{formatFCFA(s.salesValueXOF)}</td>
                  <td className="px-4 py-3">{formatDateFR(s.seller.created_at)}</td>
                  <td className="px-4 py-3"><Badge variant={s.seller.status === 'active' && s.seller.is_active ? 'green' : s.seller.status === 'rejected' ? 'charcoal' : 'outline'} size="sm">{s.seller.status}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center justify-end gap-1.5">
                    <Link to={`/admin/vendeurs/${s.seller.id}`}><Button variant="ghost" size="sm"><Eye className="w-3.5 h-3.5 mr-1" /> Fiche</Button></Link>
                    {s.seller.status === 'pending_approval' && (
                      <Button variant="primary" size="sm" onClick={() => setConfirm({ action: 'approve', seller: s })}><CheckCircle className="w-3.5 h-3.5 mr-1" /> Valider</Button>
                    )}
                    {s.seller.status === 'active' && s.seller.is_active && (
                      <Button variant="outline" size="sm" onClick={() => setConfirm({ action: 'suspend', seller: s })}><PauseCircle className="w-3.5 h-3.5 mr-1" /> Suspendre</Button>
                    )}
                    {(s.seller.status === 'suspended' || s.seller.status === 'rejected') && (
                      <Button variant="primary" size="sm" onClick={() => setConfirm({ action: 'reactivate', seller: s })}><PlayCircle className="w-3.5 h-3.5 mr-1" /> Réactiver</Button>
                    )}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirm && (
        <AdminConfirmModal
          isOpen={true}
          title={confirm.action === 'approve' ? 'Valider la boutique' : confirm.action === 'suspend' ? 'Suspendre la boutique' : 'Réactiver la boutique'}
          description={`Boutique « ${confirm.seller.seller.shop_name} » : confirmez-vous cette action ?`}
          confirmLabel={confirm.action === 'approve' ? 'Valider' : confirm.action === 'suspend' ? 'Suspendre' : 'Réactiver'}
          variant={confirm.action === 'suspend' ? 'danger' : 'primary'}
          isSubmitting={submitting}
          onCancel={() => setConfirm(null)}
          onConfirm={() => handleConfirm()}
        />
      )}
    </div>
  );
};

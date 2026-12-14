import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Search, Ban, CheckCircle, Eye } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import { adminBuyerService, type BuyerView } from '@/services/adminBuyerService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

type BuyerFilter = 'all' | 'active' | 'suspended';
type ConfirmState = { buyer: BuyerView } | null;

export const AdminBuyersPage: React.FC = () => {
  const [buyers, setBuyers] = useState<BuyerView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<BuyerFilter>('all');
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { buyers: data, error: err } = await adminBuyerService.getBuyers();
    if (err) setError(err.message); else { setError(null); setBuyers(data || []); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleConfirm = async (reason?: string) => {
    if (!confirm) return;
    setSubmitting(true);
    const result = await adminBuyerService.setBuyerActive(confirm.buyer.id, !confirm.buyer.isActive ? true : false, reason);
    setSubmitting(false);
    if (result.error) { setError(result.error.message); return; }
    setFeedback(confirm.buyer.isActive ? `Compte « ${confirm.buyer.fullName} » désactivé.` : `Compte « ${confirm.buyer.fullName} » réactivé.`);
    setTimeout(() => setFeedback(null), 3500);
    setConfirm(null);
    await load();
  };

  const filtered = buyers.filter((b) => {
    const matchFilter = filter === 'all' || (filter === 'active' ? b.isActive : !b.isActive);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || b.fullName.toLowerCase().includes(q) || b.email.toLowerCase().includes(q) || (b.phone || '').toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Gestion des Acheteurs</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Profils clients, historique de commandes et modération des comptes.</p>
      </div>
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par nom, email ou téléphone..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {(['all', 'active', 'suspended'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg transition ${filter === f ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'}`}>
              {f === 'all' ? 'Tous' : f === 'active' ? 'Actifs' : 'Désactivés'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des acheteurs...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><Users className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun acheteur trouvé</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Acheteur</th><th className="px-4 py-3 text-left">Téléphone</th><th className="px-4 py-3 text-left">Inscrit le</th><th className="px-4 py-3 text-left">Commandes</th><th className="px-4 py-3 text-left">Total dépensé</th><th className="px-4 py-3 text-left">Tickets</th><th className="px-4 py-3 text-left">Statut</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">
                    <Link to={`/admin/acheteurs/${b.id}`} className="font-heading font-bold text-[#0B5D3B] hover:underline">{b.fullName}</Link>
                    <div className="text-[#1F1F1F]/50">{b.email}</div>
                  </td>
                  <td className="px-4 py-3">{b.phone || '—'}</td>
                  <td className="px-4 py-3">{formatDateFR(b.createdAt)}</td>
                  <td className="px-4 py-3">{b.orderCount}</td>
                  <td className="px-4 py-3">{formatFCFA(b.totalSpentXOF)}</td>
                  <td className="px-4 py-3">{b.ticketCount}</td>
                  <td className="px-4 py-3"><Badge variant={b.isActive ? 'green' : 'charcoal'} size="sm">{b.isActive ? 'Actif' : 'Désactivé'}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center justify-end gap-1.5">
                    <Link to={`/admin/acheteurs/${b.id}`}><Button variant="ghost" size="sm"><Eye className="w-3.5 h-3.5 mr-1" /> Fiche</Button></Link>
                    <Button variant={b.isActive ? 'danger' : 'primary'} size="sm" onClick={() => setConfirm({ buyer: b })}>
                      {b.isActive ? <><Ban className="w-3.5 h-3.5 mr-1" /> Désactiver</> : <><CheckCircle className="w-3.5 h-3.5 mr-1" /> Réactiver</>}
                    </Button>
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
          title={confirm.buyer.isActive ? 'Désactiver le compte acheteur' : 'Réactiver le compte acheteur'}
          description={confirm.buyer.isActive
            ? `Le compte de « ${confirm.buyer.fullName} » sera désactivé. Un motif est obligatoire pour la traçabilité.`
            : `Le compte de « ${confirm.buyer.fullName} » sera réactivé.`}
          confirmLabel={confirm.buyer.isActive ? 'Désactiver' : 'Réactiver'}
          requireReason={confirm.buyer.isActive}
          variant={confirm.buyer.isActive ? 'danger' : 'primary'}
          isSubmitting={submitting}
          onCancel={() => setConfirm(null)}
          onConfirm={(reason) => handleConfirm(reason)}
        />
      )}
    </div>
  );
};

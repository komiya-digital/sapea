import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, CheckCircle, XCircle, Banknote, Ban } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import { adminRefundService, type RefundView } from '@/services/adminRefundService';
import { adminBackofficeService, type AdminOrderView } from '@/services/adminBackofficeService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

type RefundFilter = 'all' | 'pending_verification' | 'approved' | 'rejected' | 'completed' | 'failed';
type ReviewAction = 'approve' | 'reject' | 'complete' | 'fail';
type ConfirmState = { refund: RefundView; action: ReviewAction } | null;

const FILTERS: { value: RefundFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'pending_verification', label: 'À vérifier' },
  { value: 'approved', label: 'Approuvés' },
  { value: 'completed', label: 'Terminés' },
  { value: 'rejected', label: 'Refusés' },
  { value: 'failed', label: 'Échecs' },
];

export const AdminRefundsPage: React.FC = () => {
  const [refunds, setRefunds] = useState<RefundView[]>([]);
  const [orders, setOrders] = useState<AdminOrderView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RefundFilter>('all');
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [commissionReversed, setCommissionReversed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ order_id: '', amount_xof: '', reason: '', payment_method: 'wave' });

  const load = useCallback(async () => {
    setLoading(true);
    const [{ refunds: data, error: err }, ordersRes] = await Promise.all([
      adminRefundService.getRefunds(),
      adminBackofficeService.getOrdersWithSubOrders(),
    ]);
    if (err) setError(err.message); else { setError(null); setRefunds(data || []); }
    setOrders(ordersRes.orders || []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  const notify = (m: string) => { setFeedback(m); setTimeout(() => setFeedback(null), 3500); };

  const selectedOrder = orders.find((o) => o.order.id === form.order_id) || null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) { setError('Sélectionnez une commande existante.'); return; }
    const amount = parseInt(form.amount_xof.replace(/\s/g, ''), 10);
    const { error: err } = await adminRefundService.createRefund({
      order_id: selectedOrder.order.id,
      buyer_id: (selectedOrder.order as any).buyer_id,
      amount_xof: amount,
      reason: form.reason.trim(),
      payment_method: form.payment_method || undefined,
    });
    if (err) { setError(err.message); return; }
    setForm({ order_id: '', amount_xof: '', reason: '', payment_method: 'wave' });
    notify('Remboursement enregistré en attente de vérification.');
    await load();
  };

  const handleReview = async (reason?: string) => {
    if (!confirm) return;
    setSubmitting(true);
    const result = await adminRefundService.reviewRefund(confirm.refund.id, confirm.action, reason, commissionReversed);
    setSubmitting(false);
    if (result.error) { setError(result.error.message); return; }
    notify('Décision enregistrée sur le remboursement.');
    setConfirm(null); setCommissionReversed(false);
    await load();
  };

  const filtered = refunds.filter((r) => {
    const matchFilter = filter === 'all' || r.status === filter;
    const q = search.trim().toLowerCase();
    const matchSearch = !q || r.id.toLowerCase().includes(q) || r.order_id.toLowerCase().includes(q) || (r.buyerName || '').toLowerCase().includes(q) || r.reason.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const pendingTotal = refunds.filter((r) => r.status === 'pending_verification').reduce((s, r) => s + r.amount_xof, 0);
  const isRejectConfirm = confirm?.action === 'reject';
  const inputCls = 'mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Remboursements</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Validation manuelle des remboursements. Le client paie directement le vendeur : SAPÉA trace la décision et la contre-passation éventuelle de la commission, sans reversement automatique.
        </p>
      </div>
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="p-4 bg-white"><div className="text-[11px] uppercase tracking-wide text-[#1F1F1F]/55 font-heading font-bold">En attente de vérification</div><div className="font-heading font-extrabold text-lg text-[#1F1F1F]">{formatFCFA(pendingTotal)}</div></Card>
        <Card className="p-4 bg-white"><div className="text-[11px] uppercase tracking-wide text-[#1F1F1F]/55 font-heading font-bold">Total remboursements</div><div className="font-heading font-extrabold text-lg text-[#1F1F1F]">{refunds.length}</div></Card>
        <Card className="p-4 bg-white"><div className="text-[11px] uppercase tracking-wide text-[#1F1F1F]/55 font-heading font-bold">Commissions contre-passées</div><div className="font-heading font-extrabold text-lg text-[#1F1F1F]">{refunds.filter((r) => r.commission_reversed).length}</div></Card>
      </div>

      <Card className="p-5 bg-white border border-[#1F1F1F]/10">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2"><Plus className="w-4 h-4" /> Enregistrer un remboursement</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Commande
            <select required value={form.order_id} onChange={(e) => setForm({ ...form, order_id: e.target.value })} className={inputCls}>
              <option value="">Sélectionner…</option>
              {orders.map((o) => (
                <option key={o.order.id} value={o.order.id}>
                  {o.order.id.slice(0, 8)} — {o.buyerName || 'Acheteur'} — {formatFCFA(o.order.total_amount_xof)}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Montant (FCFA)<input required type="number" min="1" value={form.amount_xof} onChange={(e) => setForm({ ...form, amount_xof: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Moyen de remboursement
            <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className={inputCls}>
              <option value="wave">Wave</option><option value="orange_money">Orange Money</option><option value="mtn_moov">MTN/Moov</option><option value="cash_on_delivery">Espèces</option>
            </select>
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Motif<input required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={inputCls} /></label>
          <Button type="submit" size="sm">Enregistrer (à vérifier)</Button>
        </form>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par référence, acheteur ou motif..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {FILTERS.map((f) => (
            <button key={f.value} type="button" onClick={() => setFilter(f.value)} className={`px-3 py-1.5 rounded-lg transition ${filter === f.value ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'}`}>{f.label}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des remboursements...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><Banknote className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun remboursement trouvé</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Remboursement</th><th className="px-4 py-3 text-left">Commande</th><th className="px-4 py-3 text-left">Montant</th><th className="px-4 py-3 text-left">Motif</th><th className="px-4 py-3 text-left">Date</th><th className="px-4 py-3 text-left">Statut</th><th className="px-4 py-3 text-right">Décision</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">
                    <div className="font-mono text-[11px]">{r.id.slice(0, 8)}</div>
                    <div className="text-[#1F1F1F]/50">{r.buyerName || 'Acheteur'}{r.sellerName ? ` · ${r.sellerName}` : ''}</div>
                  </td>
                  <td className="px-4 py-3"><Link to={`/admin/commandes/${r.order_id}`} className="font-mono text-[11px] font-bold text-[#0B5D3B] hover:underline">{r.order_id.slice(0, 8)}</Link></td>
                  <td className="px-4 py-3">{formatFCFA(r.amount_xof)}{r.commission_reversed && <div className="text-[#0B5D3B]">commission contre-passée</div>}</td>
                  <td className="px-4 py-3">{r.reason}</td>
                  <td className="px-4 py-3">{formatDateFR(r.created_at)}</td>
                  <td className="px-4 py-3"><Badge variant={r.status === 'rejected' || r.status === 'failed' ? 'charcoal' : 'green'} size="sm">{r.status}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center justify-end gap-1.5 flex-wrap">
                    {r.status === 'pending_verification' && (
                      <>
                        <Button variant="primary" size="sm" onClick={() => { setCommissionReversed(false); setConfirm({ refund: r, action: 'approve' }); }}><CheckCircle className="w-3.5 h-3.5 mr-1" /> Approuver</Button>
                        <Button variant="danger" size="sm" onClick={() => { setCommissionReversed(false); setConfirm({ refund: r, action: 'reject' }); }}><XCircle className="w-3.5 h-3.5 mr-1" /> Refuser</Button>
                      </>
                    )}
                    {r.status === 'approved' && (
                      <>
                        <Button variant="primary" size="sm" onClick={() => { setCommissionReversed(false); setConfirm({ refund: r, action: 'complete' }); }}><Banknote className="w-3.5 h-3.5 mr-1" /> Marquer payé</Button>
                        <Button variant="outline" size="sm" onClick={() => { setCommissionReversed(false); setConfirm({ refund: r, action: 'fail' }); }}><Ban className="w-3.5 h-3.5 mr-1" /> Échec</Button>
                      </>
                    )}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {confirm && !isRejectConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#1F1F1F]/10 overflow-hidden">
            <div className="px-5 py-4 border-b border-[#1F1F1F]/10 bg-[#F8F6F1] font-heading font-bold text-sm text-[#1F1F1F]">
              {confirm.action === 'approve' ? 'Approuver le remboursement' : confirm.action === 'reject' ? 'Refuser le remboursement' : confirm.action === 'complete' ? 'Marquer le remboursement comme payé' : 'Marquer le remboursement en échec'}
            </div>
            <div className="p-5 space-y-3">
              <p className="text-xs text-[#1F1F1F]/75">
                {formatFCFA(confirm.refund.amount_xof)} — {confirm.refund.reason}. Cette action est journalisée.
              </p>
              <label className="flex items-center gap-2 text-xs font-heading font-semibold text-[#1F1F1F]">
                <input type="checkbox" checked={commissionReversed} onChange={(e) => setCommissionReversed(e.target.checked)} />
                Commission SAPÉA contre-passée sur ce remboursement
              </label>
            </div>
            <div className="px-5 py-3 bg-[#F8F6F1] flex items-center justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirm(null)} disabled={submitting}>Annuler</Button>
              <Button variant={confirm.action === 'reject' || confirm.action === 'fail' ? 'danger' : 'primary'} size="sm" isLoading={submitting} onClick={() => handleReview(undefined)}>Confirmer</Button>
            </div>
          </div>
        </div>
      )}
      {/* Le refus exige un motif : modale dédiée superposée ci-dessous */}
      {confirm && isRejectConfirm && (
        <AdminConfirmModal
          isOpen={true}
          title="Refuser le remboursement"
          description={`Remboursement de ${formatFCFA(confirm.refund.amount_xof)} : indiquez le motif du refus (obligatoire).`}
          confirmLabel="Refuser"
          requireReason={true}
          variant="danger"
          isSubmitting={submitting}
          onCancel={() => setConfirm(null)}
          onConfirm={(reason) => handleReview(reason)}
        />
      )}
    </div>
  );
};

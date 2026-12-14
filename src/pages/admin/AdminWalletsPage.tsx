import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Search, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import {
  adminBackofficeService,
  type AdminWalletView,
  type TopupRequestView,
} from '@/services/adminBackofficeService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

type RequestFilter = 'all' | 'pending' | 'approved' | 'rejected';

type ConfirmState =
  | { type: 'approve'; request: TopupRequestView }
  | { type: 'reject'; request: TopupRequestView }
  | null;

interface TopupConfirmConfig {
  title: string;
  description: string;
  confirmLabel: string;
  requireReason: boolean;
  variant: 'primary' | 'danger';
}

function buildTopupConfirmConfig(confirm: NonNullable<ConfirmState>): TopupConfirmConfig {
  switch (confirm.type) {
    case 'approve':
      return {
        title: 'Valider la recharge',
        description: `La recharge de ${confirm.request.seller_name} (${formatFCFA(confirm.request.amount_xof)}) sera créditée au portefeuille du vendeur après vérification effective.`,
        confirmLabel: 'Valider',
        requireReason: false,
        variant: 'primary',
      };
    case 'reject':
      return {
        title: 'Refuser la recharge',
        description: `La recharge de ${confirm.request.seller_name} (${formatFCFA(confirm.request.amount_xof)}) sera refusée et ne créera aucun solde.`,
        confirmLabel: 'Refuser',
        requireReason: true,
        variant: 'danger',
      };
  }
}

export const AdminWalletsPage: React.FC = () => {
  const [requests, setRequests] = useState<TopupRequestView[]>([]);
  const [wallets, setWallets] = useState<AdminWalletView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RequestFilter>('all');
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [requestsRes, walletsRes] = await Promise.all([
      adminBackofficeService.getTopupRequests(),
      adminBackofficeService.getWallets(),
    ]);
    if (requestsRes.error || walletsRes.error) {
      setError('Erreur de chargement des demandes de recharge ou des portefeuilles.');
    } else {
      setError(null);
      setRequests(requestsRes.requests || []);
      setWallets(walletsRes.wallets || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (reason?: string) => {
    if (!confirm) return;
    setSubmitting(true);
    const decision = confirm.type === 'approve' ? 'approve' : 'reject';
    const result = await adminBackofficeService.reviewTopupRequest(confirm.request.id, decision, reason);
    setSubmitting(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setConfirm(null);
    setFeedback(
      decision === 'approve'
        ? `Recharge approuvée pour ${confirm.request.seller_name}.`
        : `Recharge refusée pour ${confirm.request.seller_name}.`
    );
    setTimeout(() => setFeedback(null), 4000);
    await load();
  };

  const filtered = requests.filter((r) => {
    const matchFilter = filter === 'all' || r.status === filter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (r.seller_name || '').toLowerCase().includes(q) ||
      (r.payment_reference || '').toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const confirmCfg = confirm ? buildTopupConfirmConfig(confirm) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Recharges & Portefeuilles Vendeurs</h1>
          <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
            Validez les demandes de recharge manuellement. Aucun solde ne peut être crédité sans vérification effective.
          </p>
        </div>
        {requests.filter((r) => r.status === 'pending_verification').length > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-800 text-xs font-bold rounded-full border border-amber-200">
            <AlertTriangle className="w-4 h-4" />
            {requests.filter((r) => r.status === 'pending_verification').length} en attente
          </span>
        )}
      </div>

      {feedback && (
        <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">
          {feedback}
        </div>
      )}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      {/* Filtres */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#1F1F1F]/45" />
          <input
            type="text"
            placeholder="Rechercher vendeur, boutique ou référence..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg transition ${
                filter === s ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'
              }`}
            >
              {s === 'all' ? 'Toutes' : s === 'pending' ? 'En attente' : s === 'approved' ? 'Approuvées' : 'Refusées'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des demandes...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3">
            <Wallet className="w-6 h-6" />
          </div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune demande trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Vendeur</th>
                <th className="px-4 py-3 text-left">Montant</th>
                <th className="px-4 py-3 text-left">Méthode</th>
                <th className="px-4 py-3 text-left">Référence / Preuve</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">
                    <div className="font-heading font-bold text-[#1F1F1F]">{r.seller_name || 'Vendeur'}</div>
                    <div className="text-[#1F1F1F]/50">{r.payment_reference || '—'}</div>
                  </td>
                  <td className="px-4 py-3">{formatFCFA(r.amount_xof)}</td>
                  <td className="px-4 py-3">{r.payment_method}</td>
                  <td className="px-4 py-3">
                    {r.proof_url ? (
                      <a href={r.proof_url} target="_blank" rel="noreferrer" className="text-[#0B5D3B] hover:underline">
                        Voir preuve
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-4 py-3">{formatDateFR(r.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={r.status === 'approved' ? 'green' : r.status === 'rejected' ? 'charcoal' : 'orange'}
                      size="sm"
                    >
                      {r.status === 'approved' ? 'Approuvée' : r.status === 'rejected' ? 'Refusée' : 'En vérification'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {r.status === 'pending_verification' ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <Button variant="primary" size="sm" onClick={() => setConfirm({ type: 'approve', request: r })}>
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Valider
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => setConfirm({ type: 'reject', request: r })}>
                          <XCircle className="w-3.5 h-3.5 mr-1" /> Refuser
                        </Button>
                      </div>
                    ) : (
                      <span className="text-[#1F1F1F]/50">{r.rejection_reason || '—'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Portefeuilles vendeurs */}
      <div>
        <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-[#0B5D3B] mb-3">
          Portefeuilles vendeurs
        </h2>
        {wallets.length === 0 ? (
          <Card className="p-8 text-center bg-white text-xs text-[#1F1F1F]/65">Aucun portefeuille trouvé.</Card>
        ) : (
          <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
            <table className="w-full text-xs">
              <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
                <tr>
                  <th className="px-4 py-3 text-left">Vendeur</th>
                  <th className="px-4 py-3 text-left">Disponible</th>
                  <th className="px-4 py-3 text-left">Réservé</th>
                  <th className="px-4 py-3 text-left">Total</th>
                  <th className="px-4 py-3 text-left">Restreint</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1F1F1F]/5">
                {wallets.map((w) => (
                  <tr key={w.seller_id} className="hover:bg-[#F8F6F1]/60 transition">
                    <td className="px-4 py-3">{w.shop_name || '—'}</td>
                    <td className="px-4 py-3">{formatFCFA(w.available)}</td>
                    <td className="px-4 py-3">{formatFCFA(w.reserved)}</td>
                    <td className="px-4 py-3">{formatFCFA(w.total)}</td>
                    <td className="px-4 py-3">{w.restricted ? <Badge variant="charcoal" size="sm">Oui</Badge> : 'Non'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modale de confirmation */}
      {confirm && confirmCfg && (
        <AdminConfirmModal
          isOpen={true}
          title={confirmCfg.title}
          description={confirmCfg.description}
          confirmLabel={confirmCfg.confirmLabel}
          requireReason={confirmCfg.requireReason}
          reasonPlaceholder="Précisez le motif administratif (obligatoire pour la traçabilité)..."
          variant={confirmCfg.variant}
          isSubmitting={submitting}
          onCancel={() => setConfirm(null)}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
};

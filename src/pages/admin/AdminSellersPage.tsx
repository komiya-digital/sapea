import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, CheckCircle, XCircle, PauseCircle, PlayCircle, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import { adminBackofficeService, type AdminSellerView } from '@/services/adminBackofficeService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

type SellerFilter = 'all' | 'pending' | 'verified' | 'rejected' | 'suspended' | 'inactive';

type ConfirmState =
  | { type: 'approve'; seller: AdminSellerView }
  | { type: 'reject'; seller: AdminSellerView }
  | { type: 'suspend'; seller: AdminSellerView }
  | { type: 'reactivate'; seller: AdminSellerView }
  | null;

interface SellerConfirmConfig {
  title: string;
  description: string;
  confirmLabel: string;
  requireReason: boolean;
  variant: 'primary' | 'danger';
}

function buildSellerConfirmConfig(confirm: NonNullable<ConfirmState>): SellerConfirmConfig {
  switch (confirm.type) {
    case 'approve':
      return {
        title: 'Approuver la boutique',
        description: `La boutique « ${confirm.seller.seller.shop_name} » sera active et pourra commercialiser ses produits.`,
        confirmLabel: 'Approuver',
        requireReason: false,
        variant: 'primary',
      };
    case 'reject':
      return {
        title: 'Refuser la candidature',
        description: `La boutique « ${confirm.seller.seller.shop_name} » sera rejetée. Un motif est obligatoire pour la traçabilité.`,
        confirmLabel: 'Refuser',
        requireReason: true,
        variant: 'danger',
      };
    case 'suspend':
      return {
        title: 'Suspendre la boutique',
        description: `La boutique « ${confirm.seller.seller.shop_name} » sera suspendue : elle ne recevra plus de nouvelles commandes et ses produits seront masqués du catalogue public.`,
        confirmLabel: 'Suspendre',
        requireReason: false,
        variant: 'primary',
      };
    case 'reactivate':
      return {
        title: 'Réactiver la boutique',
        description: `La boutique « ${confirm.seller.seller.shop_name} » sera réactivée.`,
        confirmLabel: 'Réactiver',
        requireReason: false,
        variant: 'primary',
      };
  }
}

const SELLER_STATUS_LABELS: Record<string, string> = {
  'pending_approval': 'En attente',
  'active': 'Vérifié',
  'suspended': 'Suspendu',
  'rejected': 'Refusé',
};

const FILTER_OPTIONS: { value: SellerFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'pending', label: 'En attente' },
  { value: 'verified', label: 'Vérifiés' },
  { value: 'rejected', label: 'Refusés' },
  { value: 'suspended', label: 'Suspendus' },
  { value: 'inactive', label: 'Inactifs' },
];

function matchesFilter(s: AdminSellerView, filter: SellerFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'pending':
      return s.seller.status === 'pending_approval';
    case 'verified':
      return s.seller.status === 'active' && s.seller.is_active;
    case 'rejected':
      return s.seller.status === 'rejected';
    case 'suspended':
      return s.seller.status === 'suspended';
    case 'inactive':
      return !s.seller.is_active;
  }
}

export const AdminSellersPage: React.FC = () => {
  const [sellers, setSellers] = useState<AdminSellerView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<SellerFilter>('all');
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { sellers: data, error: err } = await adminBackofficeService.getSellersWithStats();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setSellers(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (reason?: string) => {
    if (!confirm) return;
    setSubmitting(true);
    const action =
      confirm.type === 'approve'
        ? 'approve'
        : confirm.type === 'reject'
          ? 'reject'
          : confirm.type === 'suspend'
            ? 'suspend'
            : 'reactivate';
    const result = await adminBackofficeService.setSellerStatus(confirm.seller.seller.id, action, reason);
    setSubmitting(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setConfirm(null);
    setFeedback(`Action enregistrée sur « ${confirm.seller.seller.shop_name} ».`);
    setTimeout(() => setFeedback(null), 3500);
    await load();
  };

  const filtered = sellers.filter((s) => {
    const matchFilter = matchesFilter(s, filter);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      s.seller.shop_name.toLowerCase().includes(q) ||
      (s.userName || '').toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const confirmCfg = confirm ? buildSellerConfirmConfig(confirm) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Gestion des Vendeurs</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Validation manuelle des candidatures, suspension et suivi des boutiques SAPÉA.
        </p>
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
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par boutique ou responsable..."
            className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 rounded-lg transition ${
                filter === opt.value
                  ? 'bg-[#0B5D3B] text-white shadow-sm'
                  : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des vendeurs...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3">
            <Store className="w-6 h-6" />
          </div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun vendeur trouvé</p>
          <p className="text-xs text-[#1F1F1F]/65 mt-1">Aucun vendeur ne correspond aux filtres actuels.</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Boutique</th>
                <th className="px-4 py-3 text-left">Responsable</th>
                <th className="px-4 py-3 text-left">Téléphone</th>
                <th className="px-4 py-3 text-left">Ville</th>
                <th className="px-4 py-3 text-left">Inscriptions</th>
                <th className="px-4 py-3 text-left">Produits</th>
                <th className="px-4 py-3 text-left">Commandes</th>
                <th className="px-4 py-3 text-left">Valeur des ventes</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-left">Solde</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((s) => {
                const st = s.seller.status;
                const statusLabel = SELLER_STATUS_LABELS[st] || st;
                return (
                  <tr key={s.seller.id} className="hover:bg-[#F8F6F1]/60 transition">
                    <td className="px-4 py-3">
                      <Link to={`/admin/vendeurs/${s.seller.id}`} className="font-heading font-bold text-[#0B5D3B] hover:underline">{s.seller.shop_name}</Link>
                      <div className="text-[#1F1F1F]/50">{s.seller.shop_slug}</div>
                    </td>
                    <td className="px-4 py-3">{s.userName || '—'}</td>
                    <td className="px-4 py-3">{s.seller.phone_business}</td>
                    <td className="px-4 py-3">{s.seller.commune}</td>
                    <td className="px-4 py-3">{formatDateFR(s.seller.created_at)}</td>
                    <td className="px-4 py-3">{s.productCount}</td>
                    <td className="px-4 py-3">{s.orderCount}</td>
                    <td className="px-4 py-3">{formatFCFA(s.salesValueXOF)}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={st === 'rejected' ? 'charcoal' : st === 'suspended' ? 'outline' : 'green'}
                        size="sm"
                      >
                        {statusLabel}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {s.wallet ? (
                        <div className="text-[#1F1F1F]">
                          {formatFCFA(s.wallet.total)}
                          {s.wallet.restricted && <span className="text-amber-600"> (restreint)</span>}
                        </div>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {st === 'pending_approval' && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setConfirm({ type: 'approve', seller: s })}
                            >
                              <CheckCircle className="w-3.5 h-3.5 mr-1" /> Valider
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setConfirm({ type: 'reject', seller: s })}
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1" /> Refuser
                            </Button>
                          </>
                        )}
                        {st === 'active' && s.seller.is_active && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirm({ type: 'suspend', seller: s })}
                          >
                            <PauseCircle className="w-3.5 h-3.5 mr-1" /> Suspendre
                          </Button>
                        )}
                        {st === 'suspended' && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setConfirm({ type: 'reactivate', seller: s })}
                          >
                            <PlayCircle className="w-3.5 h-3.5 mr-1" /> Réactiver
                          </Button>
                        )}
                        {st === 'rejected' && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => setConfirm({ type: 'reactivate', seller: s })}
                          >
                            <PlayCircle className="w-3.5 h-3.5 mr-1" /> Réactiver
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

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

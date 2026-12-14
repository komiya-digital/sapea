import React, { useCallback, useEffect, useState } from 'react';
import { Package, CheckCircle, XCircle, Archive, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminConfirmModal } from '@/components/admin/AdminConfirmModal';
import {
  adminBackofficeService,
  type AdminProductView,
} from '@/services/adminBackofficeService';
import { formatFCFA } from '@/lib/utils';

type ProductFilter = 'all' | 'pending' | 'approved' | 'rejected' | 'draft' | 'archived';

type ConfirmState =
  | { type: 'approve'; product: AdminProductView }
  | { type: 'reject'; product: AdminProductView }
  | { type: 'archive'; product: AdminProductView }
  | null;

interface ProductConfirmConfig {
  title: string;
  description: string;
  confirmLabel: string;
  requireReason: boolean;
  variant: 'primary' | 'danger';
}

function buildProductConfirmConfig(confirm: NonNullable<ConfirmState>): ProductConfirmConfig {
  switch (confirm.type) {
    case 'approve':
      return {
        title: 'Approuver le produit',
        description: `Le produit « ${confirm.product.product.name} » sera approuvé et publié sur la marketplace.`,
        confirmLabel: 'Approuver',
        requireReason: false,
        variant: 'primary',
      };
    case 'reject':
      return {
        title: 'Rejeter le produit',
        description: `Le produit « ${confirm.product.product.name} » sera rejeté. Un motif est obligatoire pour la traçabilité.`,
        confirmLabel: 'Rejeter',
        requireReason: true,
        variant: 'danger',
      };
    case 'archive':
      return {
        title: 'Archiver le produit',
        description: `Le produit « ${confirm.product.product.name} » sera archivé.`,
        confirmLabel: 'Archiver',
        requireReason: false,
        variant: 'primary',
      };
  }
}

const FILTER_OPTIONS: { value: ProductFilter; label: string }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'pending', label: 'En attente' },
  { value: 'approved', label: 'Approuvés' },
  { value: 'rejected', label: 'Rejetés' },
  { value: 'draft', label: 'Brouillons' },
  { value: 'archived', label: 'Archivés' },
];

function matchesFilter(p: AdminProductView, filter: ProductFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'pending':
      return p.product.status === 'pending_approval';
    case 'approved':
      return p.product.status === 'approved';
    case 'rejected':
      return p.product.status === 'rejected';
    case 'draft':
      return p.product.status === 'draft';
    case 'archived':
      return p.product.status === 'archived';
  }
}

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<AdminProductView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ProductFilter>('all');
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { products: data, error: err } = await adminBackofficeService.getProductsWithMeta();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setProducts(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleConfirm = async (reason?: string) => {
    if (!confirm) return;
    setSubmitting(true);
    const action = confirm.type === 'approve' ? 'approve' : confirm.type === 'reject' ? 'reject' : 'archive';
    const result = await adminBackofficeService.setProductStatus(
      confirm.product.product.id,
      action,
      reason
    );
    setSubmitting(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setConfirm(null);
    setFeedback(`Action enregistrée sur « ${confirm.product.product.name} ».`);
    setTimeout(() => setFeedback(null), 3500);
    await load();
  };

  const filtered = products.filter((p) => {
    const matchFilter = matchesFilter(p, filter);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.product.name.toLowerCase().includes(q) ||
      (p.sellerName || '').toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const confirmCfg = confirm ? buildProductConfirmConfig(confirm) : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Gestion des Produits & Modération</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Chaque article doit respecter les standards de qualité visuelle et de conformité tarifaire SAPÉA.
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
            placeholder="Rechercher par nom, vendeur..."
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
        <Card className="p-12 text-center bg-white">Chargement des produits...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3">
            <Package className="w-6 h-6" />
          </div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun produit trouvé</p>
          <p className="text-xs text-[#1F1F1F]/65 mt-1">Aucun produit ne correspond aux filtres actuels.</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Produit</th>
                <th className="px-4 py-3 text-left">Catégorie</th>
                <th className="px-4 py-3 text-left">Vendeur</th>
                <th className="px-4 py-3 text-left">Prix</th>
                <th className="px-4 py-3 text-left">Variantes</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((p) => {
                const st = p.product.status;
                return (
                  <tr key={p.product.id} className="hover:bg-[#F8F6F1]/60 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.product.images[0] ? (
                          <img
                            src={p.product.images[0]}
                            alt={p.product.name}
                            className="w-10 h-12 object-cover rounded-lg bg-[#F8F6F1]"
                          />
                        ) : (
                          <div className="w-10 h-12 rounded-lg bg-[#F8F6F1] flex items-center justify-center">
                            <Package className="w-4 h-4 text-[#1F1F1F]/40" />
                          </div>
                        )}
                        <div>
                          <div className="font-heading font-bold text-[#1F1F1F]">{p.product.name}</div>
                          <div className="text-[#1F1F1F]/50">{p.product.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{p.categoryName || 'Non classé'}</div>
                      {p.sellerName && <div className="text-[#1F1F1F]/50 text-[11px]">{p.sellerName}</div>}
                    </td>
                    <td className="px-4 py-3">{p.sellerName || '—'}</td>
                    <td className="px-4 py-3">{formatFCFA(p.product.base_price_xof)}</td>
                    <td className="px-4 py-3">{p.variantCount}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          st === 'rejected'
                            ? 'charcoal'
                            : st === 'pending_approval'
                              ? 'orange'
                              : st === 'archived'
                                ? 'outline'
                                : 'green'
                        }
                        size="sm"
                      >
                        {st === 'pending_approval'
                          ? 'En attente'
                          : st === 'approved'
                            ? 'Approuvé'
                            : st === 'rejected'
                              ? 'Rejeté'
                              : st === 'draft'
                                ? 'Brouillon'
                                : 'Archivé'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {st === 'pending_approval' && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setConfirm({ type: 'approve', product: p })}
                            >
                              <CheckCircle className="w-3.5 h-3.5 mr-1" /> Approuver
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setConfirm({ type: 'reject', product: p })}
                            >
                              <XCircle className="w-3.5 h-3.5 mr-1" /> Rejeter
                            </Button>
                          </>
                        )}
                        {st === 'approved' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setConfirm({ type: 'archive', product: p })}
                          >
                            <Archive className="w-3.5 h-3.5 mr-1" /> Archiver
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

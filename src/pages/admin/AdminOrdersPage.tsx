import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminBackofficeService, type AdminOrderView } from '@/services/adminBackofficeService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

type OrderStatusFilter = 'all' | 'pending_payment' | 'paid' | 'processing' | 'completed' | 'cancelled';

const STATUS_LABELS: Record<string, string> = {
  pending_payment: 'En attente de paiement',
  paid: 'Payée',
  processing: 'En préparation',
  completed: 'Terminée',
  cancelled: 'Annulée',
};

const STATUS_FILTERS: { value: OrderStatusFilter; label: string }[] = [
  { value: 'all', label: 'Toutes' },
  { value: 'pending_payment', label: 'À payer' },
  { value: 'paid', label: 'Payées' },
  { value: 'processing', label: 'En préparation' },
  { value: 'completed', label: 'Terminées' },
  { value: 'cancelled', label: 'Annulées' },
];

function matchesFilter(o: AdminOrderView, filter: OrderStatusFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'pending_payment':
      return o.order.status === 'pending_payment';
    case 'paid':
      return o.order.status === 'paid';
    case 'processing':
      return o.order.status === 'processing';
    case 'completed':
      return o.order.status === 'completed';
    case 'cancelled':
      return o.order.status === 'cancelled';
  }
}

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<AdminOrderView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<OrderStatusFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { orders: data, error: err } = await adminBackofficeService.getOrdersWithSubOrders();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setOrders(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = orders.filter((o) => {
    const matchFilter = matchesFilter(o, filter);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (o.buyerName || '').toLowerCase().includes(q) ||
      o.order.id.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const selected = orders.find((o) => o.order.id === selectedId) || null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Gestion des Commandes</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Commandes globales et sous-commandes par vendeur (split multi-vendeurs).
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
            placeholder="Rechercher par acheteur ou numéro de commande..."
            className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {STATUS_FILTERS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFilter(opt.value)}
              className={`px-3 py-1.5 rounded-lg transition ${
                filter === opt.value ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des commandes...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune commande trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Commande</th>
                <th className="px-4 py-3 text-left">Acheteur</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-left">Total</th>
                <th className="px-4 py-3 text-left">Vendeurs</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-right">Détails</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((o) => (
                <tr
                  key={o.order.id}
                  className="hover:bg-[#F8F6F1]/60 transition cursor-pointer"
                  onClick={() => setSelectedId(o.order.id)}
                >
                  <td className="px-4 py-3 font-mono text-[11px]">
                    <Link to={`/admin/commandes/${o.order.id}`} onClick={(e) => e.stopPropagation()} className="font-bold text-[#0B5D3B] hover:underline">
                      {o.order.id.slice(0, 8)}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{o.buyerName || '—'}</td>
                  <td className="px-4 py-3">{formatDateFR(o.order.created_at)}</td>
                  <td className="px-4 py-3">{formatFCFA(o.order.total_amount_xof)}</td>
                  <td className="px-4 py-3">{o.subOrders.length}</td>
                  <td className="px-4 py-3">
                    <Badge variant="green" size="sm">
                      {STATUS_LABELS[o.order.status] || o.order.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-[#0B5D3B] font-heading font-semibold">
                      {selectedId === o.order.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Détail de la commande sélectionnée */}
      {selected && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">
              Commande {selected.order.id.slice(0, 8)}
            </h2>
            <Badge variant="green" size="sm">{STATUS_LABELS[selected.order.status] || selected.order.status}</Badge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>Buyer : <span className="font-heading font-semibold">{selected.buyerName || '—'}</span></div>
            <div>Total : <span className="font-heading font-semibold">{formatFCFA(selected.order.total_amount_xof)}</span></div>
            <div>Mode de paiement : <span className="font-heading font-semibold">{selected.order.payment_method}</span></div>
            <div>Date : <span className="font-heading font-semibold">{formatDateFR(selected.order.created_at)}</span></div>
          </div>

          <h3 className="text-xs font-heading font-bold uppercase tracking-wider text-[#0B5D3B]">
            Sous-commandes ({selected.subOrders.length})
          </h3>
          {selected.subOrders.length === 0 ? (
            <p className="text-xs text-[#1F1F1F]/60">Aucune sous-commande.</p>
          ) : (
            <div className="space-y-3">
              {selected.subOrders.map((so) => (
                <div key={so.subOrder.id} className="border border-[#1F1F1F]/10 rounded-xl p-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading font-bold text-[#1F1F1F]">{so.sellerName || 'Vendeur'}</span>
                    <span className="text-xs">
                      Total : {formatFCFA(so.subOrder.total_amount_xof)} · Commission : {formatFCFA(so.subOrder.commission_amount_xof)}
                    </span>
                  </div>
                  <table className="w-full text-[11px]">
                    <thead className="text-[#1F1F1F]/50 uppercase">
                      <tr>
                        <th className="text-left py-1">Produit</th>
                        <th className="text-left py-1">Taille</th>
                        <th className="text-left py-1">Qté</th>
                        <th className="text-right py-1">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {so.items.map((item) => (
                        <tr key={item.id} className="border-t border-[#1F1F1F]/5">
                          <td className="py-1">{item.product_name}</td>
                          <td className="py-1">{item.variant_size}{item.variant_color ? ` / ${item.variant_color}` : ''}</td>
                          <td className="py-1">{item.quantity}</td>
                          <td className="text-right py-1">{formatFCFA(item.total_price_xof)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

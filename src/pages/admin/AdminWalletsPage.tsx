import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Search,
  Eye,
} from 'lucide-react';
import { formatFCFA } from '@/lib/utils';

interface TopupRequest {
  id: string;
  seller_name: string;
  seller_shop: string;
  amount_xof: number;
  payment_method: 'wave' | 'orange_money' | 'mtn_money';
  payment_reference: string;
  submitted_at: string;
  status: 'pending_verification' | 'approved' | 'rejected';
}

const MOCK_REQUESTS: TopupRequest[] = [
  {
    id: 'req-001',
    seller_name: 'Koné Mariam',
    seller_shop: 'Atelier Kente & Soie',
    amount_xof: 50000,
    payment_method: 'wave',
    payment_reference: 'WAVE-2026-11-22-001',
    submitted_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'pending_verification',
  },
  {
    id: 'req-002',
    seller_name: 'Traoré Ibrahima',
    seller_shop: 'Le Dandy',
    amount_xof: 25000,
    payment_method: 'orange_money',
    payment_reference: 'OM-2026-11-22-002',
    submitted_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: 'approved',
  },
  {
    id: 'req-003',
    seller_name: 'Yao Estelle',
    seller_shop: 'Boutique Lumière',
    amount_xof: 10000,
    payment_method: 'mtn_money',
    payment_reference: 'MTN-2026-11-22-003',
    submitted_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    status: 'rejected',
  },
];

export const AdminWalletsPage: React.FC = () => {
  const [requests, setRequests] = useState<TopupRequest[]>(MOCK_REQUESTS);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending_verification' | 'approved' | 'rejected'>('all');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const handleAction = (id: string, action: 'approve' | 'reject') => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' } : r))
    );
    setActionFeedback(
      action === 'approve'
        ? `✅ Recharge approuvée — le solde du vendeur a été crédité.`
        : `❌ Recharge refusée — le vendeur sera notifié.`
    );
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const filtered = requests.filter((r) => {
    const matchSearch =
      !search ||
      r.seller_name.toLowerCase().includes(search.toLowerCase()) ||
      r.seller_shop.toLowerCase().includes(search.toLowerCase()) ||
      r.payment_reference.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || r.status === filter;
    return matchSearch && matchFilter;
  });

  const pendingCount = requests.filter((r) => r.status === 'pending_verification').length;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-serif">
            Gestion des Portefeuilles Vendeurs
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Validez les demandes de recharge manuellement. Aucun solde ne peut être crédité sans vérification.
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-800 text-xs font-bold rounded-full border border-amber-200">
            <AlertTriangle className="w-4 h-4" />
            {pendingCount} en attente
          </span>
        )}
      </div>

      {actionFeedback && (
        <div className="bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] px-4 py-3 rounded-xl text-sm font-medium">
          {actionFeedback}
        </div>
      )}

      {/* Filtres & recherche */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            placeholder="Rechercher vendeur, boutique ou référence..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 w-full border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl text-xs font-semibold">
          {(['all', 'pending_verification', 'approved', 'rejected'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
                filter === s ? 'bg-white shadow-sm text-stone-900' : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              {s === 'all' && 'Toutes'}
              {s === 'pending_verification' && '⏳ En attente'}
              {s === 'approved' && '✅ Approuvées'}
              {s === 'rejected' && '❌ Refusées'}
            </button>
          ))}
        </div>
      </div>

      {/* Tableau des demandes */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 border-b border-stone-200 text-xs font-semibold text-stone-500 uppercase tracking-wide">
            <tr>
              <th className="px-5 py-3 text-left">Vendeur</th>
              <th className="px-5 py-3 text-left">Montant</th>
              <th className="px-5 py-3 text-left">Méthode & Référence</th>
              <th className="px-5 py-3 text-left">Date</th>
              <th className="px-5 py-3 text-left">Statut</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-stone-400 text-sm">
                  Aucune demande trouvée.
                </td>
              </tr>
            ) : (
              filtered.map((req) => (
                <tr key={req.id} className="hover:bg-stone-50/60 transition">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-stone-900">{req.seller_name}</p>
                    <p className="text-xs text-stone-500">{req.seller_shop}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-bold text-[#0B5D3B]">{formatFCFA(req.amount_xof)}</span>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-xs font-medium text-stone-700">
                      {req.payment_method === 'wave' && '📱 Wave CI'}
                      {req.payment_method === 'orange_money' && '🟠 Orange Money'}
                      {req.payment_method === 'mtn_money' && '🟡 MTN Money'}
                    </p>
                    <p className="font-mono text-[11px] text-stone-400">{req.payment_reference}</p>
                  </td>
                  <td className="px-5 py-4 text-xs text-stone-500">
                    {new Date(req.submitted_at).toLocaleString('fr-CI', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        req.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : req.status === 'rejected'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {req.status === 'approved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {req.status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
                      {req.status === 'pending_verification' && <Clock className="w-3.5 h-3.5" />}
                      {req.status === 'approved' && 'Approuvé'}
                      {req.status === 'rejected' && 'Refusé'}
                      {req.status === 'pending_verification' && 'En vérification'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {req.status === 'pending_verification' ? (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleAction(req.id, 'approve')}
                          className="px-3 py-1.5 bg-[#0B5D3B] hover:bg-[#08482E] text-white text-xs font-semibold rounded-lg transition flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Valider
                        </button>
                        <button
                          onClick={() => handleAction(req.id, 'reject')}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-lg border border-red-200 transition flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Refuser
                        </button>
                      </div>
                    ) : (
                      <button className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition">
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Résumé financier */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Recharges approuvées', value: requests.filter((r) => r.status === 'approved').reduce((s, r) => s + r.amount_xof, 0), color: 'text-[#0B5D3B]' },
          { label: 'En attente de validation', value: requests.filter((r) => r.status === 'pending_verification').reduce((s, r) => s + r.amount_xof, 0), color: 'text-amber-700' },
          { label: 'Recharges refusées', value: requests.filter((r) => r.status === 'rejected').reduce((s, r) => s + r.amount_xof, 0), color: 'text-red-600' },
          { label: 'Nombre total de demandes', value: null, count: requests.length, color: 'text-stone-900' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
            <p className="text-xs text-stone-500 mb-1">{stat.label}</p>
            <p className={`text-lg font-extrabold font-serif ${stat.color}`}>
              {stat.value !== null ? formatFCFA(stat.value) : stat.count}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

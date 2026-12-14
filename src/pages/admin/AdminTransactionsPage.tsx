import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminBackofficeService, type AdminTransactionView } from '@/services/adminBackofficeService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

const TX_LABELS: Record<string, string> = {
  topup: 'Recharge portefeuille',
  commission_reservation: 'Réservation commission',
  commission_capture: 'Capture commission',
  reservation_release: 'Libération réservation',
  admin_adjustment: 'Ajustement admin',
};

export const AdminTransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<AdminTransactionView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { transactions: data, error: err } = await adminBackofficeService.getTransactions();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setTransactions(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = transactions.filter((t) => {
    const q = search.trim().toLowerCase();
    return !q || (t.paymentReference || '').toLowerCase().includes(q) || t.id.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Journal des Transactions Financières</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Grand livre immuable des mouvements des portefeuilles vendeurs.
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par référence, id..."
            className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des transactions...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune transaction trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Montant</th>
                <th className="px-4 py-3 text-left">Solde après</th>
                <th className="px-4 py-3 text-left">Référence</th>
                <th className="px-4 py-3 text-left">Sujet</th>
                <th className="px-4 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">
                    <Badge variant="teal" size="sm">{TX_LABELS[t.transactionType] || t.transactionType}</Badge>
                  </td>
                  <td className="px-4 py-3">{formatFCFA(t.amountXOF)}</td>
                  <td className="px-4 py-3">{formatFCFA(t.balanceAfterXOF)}</td>
                  <td className="px-4 py-3">{t.paymentReference || '—'}</td>
                  <td className="px-4 py-3">
                    {t.sellerId ? `Vendeur ${t.sellerId.slice(0, 8)}` : '—'}
                  </td>
                  <td className="px-4 py-3">{formatDateFR(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

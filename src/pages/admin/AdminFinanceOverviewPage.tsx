import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Percent, Wallet, ArrowDownToLine, Receipt, Banknote, FileSpreadsheet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminBackofficeService } from '@/services/adminBackofficeService';
import { adminRefundService } from '@/services/adminRefundService';
import { formatFCFA } from '@/lib/utils';

interface FinanceKpis {
  salesValue: number;
  commissions: number;
  walletAvailable: number;
  walletReserved: number;
  pendingTopups: number;
  pendingTopupsAmount: number;
  pendingRefunds: number;
  pendingRefundsAmount: number;
  orderCount: number;
}

const empty: FinanceKpis = {
  salesValue: 0, commissions: 0, walletAvailable: 0, walletReserved: 0,
  pendingTopups: 0, pendingTopupsAmount: 0, pendingRefunds: 0, pendingRefundsAmount: 0, orderCount: 0,
};

export const AdminFinanceOverviewPage: React.FC = () => {
  const [kpis, setKpis] = useState<FinanceKpis>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [{ commissions: comms, error: e1 }, { wallets, error: e2 }, { requests, error: e3 }, { orders, error: e4 }, { refunds, error: e5 }] =
      await Promise.all([
        adminBackofficeService.getCommissions(),
        adminBackofficeService.getWallets(),
        adminBackofficeService.getTopupRequests(),
        adminBackofficeService.getOrdersWithSubOrders(),
        adminRefundService.getRefunds(),
      ]);
    const firstErr = e1 || e2 || e3 || e4 || e5;
    if (firstErr) setError(firstErr.message);

    const orderList = orders || [];
    const pendingTopups = (requests || []).filter((r) => r.status === 'pending_verification');
    const pendingRefunds = (refunds || []).filter((r) => r.status === 'pending_verification');

    setKpis({
      salesValue: orderList.reduce((s, o) => s + Number(o.order.total_amount_xof || 0), 0),
      commissions: (comms || []).reduce((s, c) => s + c.commissionAmountXOF, 0),
      walletAvailable: (wallets || []).reduce((s, w) => s + w.available, 0),
      walletReserved: (wallets || []).reduce((s, w) => s + w.reserved, 0),
      pendingTopups: pendingTopups.length,
      pendingTopupsAmount: pendingTopups.reduce((s, r) => s + r.amount_xof, 0),
      pendingRefunds: pendingRefunds.length,
      pendingRefundsAmount: pendingRefunds.reduce((s, r) => s + r.amount_xof, 0),
      orderCount: orderList.length,
    });
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const cards = [
    { label: 'Valeur des ventes (commandes)', value: formatFCFA(kpis.salesValue), hint: `${kpis.orderCount} commande(s) · le client paie le vendeur directement`, icon: Landmark },
    { label: 'Commissions SAPÉA (12 %)', value: formatFCFA(kpis.commissions), hint: 'Montant éligible hors livraison, taux figé à la commande', icon: Percent },
    { label: 'Portefeuilles — disponible', value: formatFCFA(kpis.walletAvailable), hint: 'Crédit prépayé vendeur, réservé aux commissions', icon: Wallet },
    { label: 'Portefeuilles — réservé', value: formatFCFA(kpis.walletReserved), hint: 'Commissions en attente de capture après livraison', icon: Wallet },
    { label: 'Recharges à vérifier', value: `${kpis.pendingTopups} · ${formatFCFA(kpis.pendingTopupsAmount)}`, hint: 'Validation admin manuelle requise', icon: ArrowDownToLine },
    { label: 'Remboursements à vérifier', value: `${kpis.pendingRefunds} · ${formatFCFA(kpis.pendingRefundsAmount)}`, hint: 'Aucun reversement automatique', icon: Banknote },
  ];

  const links = [
    { to: '/admin/commissions', label: 'Commissions', icon: Percent },
    { to: '/admin/wallets', label: 'Portefeuilles vendeurs', icon: Wallet },
    { to: '/admin/recharges', label: 'Recharges', icon: ArrowDownToLine },
    { to: '/admin/transactions', label: 'Transactions', icon: Receipt },
    { to: '/admin/remboursements', label: 'Remboursements', icon: Banknote },
    { to: '/admin/rapports-financiers', label: 'Rapports financiers', icon: FileSpreadsheet },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Vue Financière</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Synthèse des ventes, des commissions SAPÉA de 12 % et des crédits prépayés vendeurs. La valeur des ventes n’est pas un chiffre d’affaires SAPÉA.
        </p>
      </div>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}
      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement de la vue financière...</Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((c) => (
              <Card key={c.label} className="p-5 bg-white">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wide text-[#1F1F1F]/55 font-heading font-bold">{c.label}</span>
                  <c.icon className="w-5 h-5 text-[#0B5D3B]" />
                </div>
                <div className="font-heading font-extrabold text-xl text-[#1F1F1F] mt-2">{c.value}</div>
                <p className="text-[11px] text-[#1F1F1F]/60 mt-1">{c.hint}</p>
              </Card>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="bg-white border border-[#1F1F1F]/10 rounded-2xl p-4 flex flex-col items-center gap-2 text-center hover:border-[#0B5D3B]/40 hover:shadow-sapea-card transition">
                <l.icon className="w-6 h-6 text-[#0B5D3B]" />
                <span className="text-xs font-heading font-bold text-[#1F1F1F]">{l.label}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

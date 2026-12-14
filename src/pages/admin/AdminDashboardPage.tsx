import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Store,
  Users,
  PackageCheck,
  AlertCircle,
  Landmark,
  Wallet,
  Percent,
  Calendar,
  Database,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatFCFA } from '@/lib/utils';
import { useAdminContext } from '@/layouts/AdminLayout';
import {
  adminDashboardService,
  type AdminDashboardMetrics,
  type DashboardDateRange,
  type DashboardPeriod,
} from '@/services/adminDashboardService';
import { AdminCharts } from '@/components/admin/AdminCharts';

const PERIOD_OPTIONS: { value: DashboardPeriod; label: string }[] = [
  { value: 'today', label: "Aujourd'hui" },
  { value: '7d', label: '7 derniers jours' },
  { value: '30d', label: '30 derniers jours' },
  { value: '90d', label: '90 derniers jours' },
  { value: 'year', label: 'Cette année' },
  { value: 'custom', label: 'Personnalisée' },
];

export const AdminDashboardPage: React.FC = () => {
  const adminCtx = useAdminContext();
  const [range, setRange] = useState<DashboardDateRange>({ period: '30d' });
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    adminDashboardService
      .getMetrics(range)
      .then((data) => {
        if (!cancelled) setMetrics(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [range]);

  const c = metrics?.commercial;
  const f = metrics?.financial;

  return (
    <div className="space-y-6">
      {/* Header + Period Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-heading font-extrabold text-[#1F1F1F]">
              Tableau de bord central SAPÉA
            </h1>
            {adminCtx && (
              <Badge variant="green" size="sm">
                {adminCtx.roleLabel}
              </Badge>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
            Supervision en temps réel des ventes, commissions de 12%, portefeuilles prépayés et modération.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-xl border border-[#1F1F1F]/10 shadow-xs">
          <Calendar className="w-4 h-4 text-[#0B5D3B] ml-2 mr-1" />
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setRange((prev) => ({ ...prev, period: opt.value }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-heading font-semibold transition-all ${
                range.period === opt.value
                  ? 'bg-[#0B5D3B] text-white shadow-xs'
                  : 'text-[#1F1F1F]/70 hover:bg-[#F8F6F1]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {range.period === 'custom' && (
        <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-[#1F1F1F]/10">
          <label className="text-xs font-heading font-semibold text-[#1F1F1F]">
            Du :
            <input
              type="date"
              value={range.startDate || ''}
              onChange={(e) => setRange((prev) => ({ ...prev, startDate: e.target.value }))}
              className="ml-2 px-2 py-1 rounded border border-[#1F1F1F]/20 text-xs"
            />
          </label>
          <label className="text-xs font-heading font-semibold text-[#1F1F1F]">
            Au :
            <input
              type="date"
              value={range.endDate || ''}
              onChange={(e) => setRange((prev) => ({ ...prev, endDate: e.target.value }))}
              className="ml-2 px-2 py-1 rounded border border-[#1F1F1F]/20 text-xs"
            />
          </label>
        </div>
      )}

      {/* Honest Supabase Connection Notice */}
      {!loading && metrics && !metrics.isConnected && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <Database className="w-5 h-5 text-[#F7931E] shrink-0 mt-0.5" />
          <div>
            <p className="font-heading font-bold">Mode local sans instance Supabase connectée</p>
            <p className="mt-0.5 text-amber-800">
              Aucun chiffre fictif n’est affiché. Configurez <code className="font-mono">VITE_SUPABASE_URL</code> et{' '}
              <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> pour afficher les statistiques réelles de la marketplace.
            </p>
          </div>
        </div>
      )}

      {/* Indicateurs Commerciaux */}
      <section className="space-y-3">
        <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-[#0B5D3B]">
          Indicateurs commerciaux
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {[
            { label: 'Commandes (période)', value: c?.totalOrders ?? 0, sub: `Aujourd'hui : ${c?.ordersToday ?? 0}`, icon: ShoppingBag, to: '/admin/commandes' },
            { label: 'Commandes semaine / mois', value: `${c?.ordersWeek ?? 0} / ${c?.ordersMonth ?? 0}`, sub: 'Suivi multi-vendeurs', icon: ShoppingBag, to: '/admin/commandes' },
            { label: 'Produits publiés', value: c?.publishedProducts ?? 0, sub: `${c?.pendingProducts ?? 0} en attente`, icon: PackageCheck, to: '/admin/produits' },
            { label: 'Vendeurs & boutiques actifs', value: c?.activeSellers ?? 0, sub: `${c?.pendingSellers ?? 0} à vérifier`, icon: Store, to: '/admin/vendeurs' },
            { label: 'Acheteurs & utilisateurs', value: c?.registeredBuyers ?? 0, sub: `${c?.activeUsers ?? 0} comptes totaux`, icon: Users, to: '/admin/acheteurs' },
            { label: 'Litiges ouverts', value: c?.openDisputes ?? 0, sub: 'À examiner', icon: AlertCircle, to: '/admin/litiges' },
          ].map((item) => (
            <Link key={item.label} to={item.to} className="block group">
              <Card className="p-4 bg-white h-full border border-[#1F1F1F]/10 group-hover:border-[#0B5D3B]/40 transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-heading font-semibold text-[#1F1F1F]/65">{item.label}</span>
                  <item.icon className="w-4 h-4 text-[#0B5D3B] shrink-0" />
                </div>
                <p className="text-xl font-heading font-extrabold text-[#1F1F1F] mt-2">
                  {loading ? '—' : item.value}
                </p>
                <p className="text-[11px] text-[#16A085] font-medium mt-1">{item.sub}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Indicateurs Financiers (Distinction stricte GMV vs CA SAPÉA vs Portefeuilles vendeurs) */}
      <section className="space-y-3">
        <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-[#0B5D3B]">
          Indicateurs financiers (distinction comptable stricte)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-5 bg-white border-l-4 border-l-[#1F1F1F] border border-[#1F1F1F]/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-heading font-bold text-[#1F1F1F]/70 uppercase">
                Valeur des ventes (Vendeurs)
              </span>
              <Landmark className="w-4 h-4 text-[#1F1F1F]/60" />
            </div>
            <p className="text-2xl font-heading font-extrabold text-[#1F1F1F] mt-2">
              {loading ? '—' : formatFCFA(f?.totalOrdersValueXOF ?? 0)}
            </p>
            <p className="text-[11px] text-[#1F1F1F]/65 mt-1">
              Base articles éligibles hors livraison : {formatFCFA(f?.soldItemsValueXOF ?? 0)}
            </p>
          </Card>

          <Card className="p-5 bg-white border-l-4 border-l-[#0B5D3B] border border-[#1F1F1F]/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-heading font-bold text-[#0B5D3B] uppercase">
                Chiffre d&apos;affaires SAPÉA (12%)
              </span>
              <Percent className="w-4 h-4 text-[#0B5D3B]" />
            </div>
            <p className="text-2xl font-heading font-extrabold text-[#0B5D3B] mt-2">
              {loading ? '—' : formatFCFA(f?.capturedCommissionsXOF ?? 0)}
            </p>
            <p className="text-[11px] text-[#1F1F1F]/65 mt-1">
              Réservées en attente : {formatFCFA(f?.pendingCommissionsXOF ?? 0)} · Théorique :{' '}
              {formatFCFA(f?.theoreticalCommissionsXOF ?? 0)}
            </p>
          </Card>

          <Card className="p-5 bg-white border-l-4 border-l-[#F7931E] border border-[#1F1F1F]/10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-heading font-bold text-[#8d4f00] uppercase">
                Crédits prépayés vendeurs
              </span>
              <Wallet className="w-4 h-4 text-[#F7931E]" />
            </div>
            <p className="text-2xl font-heading font-extrabold text-[#1F1F1F] mt-2">
              {loading ? '—' : formatFCFA(f?.totalWalletBalanceXOF ?? 0)}
            </p>
            <p className="text-[11px] text-[#1F1F1F]/65 mt-1">
              Disponible : {formatFCFA(f?.walletAvailableXOF ?? 0)} · Réservé :{' '}
              {formatFCFA(f?.walletReservedXOF ?? 0)}
            </p>
          </Card>
        </div>
      </section>

      {/* Graphiques */}
      <AdminCharts
        series={metrics?.series || []}
        categoryBreakdown={metrics?.categoryBreakdown || []}
      />
    </div>
  );
};

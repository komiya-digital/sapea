import React, { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import {
  adminReportService,
  toCSV,
  type ReportData,
  type ReportType,
} from '@/services/adminReportService';

type PeriodFilter = 'today' | '7d' | '30d' | '90d' | 'year' | 'custom';

const PERIODS: { value: PeriodFilter; label: string }[] = [
  { value: 'today', label: 'Aujourd’hui' },
  { value: '7d', label: '7 derniers jours' },
  { value: '30d', label: '30 derniers jours' },
  { value: '90d', label: '90 derniers jours' },
  { value: 'year', label: 'Cette année' },
  { value: 'custom', label: 'Période personnalisée' },
];

const REPORT_TYPES: { value: ReportType; label: string }[] = [
  { value: 'period', label: 'Ventes par période' },
  { value: 'seller', label: 'Ventes par vendeur' },
  { value: 'category', label: 'Ventes par catégorie' },
  { value: 'commissions', label: 'Commissions par sous-commande' },
  { value: 'wallets', label: 'Portefeuilles vendeurs' },
  { value: 'topups', label: 'Recharges approuvées' },
  { value: 'disputes', label: 'Litiges' },
  { value: 'refunds', label: 'Remboursements' },
  { value: 'audit', label: 'Journal d’audit' },
];

function getScopeStart(filter: PeriodFilter, customFrom?: string): Date | null {
  if (filter !== 'custom') {
    const now = new Date();
    if (filter === 'today') return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (filter === '7d') return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    if (filter === '30d') return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    if (filter === '90d') return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    return new Date(now.getFullYear(), 0, 1);
  }
  if (!customFrom) return null;
  const d = new Date(customFrom);
  return isNaN(d.getTime()) ? null : d;
}

export const AdminReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState<ReportType>('period');
  const [period, setPeriod] = useState<PeriodFilter>('30d');
  const [customFrom, setCustomFrom] = useState('');
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const scopeStart = getScopeStart(period, customFrom);
    const result = await adminReportService.getReportData(reportType, scopeStart);
    setData(result);
    setLoading(false);
  }, [reportType, period, customFrom]);

  useEffect(() => {
    load();
  }, [load]);

  const handleExportCsv = () => {
    if (!data) return;
    const csv = toCSV(data.columns, data.rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.title.replace(/[^a-zA-Z0-9]+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Rapports et Exports</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Générés à partir des données réelles de Supabase. Export CSV disponible (Excel non connecté).
        </p>
      </div>

      {/* Filtres */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {PERIODS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => setPeriod(p.value)}
              className={`px-3 py-1.5 rounded-lg transition ${
                period === p.value ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {period === 'custom' && (
          <input
            type="date"
            value={customFrom}
            onChange={(e) => setCustomFrom(e.target.value)}
            className="rounded-lg border border-[#1F1F1F]/20 p-2 text-xs"
          />
        )}
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {REPORT_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setReportType(t.value)}
              className={`px-3 py-1.5 rounded-lg transition ${
                reportType === t.value ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement du rapport...</Card>
      ) : !data ? (
        <Card className="p-12 text-center bg-white">Aucun rapport.</Card>
      ) : (
        <Card className="p-5 bg-white space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">{data.title}</h2>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-white bg-[#0B5D3B] px-3 py-1.5 rounded-lg"
            >
              <Download className="w-3.5 h-3.5" /> Exporter CSV
            </button>
          </div>
          <div className="bg-white rounded-xl border border-[#1F1F1F]/10 overflow-auto max-h-[480px]">
            <table className="w-full text-xs">
              <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
                {data.columns.map((c) => (
                  <th key={c} className="px-3 py-2 text-left">{c}</th>
                ))}
              </thead>
              <tbody className="divide-y divide-[#1F1F1F]/5">
                {data.rows.map((row, i) => (
                  <tr key={i} className="hover:bg-[#F8F6F1]/60 transition">
                    {data.columns.map((c) => (
                      <td key={c} className="px-3 py-2">{String(row[c] ?? '')}</td>
                    ))}
                  </tr>
                ))}
                {data.rows.length === 0 && (
                  <tr>
                    <td colSpan={data.columns.length} className="px-3 py-4 text-center text-[#1F1F1F]/60">Aucune donnée pour la période sélectionnée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

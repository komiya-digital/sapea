import React from 'react';
import { Card } from '@/components/ui/Card';
import { formatFCFA } from '@/lib/utils';
import type { CategoryDistributionPoint, TimeSeriesPoint } from '@/services/adminDashboardService';

interface AdminChartsProps {
  series: TimeSeriesPoint[];
  categoryBreakdown: CategoryDistributionPoint[];
}

export const AdminCharts: React.FC<AdminChartsProps> = ({ series, categoryBreakdown }) => {
  const maxSales = Math.max(...series.map((s) => s.salesXOF), 1);
  const maxCatCount = Math.max(...categoryBreakdown.map((c) => c.count), 1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Évolution des ventes & commissions */}
      <Card className="lg:col-span-7 p-5 bg-white border border-[#1F1F1F]/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-heading font-bold text-sm text-[#1F1F1F]">
              Évolution des ventes &amp; commissions SAPÉA
            </h3>
            <p className="text-xs text-[#1F1F1F]/60">
              Comparaison journalière entre valeur des ventes et commissions 12%
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-heading font-semibold">
            <span className="flex items-center gap-1 text-[#0B5D3B]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0B5D3B]" /> Ventes
            </span>
            <span className="flex items-center gap-1 text-[#F7931E]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#F7931E]" /> Commissions
            </span>
          </div>
        </div>

        {series.length === 0 ? (
          <div className="h-52 flex items-center justify-center rounded-xl bg-[#F8F6F1] text-xs text-[#1F1F1F]/55">
            Aucune transaction enregistrée sur cette période dans Supabase.
          </div>
        ) : (
          <div className="h-52 flex items-end gap-2 pt-4 pb-2 overflow-x-auto">
            {series.slice(-14).map((pt) => {
              const salesH = Math.max(6, Math.round((pt.salesXOF / maxSales) * 145));
              const commH = Math.max(4, Math.round((pt.commissionsXOF / maxSales) * 145));
              return (
                <div key={pt.label} className="flex-1 min-w-[28px] flex flex-col items-center gap-1 group">
                  <div className="flex items-end gap-1 h-40">
                    <div
                      title={`Ventes : ${formatFCFA(pt.salesXOF)}`}
                      className="w-3 rounded-t bg-[#0B5D3B] transition-all group-hover:opacity-85"
                      style={{ height: `${salesH}px` }}
                    />
                    <div
                      title={`Commissions : ${formatFCFA(pt.commissionsXOF)}`}
                      className="w-2.5 rounded-t bg-[#F7931E] transition-all group-hover:opacity-85"
                      style={{ height: `${commH}px` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#1F1F1F]/60 font-medium">{pt.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Répartition par catégorie */}
      <Card className="lg:col-span-5 p-5 bg-white border border-[#1F1F1F]/10">
        <div className="mb-4">
          <h3 className="font-heading font-bold text-sm text-[#1F1F1F]">
            Répartition du catalogue par catégorie
          </h3>
          <p className="text-xs text-[#1F1F1F]/60">Produits réels enregistrés dans la base</p>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="h-52 flex items-center justify-center rounded-xl bg-[#F8F6F1] text-xs text-[#1F1F1F]/55">
            Aucune catégorie / produit disponible pour cette période.
          </div>
        ) : (
          <div className="space-y-3">
            {categoryBreakdown.slice(0, 6).map((cat) => {
              const pct = Math.round((cat.count / maxCatCount) * 100);
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-heading font-semibold text-[#1F1F1F]">{cat.name}</span>
                    <span className="text-[#1F1F1F]/70 font-medium">{cat.count} produits</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F8F6F1] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#16A085] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};

import React from 'react';
import { Store, PackageCheck, AlertCircle, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const AdminDashboardPage: React.FC = () => {
  const kpis = [
    { label: 'Vendeurs en attente KYC', value: '3', action: 'Valider', icon: Store, color: 'text-amber-600' },
    { label: 'Produits à modérer', value: '12', action: 'Examiner', icon: PackageCheck, color: 'text-blue-600' },
    { label: 'Litiges ouverts', value: '0', action: 'Consulter', icon: AlertCircle, color: 'text-green-600' },
    { label: 'Commissions perçues (Mois)', value: '184 200 FCFA', icon: TrendingUp, color: 'text-emerald-700' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-extrabold text-slate-900">
            Administration Centrale SAPÉA
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Supervision du catalogue, validation des commerçants et contrôle financier.
          </p>
        </div>
        <Badge variant="charcoal" size="md">
          Environnement Sécurisé Supabase
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-4 bg-white flex flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-slate-500 font-medium">{k.label}</p>
                <p className="text-2xl font-heading font-extrabold text-slate-900 mt-1">{k.value}</p>
              </div>
              <div className={`p-2 rounded-lg bg-slate-100 ${k.color}`}>
                <k.icon className="w-5 h-5" />
              </div>
            </div>
            {k.action && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <Button variant="outline" size="sm" className="w-full text-xs">
                  {k.action}
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};

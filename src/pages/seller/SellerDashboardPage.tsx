import React from 'react';
import { Wallet, Package, ShoppingBag, AlertTriangle, ArrowUpRight, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatFCFA } from '@/lib/utils';

export const SellerDashboardPage: React.FC = () => {
  // Exemple d'état du portefeuille vendeur
  const wallet = {
    available_balance: 32500,
    reserved_balance: 7200, // 12% des commandes en cours de livraison
    alert_threshold: 5000,
    is_restricted: false,
  };

  const metrics = [
    { label: 'Ventes Réalisées (Mois)', value: '425 000 FCFA', icon: TrendingUp, color: 'text-sapea-green-primary' },
    { label: 'Commandes en Cours', value: '4 commandes', icon: ShoppingBag, color: 'text-sapea-orange' },
    { label: 'Articles Actifs en Ligne', value: '18 références', icon: Package, color: 'text-sapea-teal' },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-extrabold text-sapea-charcoal">
            Tableau de Bord Vendeur
          </h1>
          <p className="text-xs text-sapea-charcoal-muted mt-1">
            Gérez vos stocks, vos commandes et votre portefeuille de commissions SAPÉA (12%).
          </p>
        </div>
        <Badge variant="green" size="md">
          Boutique Active & Vérifiée
        </Badge>
      </div>

      {/* Wallet Card (Crucial for SAPÉA prepaid model) */}
      <Card className="p-6 bg-gradient-to-br from-white to-sapea-cream border-2 border-sapea-green-primary/30 shadow-sapea-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sapea-charcoal-light/10">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-sapea-green-primary text-white rounded-sapea">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-heading font-semibold text-sapea-charcoal-muted uppercase tracking-wider">
                Portefeuille Prépayé Commissions SAPÉA
              </p>
              <h2 className="text-2xl sm:text-3xl font-heading font-extrabold text-sapea-green-primary">
                {formatFCFA(wallet.available_balance)}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="secondary" size="md" className="shadow-sm">
              <ArrowUpRight className="w-4 h-4 mr-1.5" />
              Recharger par Wave
            </Button>
          </div>
        </div>

        <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-sapea-charcoal-muted block">Commissions Réservées (en cours) :</span>
            <span className="font-heading font-bold text-sapea-orange text-sm">{formatFCFA(wallet.reserved_balance)}</span>
          </div>
          <div>
            <span className="text-sapea-charcoal-muted block">Seuil d'alerte configuré :</span>
            <span className="font-heading font-bold text-sapea-charcoal text-sm">{formatFCFA(wallet.alert_threshold)}</span>
          </div>
          <div>
            <span className="text-sapea-charcoal-muted block">Statut de réservation :</span>
            <span className="text-sapea-green-deep font-bold flex items-center gap-1">
              ✓ Solvable (Commandes autorisées)
            </span>
          </div>
        </div>

        {wallet.available_balance <= wallet.alert_threshold && (
          <div className="mt-4 p-3 bg-sapea-orange-light text-sapea-orange-dark rounded-sapea text-xs font-heading flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>Attention : Votre solde approche du seuil minimal. Rechargez pour continuer à recevoir des commandes.</span>
          </div>
        )}
      </Card>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {metrics.map((m) => (
          <Card key={m.label} className="p-4 bg-white flex items-center gap-4">
            <div className={`p-3 rounded-sapea bg-sapea-cream ${m.color}`}>
              <m.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-sapea-charcoal-muted font-heading">{m.label}</p>
              <p className="text-lg font-heading font-bold text-sapea-charcoal mt-0.5">{m.value}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

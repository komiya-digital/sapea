import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface AdminModulePlaceholderPageProps {
  title: string;
  phase: string;
  description: string;
}

export const AdminModulePlaceholderPage: React.FC<AdminModulePlaceholderPageProps> = ({
  title,
  phase,
  description,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading font-extrabold text-[#1F1F1F]">{title}</h1>
          <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">{description}</p>
        </div>
        <Badge variant="orange" size="sm">
          Planifié · {phase}
        </Badge>
      </div>

      <Card className="p-6 bg-white border border-[#1F1F1F]/10 text-xs sm:text-sm text-[#1F1F1F]/75">
        Ce module fait partie de la feuille de route d’implémentation progressive. Les fondations RBAC et la sécurité
        d’accès pour cette route sont déjà actives.
      </Card>
    </div>
  );
};

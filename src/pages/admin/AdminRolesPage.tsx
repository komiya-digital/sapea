import React, { useCallback, useEffect, useState } from 'react';
import { Check, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import {
  adminRbacService,
  ADMIN_ROLE_LABELS,
  ADMIN_ROLE_PERMISSIONS,
  ALL_ADMIN_ROLE_CODES,
  type AdminPermissionKey,
} from '@/services/adminRbacService';

const ALL_PERMISSIONS_ORDERED: AdminPermissionKey[] = [
  'dashboard.view',
  'sellers.view',
  'sellers.manage',
  'shops.manage',
  'buyers.view',
  'buyers.manage',
  'products.view',
  'products.moderate',
  'categories.manage',
  'orders.view',
  'orders.manage',
  'finance.view',
  'finance.manage',
  'ai.manage',
  'support.manage',
  'marketing.manage',
  'audit.view',
  'settings.manage',
  'admin.users.manage',
  'admin.roles.manage',
];

const PERMISSION_LABELS: Record<AdminPermissionKey, string> = {
  'dashboard.view': 'Tableau de bord',
  'sellers.view': 'Voir les vendeurs',
  'sellers.manage': 'Gérer les vendeurs',
  'shops.manage': 'Gérer les boutiques',
  'buyers.view': 'Voir les acheteurs',
  'buyers.manage': 'Gérer les acheteurs',
  'products.view': 'Voir les produits',
  'products.moderate': 'Modérer les produits',
  'categories.manage': 'Gérer les catégories',
  'orders.view': 'Voir les commandes',
  'orders.manage': 'Gérer les commandes',
  'finance.view': 'Voir les finances',
  'finance.manage': 'Gérer les finances',
  'ai.manage': 'Gérer l’IA',
  'support.manage': 'Support & modération',
  'marketing.manage': 'Marketing & CMS',
  'audit.view': 'Journal d’audit',
  'settings.manage': 'Paramètres généraux',
  'admin.users.manage': 'Utilisateurs administrateurs',
  'admin.roles.manage': 'Rôles et permissions',
};

export const AdminRolesPage: React.FC = () => {
  const [dbRoles, setDbRoles] = useState<Array<{ code: string; label: string }> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { roles, error: err } = await adminRbacService.getRolesList();
    if (err) setError(err.message);
    else if (roles && roles.length > 0) setDbRoles(roles.map((r) => ({ code: r.code, label: r.label })));
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Rôles et Permissions</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Matrice des 6 rôles d’administration SAPÉA. Les contrôles sont appliqués côté serveur (RLS) et pas seulement dans l’interface.
        </p>
      </div>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      {dbRoles && (
        <Card className="p-4 bg-white text-xs text-[#1F1F1F]/70">
          Rôles présents en base : {dbRoles.map((r) => r.label || r.code).join(' · ')}.
        </Card>
      )}

      <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-auto shadow-sapea-card">
        <table className="w-full text-xs min-w-[860px]">
          <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left sticky left-0 bg-[#F8F6F1]">Permission</th>
              {ALL_ADMIN_ROLE_CODES.map((code) => (
                <th key={code} className="px-3 py-3 text-center">
                  <div className="flex flex-col items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-[#0B5D3B]" />
                    <span>{ADMIN_ROLE_LABELS[code]}</span>
                    <span className="font-mono normal-case tracking-normal text-[10px] text-[#1F1F1F]/45">{code}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1F1F1F]/5">
            {ALL_PERMISSIONS_ORDERED.map((perm) => (
              <tr key={perm} className="hover:bg-[#F8F6F1]/60 transition">
                <td className="px-4 py-2.5 sticky left-0 bg-white">
                  <div className="font-heading font-bold text-[#1F1F1F]">{PERMISSION_LABELS[perm]}</div>
                  <div className="font-mono text-[10px] text-[#1F1F1F]/45">{perm}</div>
                </td>
                {ALL_ADMIN_ROLE_CODES.map((code) => {
                  const allowed = code === 'super_admin' || ADMIN_ROLE_PERMISSIONS[code].includes(perm);
                  return (
                    <td key={code} className="px-3 py-2.5 text-center">
                      {allowed ? <Check className="w-4 h-4 text-[#0B5D3B] inline" /> : <span className="text-[#1F1F1F]/30">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Card className="p-5 bg-white text-xs text-[#1F1F1F]/70 space-y-2">
        <p><strong className="text-[#1F1F1F]">Super Administrateur :</strong> accès total, seul rôle pouvant attribuer le rôle super_admin (procédure sécurisée côté serveur).</p>
        <p><strong className="text-[#1F1F1F]">Administrateur Général :</strong> opérations quotidiennes, sans accès aux rôles ni aux paramètres financiers sensibles.</p>
        <p><strong className="text-[#1F1F1F]">Responsable Financier :</strong> commissions, portefeuilles, recharges et rapports financiers ; les remboursements restent en validation manuelle.</p>
      </Card>
    </div>
  );
};

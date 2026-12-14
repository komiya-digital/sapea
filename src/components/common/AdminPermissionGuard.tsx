import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAdminContext } from '@/layouts/AdminLayout';
import { hasAdminPermission, type AdminPermissionKey } from '@/services/adminRbacService';
import { Card } from '@/components/ui/Card';

interface AdminPermissionGuardProps {
  permission: AdminPermissionKey;
  children: React.ReactNode;
}

export const AdminPermissionGuard: React.FC<AdminPermissionGuardProps> = ({
  permission,
  children,
}) => {
  const ctx = useAdminContext();

  if (!ctx || !ctx.isActive || !hasAdminPermission(ctx.roleCode, permission, ctx.permissions)) {
    return (
      <Card className="max-w-lg mx-auto mt-10 p-6 bg-white border border-red-200 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="font-heading font-bold text-base text-[#1F1F1F]">
          Accès restreint à votre rôle administrateur
        </h2>
        <p className="text-xs text-[#1F1F1F]/70">
          La permission requise (<code className="font-mono">{permission}</code>) n’est pas attribuée à votre profil (
          {ctx?.roleLabel || 'Non attribué'}).
        </p>
      </Card>
    );
  }

  return <>{children}</>;
};

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  ADMIN_ROLE_LABELS,
  ADMIN_ROLE_PERMISSIONS,
  adminRbacService,
  type AdminAccessContext,
} from '@/services/adminRbacService';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopbar } from '@/components/admin/AdminTopbar';

const AdminContext = createContext<AdminAccessContext | null>(null);

export const useAdminContext = (): AdminAccessContext | null => useContext(AdminContext);

export const AdminLayout: React.FC = () => {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminContext, setAdminContext] = useState<AdminAccessContext>({
    userId: user?.id || '',
    roleCode: 'super_admin',
    roleLabel: ADMIN_ROLE_LABELS.super_admin,
    isActive: true,
    permissions: ADMIN_ROLE_PERMISSIONS.super_admin,
  });

  useEffect(() => {
    if (!user?.id) return;
    let mounted = true;
    adminRbacService.getCurrentAdminContext(user.id).then((ctx) => {
      if (mounted && ctx) {
        setAdminContext(ctx);
      }
    });
    return () => {
      mounted = false;
    };
  }, [user?.id]);

  return (
    <AdminContext.Provider value={adminContext}>
      <div className="min-h-screen flex bg-[#F8F6F1] text-[#1F1F1F]">
        <AdminSidebar
          roleCode={adminContext.roleCode}
          customPermissions={adminContext.permissions}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <AdminTopbar
            adminContext={adminContext}
            onOpenMobileMenu={() => setMobileOpen(true)}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </AdminContext.Provider>
  );
};

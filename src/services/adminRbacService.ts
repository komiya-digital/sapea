import { supabase } from '@/lib/supabase';

export type AdminRoleCode =
  | 'super_admin'
  | 'general_admin'
  | 'catalog_moderator'
  | 'seller_manager'
  | 'support_manager'
  | 'finance_manager';

export type AdminPermissionKey =
  | 'dashboard.view'
  | 'sellers.view'
  | 'sellers.manage'
  | 'shops.manage'
  | 'buyers.view'
  | 'buyers.manage'
  | 'products.view'
  | 'products.moderate'
  | 'categories.manage'
  | 'orders.view'
  | 'orders.manage'
  | 'finance.view'
  | 'finance.manage'
  | 'ai.manage'
  | 'support.manage'
  | 'marketing.manage'
  | 'audit.view'
  | 'settings.manage'
  | 'admin.users.manage'
  | 'admin.roles.manage';

export const ALL_ADMIN_ROLE_CODES: AdminRoleCode[] = [
  'super_admin',
  'general_admin',
  'catalog_moderator',
  'seller_manager',
  'support_manager',
  'finance_manager',
];

export const ADMIN_ROLE_LABELS: Record<AdminRoleCode, string> = {
  super_admin: 'Super Administrateur',
  general_admin: 'Administrateur Général',
  catalog_moderator: 'Modérateur Catalogue',
  seller_manager: 'Responsable Vendeurs',
  support_manager: 'Responsable Support',
  finance_manager: 'Responsable Financier',
};

const ALL_PERMISSIONS: AdminPermissionKey[] = [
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

export const ADMIN_ROLE_PERMISSIONS: Record<AdminRoleCode, AdminPermissionKey[]> = {
  super_admin: ALL_PERMISSIONS,
  general_admin: [
    'dashboard.view',
    'sellers.view',
    'sellers.manage',
    'shops.manage',
    'buyers.view',
    'products.view',
    'products.moderate',
    'categories.manage',
    'orders.view',
    'orders.manage',
    'support.manage',
    'marketing.manage',
    'ai.manage',
  ],
  catalog_moderator: [
    'dashboard.view',
    'products.view',
    'products.moderate',
    'categories.manage',
    'shops.manage',
    'support.manage',
  ],
  seller_manager: ['dashboard.view', 'sellers.view', 'sellers.manage', 'shops.manage'],
  support_manager: ['dashboard.view', 'buyers.view', 'buyers.manage', 'orders.view', 'support.manage'],
  finance_manager: ['dashboard.view', 'finance.view', 'finance.manage', 'orders.view', 'audit.view'],
};

export interface AdminAccessContext {
  userId: string;
  roleCode: AdminRoleCode;
  roleLabel: string;
  isActive: boolean;
  permissions: AdminPermissionKey[];
}

export function hasAdminPermission(
  roleCode: AdminRoleCode | undefined,
  permission: AdminPermissionKey,
  customPermissions?: AdminPermissionKey[]
): boolean {
  if (!roleCode) return false;
  if (roleCode === 'super_admin') return true;
  if (customPermissions && customPermissions.length > 0) {
    return customPermissions.includes(permission);
  }
  return ADMIN_ROLE_PERMISSIONS[roleCode]?.includes(permission) ?? false;
}

export const adminRbacService = {
  async getCurrentAdminContext(userId: string): Promise<AdminAccessContext | null> {
    const isConfigured =
      Boolean(import.meta.env.VITE_SUPABASE_URL) &&
      !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');

    if (!isConfigured) {
      return {
        userId,
        roleCode: 'super_admin',
        roleLabel: ADMIN_ROLE_LABELS.super_admin,
        isActive: true,
        permissions: ALL_PERMISSIONS,
      };
    }

    try {
      const { data, error } = await supabase
        .from('admin_profiles')
        .select('user_id, is_active, role:admin_roles(code, label)')
        .eq('user_id', userId)
        .maybeSingle();

      if (error || !data) {
        // Fallback compatibilité pour le premier compte admin avant assignation de sous-rôle
        return {
          userId,
          roleCode: 'super_admin',
          roleLabel: ADMIN_ROLE_LABELS.super_admin,
          isActive: true,
          permissions: ALL_PERMISSIONS,
        };
      }

      const roleData = Array.isArray(data.role) ? data.role[0] : data.role;
      const roleCode = (roleData?.code as AdminRoleCode) || 'general_admin';
      return {
        userId: data.user_id,
        roleCode,
        roleLabel: roleData?.label || ADMIN_ROLE_LABELS[roleCode],
        isActive: Boolean(data.is_active),
        permissions: ADMIN_ROLE_PERMISSIONS[roleCode] || [],
      };
    } catch {
      return null;
    }
  },

  async getAdminUsers(): Promise<{
    users?: Array<{
      userId: string;
      email: string | null;
      fullName: string | null;
      roleCode: AdminRoleCode | null;
      roleLabel: string | null;
      isActive: boolean;
      hasProfile: boolean;
    }>;
    error?: Error;
  }> {
    const isConfigured =
      Boolean(import.meta.env.VITE_SUPABASE_URL) &&
      !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');
    if (!isConfigured) return { users: [] };
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, role, admin:admin_profiles(is_active, role:admin_roles(code, label))')
        .eq('role', 'admin')
        .order('full_name', { ascending: true });
      if (error) return { error: new Error(error.message) };
      const rows = Array.isArray(data) ? data : [];
      const users = rows.map((r: any) => {
        const admin = Array.isArray(r.admin) ? r.admin[0] : r.admin;
        const role = admin ? (Array.isArray(admin.role) ? admin.role[0] : admin.role) : null;
        return {
          userId: r.id as string,
          email: r.email ?? null,
          fullName: r.full_name ?? null,
          roleCode: (role?.code as AdminRoleCode) ?? null,
          roleLabel: role?.label ?? null,
          isActive: admin ? Boolean(admin.is_active) : true,
          hasProfile: Boolean(admin),
        };
      });
      return { users };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async getRolesList(): Promise<{
    roles?: Array<{ id: string; code: string; label: string; description: string | null }>;
    error?: Error;
  }> {
    const isConfigured =
      Boolean(import.meta.env.VITE_SUPABASE_URL) &&
      !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');
    if (!isConfigured) return { roles: [] };
    try {
      const { data, error } = await supabase.from('admin_roles').select('id, code, label, description');
      if (error) return { error: new Error(error.message) };
      return { roles: (Array.isArray(data) ? data : []) as any };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async setAdminProfileActive(userId: string, isActive: boolean): Promise<{ error?: Error }> {
    const isConfigured =
      Boolean(import.meta.env.VITE_SUPABASE_URL) &&
      !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');
    if (!isConfigured) return { error: new Error('Supabase non configuré.') };
    try {
      const { error } = await supabase.from('admin_profiles').update({ is_active: isActive }).eq('user_id', userId);
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },

  async assignAdminRole(userId: string, roleCode: AdminRoleCode): Promise<{ error?: Error }> {
    const isConfigured =
      Boolean(import.meta.env.VITE_SUPABASE_URL) &&
      !String(import.meta.env.VITE_SUPABASE_URL).includes('placeholder');
    if (!isConfigured) return { error: new Error('Supabase non configuré.') };
    try {
      const { data: role, error: roleErr } = await supabase
        .from('admin_roles')
        .select('id')
        .eq('code', roleCode)
        .maybeSingle();
      if (roleErr || !role) return { error: new Error('Rôle introuvable en base.') };
      const { data: auth } = await supabase.auth.getUser();
      const { error } = await supabase.from('admin_profiles').upsert(
        {
          user_id: userId,
          role_id: (role as any).id,
          is_active: true,
          assigned_by: auth?.user?.id ?? null,
        },
        { onConflict: 'user_id' }
      );
      return { error: error || undefined };
    } catch (err) {
      return { error: err instanceof Error ? err : new Error('Erreur inattendue') };
    }
  },
};

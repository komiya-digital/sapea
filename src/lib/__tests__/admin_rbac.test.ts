import { describe, it, expect } from 'vitest';
import {
  ADMIN_ROLE_PERMISSIONS,
  hasAdminPermission,
  type AdminRoleCode,
} from '../../services/adminRbacService';

describe('RBAC Administrateur SAPÉA — Contrôle des permissions par rôle', () => {
  it('accorde toutes les permissions au super_admin', () => {
    expect(hasAdminPermission('super_admin', 'admin.roles.manage')).toBe(true);
    expect(hasAdminPermission('super_admin', 'finance.manage')).toBe(true);
    expect(hasAdminPermission('super_admin', 'settings.manage')).toBe(true);
    expect(hasAdminPermission('super_admin', 'products.moderate')).toBe(true);
  });

  it('restreint le modérateur catalogue au catalogue, boutiques et avis sans accès financier', () => {
    const role: AdminRoleCode = 'catalog_moderator';
    expect(hasAdminPermission(role, 'products.moderate')).toBe(true);
    expect(hasAdminPermission(role, 'categories.manage')).toBe(true);
    expect(hasAdminPermission(role, 'finance.manage')).toBe(false);
    expect(hasAdminPermission(role, 'finance.view')).toBe(false);
    expect(hasAdminPermission(role, 'admin.roles.manage')).toBe(false);
  });

  it('restreint le responsable financier aux finances et à l’audit sans modération produits', () => {
    const role: AdminRoleCode = 'finance_manager';
    expect(hasAdminPermission(role, 'finance.view')).toBe(true);
    expect(hasAdminPermission(role, 'finance.manage')).toBe(true);
    expect(hasAdminPermission(role, 'audit.view')).toBe(true);
    expect(hasAdminPermission(role, 'products.moderate')).toBe(false);
    expect(hasAdminPermission(role, 'sellers.manage')).toBe(false);
  });

  it('refuse toute permission si le rôle est indéfini', () => {
    expect(hasAdminPermission(undefined, 'dashboard.view')).toBe(false);
    expect(ADMIN_ROLE_PERMISSIONS.seller_manager).toContain('sellers.manage');
    expect(ADMIN_ROLE_PERMISSIONS.support_manager).toContain('support.manage');
  });
});

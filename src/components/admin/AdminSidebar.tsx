import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Store,
  Building2,
  Users,
  Package,
  FolderTree,
  ShoppingCart,
  Landmark,
  Percent,
  Wallet,
  ArrowDownToLine,
  Receipt,
  Banknote,
  FileSpreadsheet,
  Sparkles,
  UserSquare2,
  ImagePlus,
  Bot,
  History,
  MessageSquareWarning,
  LifeBuoy,
  Scale,
  Image,
  Layers,
  Tag,
  Bell,
  FileText,
  UserCog,
  ShieldCheck,
  ScrollText,
  Settings,
  ArrowLeft,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  hasAdminPermission,
  type AdminPermissionKey,
  type AdminRoleCode,
} from '@/services/adminRbacService';

interface SidebarItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: AdminPermissionKey;
}

interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

export const ADMIN_SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    title: 'TABLEAU DE BORD',
    items: [
      { label: 'Vue générale', path: '/admin/dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
      { label: 'Statistiques', path: '/admin/statistiques', icon: BarChart3, permission: 'dashboard.view' },
    ],
  },
  {
    title: 'GESTION COMMERCIALE',
    items: [
      { label: 'Vendeurs', path: '/admin/vendeurs', icon: Store, permission: 'sellers.view' },
      { label: 'Boutiques', path: '/admin/boutiques', icon: Building2, permission: 'shops.manage' },
      { label: 'Acheteurs', path: '/admin/acheteurs', icon: Users, permission: 'buyers.view' },
      { label: 'Produits', path: '/admin/produits', icon: Package, permission: 'products.view' },
      { label: 'Catégories', path: '/admin/categories', icon: FolderTree, permission: 'categories.manage' },
      { label: 'Commandes', path: '/admin/commandes', icon: ShoppingCart, permission: 'orders.view' },
    ],
  },
  {
    title: 'FINANCES',
    items: [
      { label: 'Vue financière', path: '/admin/finances', icon: Landmark, permission: 'finance.view' },
      { label: 'Commissions', path: '/admin/commissions', icon: Percent, permission: 'finance.view' },
      { label: 'Portefeuilles vendeurs', path: '/admin/wallets', icon: Wallet, permission: 'finance.view' },
      { label: 'Recharges', path: '/admin/recharges', icon: ArrowDownToLine, permission: 'finance.manage' },
      { label: 'Transactions', path: '/admin/transactions', icon: Receipt, permission: 'finance.view' },
      { label: 'Remboursements', path: '/admin/remboursements', icon: Banknote, permission: 'finance.view' },
      { label: 'Rapports financiers', path: '/admin/rapports-financiers', icon: FileSpreadsheet, permission: 'finance.view' },
    ],
  },
  {
    title: 'INTELLIGENCE ARTIFICIELLE',
    items: [
      { label: 'Studio IA', path: '/admin/studio-ia', icon: Sparkles, permission: 'ai.manage' },
      { label: 'Bibliothèque de mannequins', path: '/admin/mannequins-ia', icon: UserSquare2, permission: 'ai.manage' },
      { label: 'Générations de photos', path: '/admin/generations-ia', icon: ImagePlus, permission: 'ai.manage' },
      { label: 'Styliste IA', path: '/admin/styliste-ia', icon: Bot, permission: 'ai.manage' },
      { label: 'Historique IA', path: '/admin/historique-ia', icon: History, permission: 'ai.manage' },
    ],
  },
  {
    title: 'MODÉRATION ET SUPPORT',
    items: [
      { label: 'Avis', path: '/admin/avis', icon: MessageSquareWarning, permission: 'support.manage' },
      { label: 'Réclamations', path: '/admin/reclamations', icon: LifeBuoy, permission: 'support.manage' },
      { label: 'Litiges', path: '/admin/litiges', icon: Scale, permission: 'support.manage' },
    ],
  },
  {
    title: 'MARKETING ET CONTENUS',
    items: [
      { label: 'Bannières', path: '/admin/bannieres', icon: Image, permission: 'marketing.manage' },
      { label: 'Collections', path: '/admin/collections', icon: Layers, permission: 'marketing.manage' },
      { label: 'Promotions', path: '/admin/promotions', icon: Tag, permission: 'marketing.manage' },
      { label: 'Notifications', path: '/admin/notifications', icon: Bell, permission: 'marketing.manage' },
      { label: 'CMS', path: '/admin/cms', icon: FileText, permission: 'marketing.manage' },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { label: 'Administrateurs', path: '/admin/utilisateurs', icon: UserCog, permission: 'admin.users.manage' },
      { label: 'Rôles et permissions', path: '/admin/roles', icon: ShieldCheck, permission: 'admin.roles.manage' },
      { label: 'Journal d’audit', path: '/admin/audit', icon: ScrollText, permission: 'audit.view' },
      { label: 'Paramètres généraux', path: '/admin/parametres', icon: Settings, permission: 'settings.manage' },
    ],
  },
];

interface AdminSidebarProps {
  roleCode: AdminRoleCode;
  customPermissions?: AdminPermissionKey[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  roleCode,
  customPermissions,
  mobileOpen,
  onCloseMobile,
}) => {
  const location = useLocation();

  const visibleGroups = ADMIN_SIDEBAR_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => hasAdminPermission(roleCode, item.permission, customPermissions)),
  })).filter((group) => group.items.length > 0);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1F1F1F] text-[#F8F6F1]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
        <Link to="/admin/dashboard" className="flex items-center gap-2.5" onClick={onCloseMobile}>
          <img src="/logo.svg" alt="SAPÉA" className="h-7 brightness-0 invert" />
          <span className="text-[10px] font-heading font-bold bg-[#F7931E] text-[#1F1F1F] px-2 py-0.5 rounded-full uppercase tracking-wider">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Fermer le menu"
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {visibleGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[10px] font-heading font-bold tracking-widest text-white/45 uppercase">
              {group.title}
            </p>
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onCloseMobile}
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-heading font-semibold transition-all duration-150',
                      isActive
                        ? 'bg-[#0B5D3B] text-white shadow-sm ring-1 ring-[#16A085]/40'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <item.icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-[#F7931E]' : 'text-white/60')} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer Back Link */}
      <div className="px-4 py-3 border-t border-white/10">
        <Link
          to="/"
          className="flex items-center gap-2 text-xs font-heading font-medium text-white/70 hover:text-[#F7931E] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Retour à la marketplace</span>
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 xl:w-72 shrink-0 h-screen sticky top-0 border-r border-[#1F1F1F]/10">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onCloseMobile} />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};

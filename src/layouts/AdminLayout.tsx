import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { ShieldAlert, Users, CheckCircle, PackageCheck, WalletCards, Settings, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export const AdminLayout: React.FC = () => {
  const location = useLocation();

  const menuItems = [
    { label: 'Vue d’ensemble', path: '/admin/dashboard', icon: ShieldAlert },
    { label: 'Validation Vendeurs (KYC)', path: '/admin/vendeurs', icon: CheckCircle },
    { label: 'Modération Produits', path: '/admin/produits', icon: PackageCheck },
    { label: 'Gestion Utilisateurs', path: '/admin/utilisateurs', icon: Users },
    { label: 'Wallets & Recharges', path: '/admin/wallets', icon: WalletCards },
    { label: 'Paramètres Marketplace', path: '/admin/parametres', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100">
      {/* Sidebar Admin */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0 p-4 md:min-h-screen">
        <div className="flex items-center justify-between pb-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="SAPÉA" className="h-8 brightness-0 invert" />
            <span className="text-[10px] font-heading font-bold bg-red-600 px-1.5 py-0.5 rounded text-white">ADMIN</span>
          </Link>
          <Link to="/" className="md:hidden text-xs text-slate-400 flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Site
          </Link>
        </div>

        <div className="py-4">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-heading font-semibold transition-all',
                    isActive
                      ? 'bg-sapea-green-primary text-white shadow-sm'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 hidden md:block mt-auto text-xs text-slate-400">
          <Link to="/" className="flex items-center gap-2 hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour au site public</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

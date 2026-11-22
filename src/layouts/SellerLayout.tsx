import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Wallet, Settings, ArrowLeft, Store } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export const SellerLayout: React.FC = () => {
  const { profile } = useAuth();
  const location = useLocation();

  const menuItems = [
    { label: 'Tableau de bord', path: '/vendeur/dashboard', icon: LayoutDashboard },
    { label: 'Mes Produits', path: '/vendeur/produits', icon: Package },
    { label: 'Commandes', path: '/vendeur/commandes', icon: ShoppingBag },
    { label: 'Portefeuille & Commissions', path: '/vendeur/portefeuille', icon: Wallet },
    { label: 'Paramètres Boutique', path: '/vendeur/parametres', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F4F1EA]">
      {/* Sidebar Desktop */}
      <aside className="w-full md:w-64 bg-sapea-charcoal text-white flex-shrink-0 p-4 md:min-h-screen">
        <div className="flex items-center justify-between pb-6 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="SAPÉA" className="h-8 brightness-0 invert" />
            <span className="text-[10px] font-heading font-bold bg-sapea-orange px-1.5 py-0.5 rounded text-white">VENDEUR</span>
          </Link>
          <Link to="/" className="md:hidden text-xs text-sapea-cream-dim flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Boutique
          </Link>
        </div>

        <div className="py-4">
          <div className="flex items-center gap-3 p-2 bg-white/5 rounded-sapea mb-4">
            <div className="w-9 h-9 rounded-full bg-sapea-green-primary flex items-center justify-center font-bold text-sm">
              <Store className="w-4 h-4 text-white" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-heading font-bold truncate">{profile?.full_name || 'Ma Boutique'}</p>
              <p className="text-[10px] text-sapea-green-light">Commerçant vérifié</p>
            </div>
          </div>

          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-sapea text-xs font-heading font-semibold transition-all',
                    isActive
                      ? 'bg-sapea-green-primary text-white shadow-sm'
                      : 'text-sapea-cream-dim hover:bg-white/10 hover:text-white'
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 hidden md:block mt-auto text-xs text-sapea-cream-dim/60">
          <Link to="/" className="flex items-center gap-2 hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour à la Marketplace</span>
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

import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export const SellerLayout: React.FC = () => {
  const { profile } = useAuth();
  const location = useLocation();

  const menuItems = [
    { label: 'Tableau de bord', path: '/vendeur/dashboard', icon: 'dashboard' },
    { label: 'Mes Produits', path: '/vendeur/produits', icon: 'checkroom' },
    { label: 'Commandes', path: '/vendeur/commandes', icon: 'local_shipping' },
    { label: 'Portefeuille & Commissions', path: '/vendeur/portefeuille', icon: 'account_balance_wallet' },
    { label: 'Paramètres Boutique', path: '/vendeur/parametres', icon: 'settings' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-surface text-on-surface">
      {/* Sidebar Desktop */}
      <aside className="w-full md:w-64 bg-primary text-on-primary flex-shrink-0 p-4 md:min-h-screen flex flex-col justify-between shadow-lg">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-on-primary/15">
            <Link to="/" className="flex items-center gap-2">
              <img src="/favicon.svg" alt="SAPÉA" className="h-8 w-8 rounded-lg" />
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm font-bold text-on-primary leading-none">
                  SAPÉA
                </span>
                <span className="text-[10px] font-label-sm bg-secondary-container text-on-secondary-container px-1.5 py-0.5 rounded font-bold w-fit mt-1">
                  ESPACE VENDEUR
                </span>
              </div>
            </Link>
            <Link to="/" className="md:hidden text-xs text-on-primary-container flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Boutique
            </Link>
          </div>

          <div className="py-4">
            <div className="flex items-center gap-3 p-2.5 bg-primary-container/60 rounded-xl mb-4">
              <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold text-sm">
                <span className="material-symbols-outlined text-[18px]">storefront</span>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-label-md font-bold truncate">
                  {profile?.full_name || 'Atelier Kente & Soie'}
                </p>
                <p className="text-[10px] text-primary-fixed">Vendeur Certifié SAPÉA</p>
              </div>
            </div>

            <nav className="space-y-1">
              {menuItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={
                      isActive
                        ? 'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-label-md font-bold bg-surface-container-lowest text-primary shadow-sm transition-all'
                        : 'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-label-md font-semibold text-on-primary-container hover:bg-primary-container hover:text-on-primary transition-all'
                    }
                  >
                    <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="pt-4 border-t border-on-primary/15 hidden md:block text-xs">
          <Link
            to="/"
            className="flex items-center gap-2 text-on-primary-container hover:text-on-primary transition-colors font-label-md"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Retour à la Marketplace</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-surface">
        <Outlet />
      </main>
    </div>
  );
};

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export const MobileNav: React.FC = () => {
  const { totalItems } = useCart();
  const { user, profile } = useAuth();

  const userPath = user
    ? profile?.role === 'seller'
      ? '/vendeur/dashboard'
      : profile?.role === 'admin'
        ? '/admin/dashboard'
        : '/profil'
    : '/connexion';

  const navItems = [
    { label: 'Accueil', path: '/', icon: 'home' },
    { label: 'Boutiques', path: '/boutiques', icon: 'storefront' },
    { label: 'Styliste IA', path: '/styliste-ia', icon: 'auto_awesome', highlight: true },
    { label: 'Panier', path: '/panier', icon: 'shopping_bag', badge: totalItems },
    { label: user ? 'Profil' : 'Compte', path: userPath, icon: 'person' },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-outline-variant/20 py-1.5 px-2 shadow-[0_-4px_20px_-2px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-around">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-heading font-semibold transition-all duration-200 active:scale-90 relative',
                isActive
                  ? item.highlight
                    ? 'text-tertiary font-bold'
                    : 'text-primary font-bold'
                  : 'text-on-surface-variant hover:text-on-surface'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <span
                    className={cn(
                      'material-symbols-outlined text-[22px] transition-transform',
                      isActive && 'scale-110',
                      item.highlight && 'text-tertiary'
                    )}
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {item.icon}
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 bg-tertiary text-white text-[9px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center shadow-xs">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-0.5 tracking-tight">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

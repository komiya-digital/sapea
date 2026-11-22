import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Store, Sparkles, ShoppingBag, User } from 'lucide-react';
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
    { label: 'Accueil', path: '/', icon: Home },
    { label: 'Boutiques', path: '/boutiques', icon: Store },
    { label: 'Styliste IA', path: '/styliste-ia', icon: Sparkles, highlight: true },
    { label: 'Panier', path: '/panier', icon: ShoppingBag, badge: totalItems },
    { label: user ? 'Profil' : 'Compte', path: userPath, icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sapea-charcoal-light/15 py-1.5 px-2 shadow-sapea-float">
      <div className="flex items-center justify-around">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center min-w-[56px] py-1 text-[10px] font-heading font-semibold transition-all relative',
                isActive
                  ? item.highlight
                    ? 'text-sapea-teal font-bold'
                    : 'text-sapea-green-primary font-bold'
                  : 'text-sapea-charcoal-muted hover:text-sapea-charcoal'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <item.icon
                    className={cn(
                      'w-5 h-5 transition-transform',
                      isActive && 'scale-110',
                      item.highlight && 'text-sapea-teal'
                    )}
                  />
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-sapea-orange text-white text-[9px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center shadow-xs">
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

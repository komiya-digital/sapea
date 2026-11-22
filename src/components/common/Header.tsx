import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Sparkles, User as UserIcon, Menu, X, Store } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Badge } from '@/components/ui/Badge';

export const Header: React.FC = () => {
  const { totalItems } = useCart();
  const { user, profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalogue?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sapea-charcoal-light/15 shadow-sm">
      {/* Top Banner (Wave / Livraison Abidjan) */}
      <div className="bg-sapea-green-deep text-white text-[11px] sm:text-xs py-1.5 px-4 text-center font-heading font-medium tracking-wide flex items-center justify-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-sapea-orange animate-pulse"></span>
        <span>Mode ivoirienne certifiée • Paiement direct par <strong>Wave & Mobile Money</strong> • Livraison sur tout Abidjan</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Logo SAPÉA */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
            <img src="/logo.svg" alt="SAPÉA Marketplace" className="h-9 sm:h-11 w-auto transition-transform group-hover:scale-105" />
          </Link>

          {/* Search bar Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-lg mx-4">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Rechercher une chemise, un wax, une robe, un marchand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-sapea-cream/80 text-sapea-charcoal placeholder-sapea-charcoal-muted text-sm rounded-full pl-11 pr-4 py-2.5 border border-sapea-charcoal-light/20 focus:bg-white focus:outline-none focus:border-sapea-green-primary focus:ring-2 focus:ring-sapea-green-primary/20 transition-all"
              />
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-sapea-charcoal-muted" />
            </div>
          </form>

          {/* Quick Actions (Styliste IA, Boutiques, Panier, Profil) */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bouton Styliste IA ATELYA */}
            <Link
              to="/styliste-ia"
              className="inline-flex items-center gap-1.5 bg-sapea-teal/10 hover:bg-sapea-teal/20 text-sapea-teal-dark border border-sapea-teal/40 px-3 py-2 rounded-full text-xs font-heading font-bold transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-sapea-teal animate-spin-slow" />
              <span className="hidden sm:inline">Styliste IA</span>
            </Link>

            {/* Boutiques Locales */}
            <Link
              to="/boutiques"
              className="hidden lg:flex items-center gap-1 text-xs font-heading font-semibold text-sapea-charcoal hover:text-sapea-green-primary px-2.5 py-2 transition-colors"
            >
              <Store className="w-4 h-4 text-sapea-orange" />
              <span>Boutiques</span>
            </Link>

            {/* Panier */}
            <Link
              to="/panier"
              className="relative p-2.5 rounded-full hover:bg-sapea-cream text-sapea-charcoal transition-colors"
              aria-label="Voir le panier"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-sapea-orange text-white text-[10px] font-bold h-5 min-w-[20px] px-1 rounded-full flex items-center justify-center shadow-sm">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Profil ou Connexion */}
            {user ? (
              <Link
                to={profile?.role === 'seller' ? '/vendeur/dashboard' : profile?.role === 'admin' ? '/admin/dashboard' : '/profil'}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-sapea-cream transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-sapea-green-surface text-sapea-green-deep flex items-center justify-center font-heading font-bold text-xs border border-sapea-green-light">
                  {profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
              </Link>
            ) : (
              <Link
                to="/connexion"
                className="inline-flex items-center gap-1.5 bg-sapea-green-primary hover:bg-sapea-green-deep text-white px-3.5 py-2 rounded-sapea text-xs font-heading font-semibold shadow-sm transition-all"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Connexion</span>
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-sapea-charcoal hover:bg-sapea-cream"
              aria-label="Ouvrir le menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearch}>
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Rechercher par style, article, commune..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-sapea-cream text-sapea-charcoal placeholder-sapea-charcoal-muted text-xs rounded-full pl-9 pr-3 py-2 border border-sapea-charcoal-light/20 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-sapea-charcoal-muted" />
            </div>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-sapea-charcoal-light/20 px-4 py-4 space-y-3">
          <Link
            to="/catalogue"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-heading font-semibold text-sapea-charcoal py-2 hover:text-sapea-green-primary"
          >
            Tout le Catalogue
          </Link>
          <Link
            to="/boutiques"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-heading font-semibold text-sapea-charcoal py-2 hover:text-sapea-green-primary"
          >
            Boutiques Locales (Adjamé, Treichville...)
          </Link>
          <Link
            to="/styliste-ia"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center justify-between text-sm font-heading font-bold text-sapea-teal-dark py-2"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sapea-teal" />
              Styliste IA ATELYA
            </span>
            <Badge variant="teal" size="sm">Nouveau</Badge>
          </Link>
          <hr className="border-sapea-charcoal-light/10" />
          <Link
            to="/vendeur/inscription"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-heading font-semibold text-sapea-orange-dark py-2"
          >
            Devenir Vendeur sur SAPÉA
          </Link>
        </div>
      )}
    </header>
  );
};

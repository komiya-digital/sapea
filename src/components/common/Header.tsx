import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export const Header: React.FC = () => {
  const { totalItems } = useCart();
  const { user, profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalogue?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/catalogue');
    }
  };

  const genderParam = searchParams.get('gender');
  const isHome = location.pathname === '/';
  const isWomen = location.pathname === '/catalogue' && genderParam === 'femme';
  const isMen = location.pathname === '/catalogue' && genderParam === 'homme';
  const isBoutiques =
    location.pathname.startsWith('/boutiques') ||
    location.pathname.startsWith('/boutique/') ||
    (location.pathname === '/catalogue' && !genderParam);
  const isStylist = location.pathname.startsWith('/styliste-ia');

  const accountPath = user
    ? profile?.role === 'seller'
      ? '/vendeur/dashboard'
      : profile?.role === 'admin'
      ? '/admin/dashboard'
      : '/mes-commandes'
    : '/connexion';

  const accountLabel = user
    ? profile?.role === 'seller'
      ? 'Espace Vendeur'
      : profile?.role === 'admin'
      ? 'Admin'
      : profile?.full_name?.split(' ')[0] || 'Mon compte'
    : 'Mon compte';

  const navLinkClass = (active: boolean) =>
    active
      ? 'px-space-md py-2 transition-colors bg-primary-container text-on-primary font-bold rounded-lg font-label-md text-label-md whitespace-nowrap'
      : 'font-label-md text-label-md text-on-surface-variant hover:text-on-surface px-space-md py-2 transition-colors whitespace-nowrap';

  return (
    <header className="sticky top-0 w-full z-50 bg-surface/95 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      {/* Top Promo Banner */}
      <div className="bg-primary text-on-primary py-space-xs px-margin-mobile sm:px-margin">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 font-label-md text-label-md">
          <span className="flex items-center gap-space-xs text-[11px] sm:text-[12px]">
            <span className="material-symbols-outlined text-[16px]">local_shipping</span>
            <span>
              Livraison rapide à Abidjan &amp; villes de l&apos;intérieur | Paiement sécurisé Wave &amp; Orange Money
            </span>
          </span>
          <span className="font-label-md text-label-md bg-secondary-container text-on-secondary-container px-space-sm py-0.5 rounded-full text-[11px] font-bold">
            -15% avec le code SAPEA15
          </span>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="h-16 sm:h-20 max-w-7xl mx-auto px-margin-mobile sm:px-margin flex items-center justify-between gap-space-md">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-space-sm min-w-max group">
          <img
            alt="Logo SAPÉA Horizontal Officiel"
            className="h-8 w-auto object-contain transition-transform group-hover:scale-105"
            src="/favicon.svg"
          />
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">
              SAPÉA
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant italic hidden sm:block">
              Ton style, ton budget, ton identité
            </span>
          </div>
        </Link>

        {/* Search Input Desktop */}
        <form onSubmit={handleSearch} className="hidden md:block flex-1 max-w-xl mx-space-md">
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-space-md text-outline text-[20px]">
              search
            </span>
            <input
              className="w-full pl-10 pr-space-md py-space-sm rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md shadow-[0_1px_4px_rgba(0,0,0,0.05)] focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-outline"
              placeholder="Rechercher un vêtement, une boutique à Abidjan..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </form>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-space-sm sm:gap-space-md min-w-max">
          <span className="hidden xl:inline-flex font-label-md text-label-md text-on-surface-variant bg-surface-container-low px-space-sm py-1.5 rounded-lg">
            XOF (FCFA)
          </span>
          <Link
            to="/vendeur/inscription"
            className="hidden sm:inline-flex font-label-md text-label-md text-primary bg-surface-container-lowest hover:bg-primary hover:text-on-primary transition-all px-space-md py-2 rounded-lg shadow-[0_1px_4px_rgba(0,0,0,0.05)] items-center gap-space-xs"
          >
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Devenir Vendeur</span>
          </Link>
          <Link
            to="/catalogue"
            aria-label="Favoris"
            className="hidden sm:flex p-2 text-on-surface-variant hover:text-primary transition-colors items-center justify-center"
          >
            <span className="material-symbols-outlined text-[22px]">favorite</span>
          </Link>
          <Link
            to="/panier"
            aria-label="Panier"
            className="relative p-2 text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
            <span className="absolute top-0.5 right-0.5 font-label-sm text-label-sm bg-secondary-container text-on-secondary-container rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center font-bold">
              {totalItems}
            </span>
          </Link>
          <Link
            to={accountPath}
            className="flex items-center gap-space-xs font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">person</span>
            </div>
            <span className="hidden sm:inline">{accountLabel}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-on-surface hover:bg-surface-container"
            aria-label="Menu"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Bar Desktop */}
      <div className="hidden md:block bg-surface-container-lowest shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-margin">
          <nav className="flex items-center justify-between gap-space-md py-space-xs">
            <div className="flex items-center gap-space-sm lg:gap-space-md overflow-x-auto no-scrollbar">
              <Link to="/" className={navLinkClass(isHome)}>
                Accueil
              </Link>
              <Link to="/catalogue?gender=femme" className={navLinkClass(isWomen)}>
                Mode Femme
              </Link>
              <Link to="/catalogue?gender=homme" className={navLinkClass(isMen)}>
                Mode Homme
              </Link>
              <Link to="/boutiques" className={navLinkClass(isBoutiques)}>
                Boutiques Locales
              </Link>
              <Link
                to="/styliste-ia"
                className={`${navLinkClass(isStylist)} flex items-center gap-space-xs`}
              >
                <span>Styliste IA</span>
                <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-space-xs py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Nouveau
                </span>
              </Link>
              <a
                href="/#comment-ca-marche"
                className="font-label-md text-label-md text-on-surface-variant hover:text-on-surface px-space-md py-2 transition-colors whitespace-nowrap"
              >
                Comment ça marche
              </a>
            </div>

            {/* Raccourci rapide Espace Vendeur / Admin si connecté */}
            {profile?.role === 'seller' && (
              <Link
                to="/vendeur/dashboard"
                className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed-variant px-space-sm py-1 rounded-full font-bold flex items-center gap-1 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[14px]">dashboard</span>
                Mon Tableau de bord Vendeur
              </Link>
            )}
            {profile?.role === 'admin' && (
              <Link
                to="/admin/dashboard"
                className="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed px-space-sm py-1 rounded-full font-bold flex items-center gap-1 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[14px]">admin_panel_settings</span>
                Administration SAPÉA
              </Link>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile Search & Drawer */}
      <div className="md:hidden px-margin-mobile pb-space-sm">
        <form onSubmit={handleSearch}>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-outline text-[18px]">
              search
            </span>
            <input
              type="text"
              placeholder="Rechercher un vêtement, une boutique à Abidjan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm shadow-[0_1px_4px_rgba(0,0,0,0.05)] focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </form>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-container-lowest border-t border-surface-container px-margin-mobile py-space-md space-y-2 shadow-lg">
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-label-md text-on-surface">
            Accueil
          </Link>
          <Link to="/catalogue?gender=femme" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-label-md text-on-surface">
            Mode Femme
          </Link>
          <Link to="/catalogue?gender=homme" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-label-md text-on-surface">
            Mode Homme
          </Link>
          <Link to="/boutiques" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-label-md text-on-surface">
            Boutiques Locales
          </Link>
          <Link to="/styliste-ia" onClick={() => setMobileMenuOpen(false)} className="flex items-center justify-between py-2 font-label-md text-primary font-bold">
            <span>Styliste IA ATELYA</span>
            <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full text-[10px] font-bold">
              Nouveau
            </span>
          </Link>
          <Link to="/styliste-ia/personnel" onClick={() => setMobileMenuOpen(false)} className="block pl-4 py-1.5 font-body-sm text-on-surface-variant">
            • Ton Styliste IA Personnel
          </Link>
          <Link to="/styliste-ia/recommandations" onClick={() => setMobileMenuOpen(false)} className="block pl-4 py-1.5 font-body-sm text-on-surface-variant">
            • Recommandations &amp; Essayage
          </Link>
          <Link to="/styliste-ia/tenues" onClick={() => setMobileMenuOpen(false)} className="block pl-4 py-1.5 font-body-sm text-on-surface-variant">
            • Recommandations Multiples
          </Link>
          <Link to="/vendeur/inscription" onClick={() => setMobileMenuOpen(false)} className="block py-2 font-label-md text-secondary font-bold">
            Devenir Vendeur sur SAPÉA
          </Link>
        </div>
      )}
    </header>
  );
};

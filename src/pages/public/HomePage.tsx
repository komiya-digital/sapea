import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { Reveal } from '@/components/ui/Reveal';
import { HeroGalleryCarousel } from '@/components/home/HeroGalleryCarousel';
import { getActiveHeroGalleryItems } from '@/data/heroGalleryConfig';
import {
  STITCH_CATEGORIES,
  STITCH_HOME_LOOKS,
  STITCH_HOME_PRODUCTS,
  STITCH_HOME_SHOPS,
  type StitchHomeLook,
  type StitchProduct,
} from '@/data/stitchMockData';

export const HomePage: React.FC = () => {
  const { addItem } = useCart();
  const [activeLookTab, setActiveLookTab] = useState<'all' | StitchHomeLook['occasion']>('Mariage & Cérémonie');
  const [activeProductTab, setActiveProductTab] = useState<'Tous' | 'Robes' | 'Chemises' | 'Enfants'>('Tous');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const heroGalleryItems = useMemo(() => getActiveHeroGalleryItems(), []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleOrderLook = (look: StitchHomeLook) => {
    look.pieces.forEach((piece, idx) => {
      addItem({
        productId: `${look.id}-piece-${idx}`,
        sellerId: 'stitch-partner',
        sellerName: 'Boutique Certifiée SAPÉA',
        name: piece.name,
        price: piece.priceXOF,
        size: 'L',
        color: 'Assorti',
        image: look.image,
        quantity: 1,
        stockAvailable: 10,
      });
    });
    showToast(`Pack « ${look.title} » ajouté au panier !`);
  };

  const handleAddProduct = (p: StitchProduct) => {
    addItem({
      productId: p.id,
      sellerId: p.sellerId,
      sellerName: p.shopName,
      name: p.name,
      price: p.priceXOF,
      size: 'M',
      color: 'Standard',
      image: p.image,
      quantity: 1,
      stockAvailable: 10,
    });
    showToast(`« ${p.name} » ajouté au panier !`);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredProducts =
    activeProductTab === 'Tous'
      ? STITCH_HOME_PRODUCTS
      : STITCH_HOME_PRODUCTS.filter((p) => p.category === activeProductTab);

  // Order looks so the active tab is highlighted first while keeping all 3 visible just like Stitch
  const sortedLooks = [...STITCH_HOME_LOOKS].sort((a, b) => {
    if (a.occasion === activeLookTab && b.occasion !== activeLookTab) return -1;
    if (b.occasion === activeLookTab && a.occasion !== activeLookTab) return 1;
    return 0;
  });

  return (
    <div className="flex flex-col w-full">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-xl flex items-center gap-space-sm animate-sapea-fade-up">
          <span className="material-symbols-outlined text-tertiary-fixed text-[20px]">check_circle</span>
          <span className="font-label-md text-label-md font-bold">{toastMsg}</span>
        </div>
      )}

      {/* HERO SECTION — PLEIN ÉCRAN & FOND TRANSPARENT */}
      <section className="relative w-full h-[78vh] min-h-[540px] max-h-[820px] sm:h-[84vh] sm:min-h-[600px] bg-transparent overflow-hidden">
        {/* Full-screen scrollable fashion gallery in background */}
        <div className="absolute inset-0 w-full h-full bg-transparent">
          <HeroGalleryCarousel items={heroGalleryItems} />
        </div>

        {/* Soft center scrim so text & buttons remain crisp in the middle without hiding photos */}
        <div className="absolute inset-0 bg-gradient-to-b from-surface/20 via-surface/60 to-sapea-charcoal/35 pointer-events-none z-10" />

        {/* Overlay Editorial Header & CTAs (transparent background, centered vertically & horizontally) */}
        <div className="relative z-20 h-full max-w-5xl mx-auto px-margin-mobile sm:px-margin flex flex-col items-center justify-center text-center pointer-events-none">
          <div className="flex flex-col items-center text-center gap-space-sm sm:gap-space-md">
            <div className="flex flex-col items-center gap-1.5 max-w-2xl">
              <span
                className="font-label-sm sm:font-label-md text-label-sm sm:text-label-md text-secondary tracking-widest uppercase font-bold animate-sapea-fade-up"
                style={{ animationDelay: '0ms' }}
              >
                Ton style, ton budget, ton identité.
              </span>
              <h1
                className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-primary tracking-tight drop-shadow-[0_1px_1px_rgba(255,255,255,0.65)] animate-sapea-fade-up"
                style={{ animationDelay: '70ms' }}
              >
                Trouve ton style,{' '}
                <span className="text-secondary-container">à ton budget.</span>
              </h1>
            </div>

            <div
              className="flex flex-wrap items-center justify-center gap-space-xs sm:gap-space-sm pointer-events-auto animate-sapea-fade-up"
              style={{ animationDelay: '140ms' }}
            >
              <Link
                to="/catalogue?gender=femme"
                className="group flex items-center justify-center gap-space-xs bg-primary text-on-primary font-label-md sm:font-label-lg text-label-md sm:text-label-lg px-space-md sm:px-space-lg py-2.5 sm:py-3 rounded-lg shadow-md hover:bg-primary-container hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] transition-all duration-200"
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[20px] transition-transform duration-200 group-hover:-rotate-6">
                  storefront
                </span>
                Explorer la boutique
              </Link>
              <Link
                to="/styliste-ia"
                className="group flex items-center justify-center gap-space-xs bg-secondary-container text-on-secondary-container font-label-md sm:font-label-lg text-label-md sm:text-label-lg px-space-md sm:px-space-lg py-2.5 sm:py-3 rounded-lg shadow-md hover:opacity-95 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] transition-all duration-200"
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[20px] transition-transform duration-300 group-hover:rotate-12">
                  auto_awesome
                </span>
                Essayer le styliste IA
              </Link>
              <Link
                to="/vendeur/inscription"
                className="group flex items-center justify-center gap-space-xs bg-surface-container-lowest/90 backdrop-blur-sm text-on-surface font-label-md sm:font-label-lg text-label-md sm:text-label-lg px-space-md sm:px-space-lg py-2.5 sm:py-3 rounded-lg shadow-sm hover:bg-surface-container-lowest hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200"
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[20px]">sell</span>
                Devenir vendeur
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK CATEGORY / AUDIENCE SELECTOR */}
      <section className="w-full bg-surface-container-lowest py-space-lg shadow-sm">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <Reveal className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
            <div>
              <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">
                Rayons Rapides
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Trouve ton univers
              </h2>
            </div>
            <div className="flex items-center gap-space-xs">
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Plus de 12 000 pièces disponibles aujourd&apos;hui
              </span>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
            {STITCH_CATEGORIES.map((cat, idx) => (
              <Reveal key={cat.id} delay={idx * 85} className="h-full">
                <Link
                  to={cat.path}
                  className="group flex flex-col h-full rounded-xl overflow-hidden bg-surface-container-low shadow-sm hover:shadow-lg hover:-translate-y-1 active:scale-[0.98] transition-all duration-300"
                >
                  <div className="relative w-full aspect-square overflow-hidden bg-surface-container">
                    <img
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                      alt={cat.alt}
                      src={cat.image}
                    />
                    <span className="absolute top-2 left-2 bg-surface-container-lowest/90 backdrop-blur px-2 py-0.5 rounded-full font-label-sm text-label-sm text-primary font-bold">
                      {cat.badge}
                    </span>
                  </div>
                  <div className="p-space-md flex items-center justify-between bg-surface-container-lowest flex-1">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold group-hover:text-primary transition-colors">
                        {cat.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{cat.subtitle}</p>
                    </div>
                    <span className="material-symbols-outlined text-outline group-hover:text-primary group-hover:translate-x-1 transition-all duration-200">
                      chevron_right
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* STYLISTE IA : LOOKS COMPLETS & RECOMMANDATIONS */}
      <section className="w-full py-space-xl bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          {/* Section Header with interactive tab trigger */}
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
            <div className="flex flex-col gap-space-xs max-w-2xl">
              <div className="inline-flex items-center gap-1.5 bg-tertiary-container text-on-tertiary-container px-space-sm py-1 rounded-full w-fit">
                <span className="material-symbols-outlined text-[16px]">psychology</span>
                <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">
                  Technologie Styliste IA SAPÉA
                </span>
              </div>
              <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Looks complets composés selon ton budget
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant">
                Notre IA analyse les pièces de nos vendeurs abidjanais pour assembler des tenues cohérentes, élégantes et immédiatement livrables.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-space-xs bg-surface-container-lowest p-1 rounded-lg shadow-sm">
              {(['Mariage & Cérémonie', 'Bureau & Casual', 'Sortie Dimanche'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveLookTab(tab)}
                  className={
                    activeLookTab === tab
                      ? 'px-space-md py-1.5 rounded bg-primary text-on-primary font-label-md text-label-md transition-all active:scale-[0.97]'
                      : 'px-space-md py-1.5 rounded text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors active:scale-[0.97]'
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
          </Reveal>

          {/* Looks Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
            {sortedLooks.map((look, idx) => {
              const badgeClasses =
                look.badgeStyle === 'tertiary'
                  ? 'bg-tertiary-container text-on-tertiary-container'
                  : look.badgeStyle === 'secondary'
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'bg-primary-container text-on-primary-container';

              return (
                <Reveal key={look.id} delay={idx * 100} className="h-full">
                  <div
                    className={`group bg-surface-container-lowest rounded-xl shadow-md hover:shadow-xl hover:-translate-y-1 overflow-hidden flex flex-col h-full transition-all duration-300 ${
                      look.occasion === activeLookTab ? 'ring-2 ring-primary/25' : ''
                    }`}
                  >
                    <div className="relative w-full aspect-[4/3] bg-surface-container overflow-hidden">
                      <img
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                        alt={look.alt}
                        src={look.image}
                      />
                    <div
                      className={`absolute top-3 left-3 ${badgeClasses} px-space-sm py-1 rounded-full flex items-center gap-1`}
                    >
                      <span className="material-symbols-outlined text-[14px]">{look.badgeIcon}</span>
                      <span className="font-label-sm text-label-sm font-bold">{look.badge}</span>
                    </div>
                    <div className="absolute bottom-3 right-3 bg-surface-container-lowest/95 backdrop-blur px-space-sm py-1 rounded-lg shadow font-headline-sm text-headline-sm text-primary font-bold">
                      {look.priceXOF.toLocaleString('fr-FR')} XOF
                    </div>
                  </div>

                  <div className="p-space-md flex flex-col flex-1 justify-between gap-space-md">
                    <div>
                      <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
                        {look.title}
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                        {look.subtitle}
                      </p>

                      {/* AI explanation bubble */}
                      <div className="mt-space-sm bg-surface-container-low p-space-sm rounded-lg flex items-start gap-space-xs">
                        <span className="material-symbols-outlined text-tertiary text-[18px] shrink-0 mt-0.5">
                          smart_toy
                        </span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                          {look.aiQuote}
                        </p>
                      </div>

                      {/* Included Pieces mini checklist */}
                      <div className="mt-space-sm flex flex-col gap-1 font-body-sm text-body-sm text-on-surface">
                        {look.pieces.map((piece) => (
                          <div key={piece.name} className="flex items-center justify-between text-outline-variant">
                            <span className="text-on-surface flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                              {piece.name}
                            </span>
                            <span className="text-on-surface-variant">
                              {piece.priceXOF.toLocaleString('fr-FR')} XOF
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-space-xs flex items-center gap-space-sm">
                      <button
                        type="button"
                        onClick={() => handleOrderLook(look)}
                        className="flex-1 bg-primary text-on-primary py-2.5 rounded-lg font-label-md text-label-md flex items-center justify-center gap-space-xs hover:bg-primary-container active:scale-[0.98] transition-all"
                      >
                        <span className="material-symbols-outlined text-[18px]">shopping_cart_checkout</span>
                        Commander le pack
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(look.id)}
                        className={`p-2.5 rounded-lg bg-surface-container-high active:scale-[0.92] transition-all ${
                          favorites[look.id]
                            ? 'text-primary'
                            : 'text-on-surface-variant hover:text-primary'
                        }`}
                        title="Enregistrer ce look"
                      >
                        <span
                          className={`material-symbols-outlined text-[20px] ${favorites[look.id] ? 'animate-sapea-pop' : ''}`}
                          style={favorites[look.id] ? { fontVariationSettings: "'FILL' 1" } : undefined}
                        >
                          bookmark
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
                </Reveal>
              );
            })}
          </div>

          {/* Styliste Interactive Custom Prompt Callout */}
          <Reveal delay={140}>
            <div className="mt-space-lg bg-primary text-on-primary rounded-xl p-space-md sm:p-space-lg shadow-lg flex flex-col md:flex-row items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-md">
                <div className="w-12 h-12 rounded-full bg-primary-container flex items-center justify-center text-on-primary-container shrink-0 animate-sapea-ai-glow">
                  <span className="material-symbols-outlined text-[28px]">magic_button</span>
                </div>
                <div>
                  <h4 className="font-headline-sm text-headline-sm font-bold text-on-primary">
                    Tu as un événement précis ou un budget strict ?
                  </h4>
                  <p className="font-body-md text-body-md text-on-primary-container">
                    Exprime ton besoin en nouchi ou en français au styliste IA : &quot;Un pantalon et une chemise pour 15 000 FCFA&quot;
                  </p>
                </div>
              </div>
              <Link
                to="/styliste-ia"
                className="group shrink-0 bg-secondary-container text-on-secondary-container px-space-lg py-2.5 rounded-lg font-label-md text-label-md font-bold hover:opacity-95 hover:-translate-y-0.5 active:scale-[0.98] transition-all flex items-center gap-space-xs"
              >
                Lancer une consultation IA
                <span className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:translate-x-1">
                  arrow_forward
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* BOUTIQUES LOCALES D'ABIDJAN */}
      <section className="w-full py-space-xl bg-surface">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-sm mb-space-lg">
            <div>
              <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">
                Commerce de Proximité
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Boutiques locales à découvrir
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Soutiens les commerçants et ateliers d&apos;Abidjan. Récupération sur place ou livraison express.
              </p>
            </div>
            <Link
              to="/boutiques"
              className="group font-label-md text-label-md text-primary hover:underline flex items-center gap-1"
            >
              Voir toutes les 450+ boutiques
              <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
                arrow_forward
              </span>
            </Link>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
            {STITCH_HOME_SHOPS.map((shop, idx) => (
              <Reveal key={shop.id} delay={idx * 85} className="h-full">
                <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
                  <div className="relative w-full h-44 bg-surface-container overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                      alt={shop.alt}
                      src={shop.image}
                    />
                    <span className="absolute top-2 left-2 bg-surface-container-lowest/90 backdrop-blur text-primary text-label-sm font-label-sm px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">location_on</span> {shop.commune}
                    </span>
                  </div>
                <div className="p-space-md flex flex-col flex-1 justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-primary bg-primary-fixed px-2 py-0.5 rounded font-bold">
                        Certifié SAPÉA
                      </span>
                      <div className="flex items-center gap-1 text-secondary">
                        <span
                          className="material-symbols-outlined text-[16px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                        <span className="font-label-sm text-label-sm font-bold">
                          {shop.rating} ({shop.reviewsCount})
                        </span>
                      </div>
                    </div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mt-2">
                      {shop.name}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-1">
                      {shop.description}
                    </p>
                  </div>
                  <div className="mt-space-md pt-space-xs flex items-center justify-between">
                    <span className="font-body-sm text-body-sm text-on-surface-variant font-bold">
                      {shop.articlesCount} articles en ligne
                    </span>
                    <Link
                      to={`/boutique/${shop.slug}`}
                      className="font-label-sm text-label-sm text-primary font-bold hover:underline"
                    >
                      Visiter →
                    </Link>
                  </div>
                </div>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NOUVEAUTÉS & BONNES AFFAIRES */}
      <section className="w-full py-space-xl bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <Reveal className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-lg">
            <div>
              <span className="font-label-sm text-label-sm text-secondary-container uppercase font-bold tracking-wider">
                Arrivages de la semaine
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                Nouveautés &amp; Bonnes Affaires
              </h2>
            </div>
            <div className="flex items-center gap-space-sm flex-wrap">
              {(['Tous', 'Robes', 'Chemises', 'Enfants'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveProductTab(tab)}
                  className={
                    activeProductTab === tab
                      ? 'px-space-md py-1.5 rounded-lg bg-surface-container-high font-label-md text-label-md text-on-surface font-bold active:scale-[0.97] transition-all'
                      : 'px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container font-label-md text-label-md active:scale-[0.97] transition-all'
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
          </Reveal>

          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
            {filteredProducts.map((p, idx) => (
              <Reveal key={p.id} delay={(idx % 4) * 70} className="h-full">
                <div className="group bg-surface-container-lowest rounded-xl shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col overflow-hidden h-full">
                  <div className="relative w-full aspect-[4/5] bg-surface-container overflow-hidden">
                    <Link to={`/produit/${p.id}`} className="block w-full h-full">
                      <img
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                        alt={p.alt}
                        src={p.image}
                      />
                    </Link>
                    {p.badgeText && (
                      <span
                        className={`absolute top-2 left-2 font-label-sm text-label-sm px-2 py-0.5 rounded font-bold ${
                          p.badgeVariant === 'primary'
                            ? 'bg-primary text-on-primary'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {p.badgeText}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFavorite(p.id)}
                      aria-label="Ajouter aux favoris"
                      className={`absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-lowest/80 backdrop-blur flex items-center justify-center active:scale-90 transition-all ${
                        favorites[p.id] ? 'text-error' : 'text-on-surface-variant hover:text-error'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[18px] ${favorites[p.id] ? 'animate-sapea-pop' : ''}`}
                        style={favorites[p.id] ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      >
                        favorite
                      </span>
                    </button>
                  </div>

                <div className="p-space-sm flex flex-col flex-1 justify-between">
                  <div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      {p.shopName} {p.commune ? `• ${p.commune}` : ''}
                    </span>
                    <Link to={`/produit/${p.id}`}>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold group-hover:text-primary transition-colors line-clamp-1">
                        {p.name}
                      </h4>
                    </Link>
                    <div className="flex items-center gap-space-xs mt-1">
                      <span className="font-headline-sm text-headline-sm text-primary font-bold">
                        {p.priceXOF.toLocaleString('fr-FR')} XOF
                      </span>
                      {p.oldPriceXOF && (
                        <span className="font-body-sm text-body-sm text-outline line-through">
                          {p.oldPriceXOF.toLocaleString('fr-FR')} XOF
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddProduct(p)}
                    className="mt-space-sm w-full py-2 bg-surface-container-low hover:bg-primary hover:text-on-primary active:scale-[0.97] font-label-md text-label-md rounded text-primary transition-all flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
                    Ajouter
                  </button>
                </div>
              </div>
              </Reveal>
            ))}
          </div>

          {/* More button */}
          <Reveal delay={100} className="mt-space-lg flex justify-center">
            <Link
              to="/catalogue"
              className="bg-surface-container-high hover:bg-surface-variant hover:-translate-y-0.5 active:scale-[0.98] font-label-md text-label-md text-on-surface px-space-xl py-3 rounded-lg transition-all flex items-center gap-2"
            >
              Charger plus de vêtements
              <span className="material-symbols-outlined text-[18px]">expand_more</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* COMMENT FONCTIONNE SAPÉA (3 ÉTAPES CLAIRES) */}
      <section id="comment-ca-marche" className="w-full py-space-xl bg-surface-container-low">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <Reveal className="text-center max-w-2xl mx-auto mb-space-xl">
            <span className="font-label-sm text-label-sm text-primary uppercase font-bold tracking-wider">
              Simplicité &amp; Sérénité
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight mt-1">
              Comment fonctionne SAPÉA ?
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant mt-2">
              La mode d&apos;Abidjan à portée de main en trois étapes sécurisées et sans tracasseries.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg relative">
            {/* Step 1 */}
            <Reveal delay={0}>
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-space-sm relative h-full">
                <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center font-headline-md text-headline-md font-bold">
                  1
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Trouve ou demande au Styliste IA
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Parcours les boutiques locales ou décris ton événement et ton budget au styliste IA pour recevoir des recommandations sur-mesure.
                </p>
                <div className="pt-space-xs flex items-center gap-1 text-primary font-label-sm text-label-sm font-bold">
                  <span className="material-symbols-outlined text-[16px]">tune</span>
                  Filtres par commune &amp; taille
                </div>
              </div>
            </Reveal>

            {/* Step 2 */}
            <Reveal delay={110}>
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-space-sm relative h-full">
                <div className="w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center font-headline-md text-headline-md font-bold">
                  2
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Commande auprès du vendeur local
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Valide ton panier en direct. Chaque marchand est certifié et prépare ton paquet avec le plus grand soin.
                </p>
                <div className="pt-space-xs flex items-center gap-1 text-secondary font-label-sm text-label-sm font-bold">
                  <span className="material-symbols-outlined text-[16px]">verified_user</span>
                  Vendeurs vérifiés en Côte d&apos;Ivoire
                </div>
              </div>
            </Reveal>

            {/* Step 3 */}
            <Reveal delay={220}>
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col gap-space-sm relative h-full">
                <div className="w-12 h-12 rounded-xl bg-tertiary text-on-tertiary flex items-center justify-center font-headline-md text-headline-md font-bold">
                  3
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Reçois à domicile ou retire en boutique
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Paiement sécurisé par Wave ou Orange Money. Livraison rapide en 24h à Abidjan ou retrait immédiat au magasin du commerçant.
                </p>
                <div className="pt-space-xs flex items-center gap-1 text-tertiary font-label-sm text-label-sm font-bold">
                  <span className="material-symbols-outlined text-[16px]">account_balance_wallet</span>
                  Paiement Wave sans surcoût
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* BANNIÈRE D'APPEL VENDEUR */}
      <section className="w-full py-space-xl bg-surface">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <Reveal>
            <div className="relative bg-gradient-to-r from-primary to-primary-container text-on-primary rounded-xl overflow-hidden shadow-xl p-space-lg md:p-space-xl">
              <div className="absolute -right-10 -bottom-10 w-80 h-80 rounded-full bg-secondary-container/20 blur-3xl pointer-events-none animate-sapea-halo" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center relative z-10">
              <div className="lg:col-span-8 flex flex-col gap-space-sm">
                <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-space-sm py-1 rounded-full w-fit uppercase font-bold tracking-wider">
                  Espace Créateurs &amp; Boutiques Ivoiriennes
                </span>
                <h2 className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-on-primary tracking-tight">
                  Fais grandir ta boutique sur SAPÉA
                </h2>
                <p className="font-body-lg text-body-lg text-on-primary-container max-w-2xl">
                  Vends tes vêtements à des milliers de clients partout en Côte d&apos;Ivoire. Bénéficie d&apos;une commission claire de 12%, d&apos;une visibilité boostée par notre styliste IA et de versements rapides par Wave.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md pt-space-xs">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-secondary-fixed text-[24px]">percent</span>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm font-bold text-on-primary">12% fixe</span>
                      <span className="font-body-sm text-body-sm text-on-primary-container">
                        Pas d&apos;abonnement caché
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-secondary-fixed text-[24px]">speed</span>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm font-bold text-on-primary">Sous 24h</span>
                      <span className="font-body-sm text-body-sm text-on-primary-container">
                        Validation de ta boutique
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-secondary-fixed text-[24px]">payments</span>
                    <div className="flex flex-col">
                      <span className="font-headline-sm text-headline-sm font-bold text-on-primary">Wave Direct</span>
                      <span className="font-body-sm text-body-sm text-on-primary-container">
                        Paiement chaque semaine
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-space-sm justify-center lg:items-end">
                <Link
                  to="/vendeur/inscription"
                  className="w-full sm:w-auto lg:w-full text-center bg-secondary-container text-on-secondary-container font-label-lg text-label-lg px-space-lg py-3.5 rounded-lg shadow-md hover:opacity-95 hover:-translate-y-0.5 active:scale-[0.98] transition-all font-bold"
                >
                  Ouvrir ma boutique gratuite
                </Link>
                <a
                  href="#comment-ca-marche"
                  className="w-full sm:w-auto lg:w-full text-center bg-surface-container-lowest text-primary font-label-md text-label-md px-space-lg py-3 rounded-lg shadow-sm hover:bg-surface-container active:scale-[0.98] transition-all"
                >
                  Guide du vendeur ivoirien
                </a>
              </div>
            </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

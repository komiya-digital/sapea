import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { Reveal } from '@/components/ui/Reveal';
import {
  STITCH_CATALOG_PRODUCTS,
  STITCH_FEATURED_NEIGHBORHOOD_SHOPS,
  STITCH_HOME_SHOPS,
  type StitchProduct,
} from '@/data/stitchMockData';

interface BoutiquesCatalogContentProps {
  defaultHub?: 'articles' | 'boutiques';
}

const COMMUNES_LIST = [
  { label: 'Cocody (Angré, Riviera)', value: 'Cocody', count: 84 },
  { label: 'Treichville (Marché & Ateliers)', value: 'Treichville', count: 112 },
  { label: 'Marcory (Zone 4 & Résidentiel)', value: 'Marcory', count: 56 },
  { label: 'Yopougon (Siporex, Selmer)', value: 'Yopougon', count: 61 },
  { label: 'Plateau (Showrooms créateurs)', value: 'Plateau', count: 19 },
  { label: 'Grand-Bassam (Artisans Tissage)', value: 'Grand-Bassam', count: 23 },
  { label: 'Yamoussoukro & Bouaké', value: 'Yamoussoukro & Bouaké', count: 15 },
];

const CATEGORIES_LIST: { label: string; value: StitchProduct['category']; count: number }[] = [
  { label: 'Robes & Ensembles Wax', value: 'Robes', count: 142 },
  { label: 'Chemises Pagne Tissé / Wax', value: 'Chemises', count: 89 },
  { label: 'Costumes Décontractés', value: 'Costumes', count: 34 },
  { label: 'Chaussures & Sandales cuir', value: 'Chaussures', count: 28 },
  { label: 'Sacs & Accessoires Raphia', value: 'Accessoires', count: 31 },
];

export const BoutiquesCatalogContent: React.FC<BoutiquesCatalogContentProps> = ({
  defaultHub = 'articles',
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem } = useCart();

  const initialGender = (searchParams.get('gender') as 'all' | 'femme' | 'homme' | 'famille') || 'all';
  const querySearch = searchParams.get('q') || '';

  const [hub, setHub] = useState<'articles' | 'boutiques'>(defaultHub);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCommunes, setSelectedCommunes] = useState<string[]>([]);
  const [genderFilter, setGenderFilter] = useState<'all' | 'femme' | 'homme' | 'famille'>(initialGender);
  const [budgetRange, setBudgetRange] = useState<'all' | 'under10' | '10to25' | '25to50' | 'over50'>('all');
  const [sortBy, setSortBy] = useState('pertinence');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  const [activeChips, setActiveChips] = useState<string[]>(['Cocody & Treichville', 'Paiement Wave']);
  const [currentPage, setCurrentPage] = useState(1);

  // Sync URL gender param
  React.useEffect(() => {
    const g = searchParams.get('gender');
    if (g === 'femme' || g === 'homme' || g === 'famille') {
      setGenderFilter(g);
    } else if (!g) {
      setGenderFilter('all');
    }
  }, [searchParams]);

  const toggleCategory = (val: string) => {
    setSelectedCategories((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
    );
  };

  const toggleCommune = (val: string) => {
    setSelectedCommunes((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
    );
  };

  const resetAll = () => {
    setSelectedCategories([]);
    setSelectedCommunes([]);
    setGenderFilter('all');
    setBudgetRange('all');
    setActiveChips([]);
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    let list = [...STITCH_CATALOG_PRODUCTS];

    if (querySearch.trim()) {
      const q = querySearch.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shopName.toLowerCase().includes(q) ||
          p.commune.toLowerCase().includes(q)
      );
    }

    if (genderFilter !== 'all') {
      list = list.filter((p) => p.gender === genderFilter);
    }

    if (selectedCategories.length > 0) {
      list = list.filter((p) => selectedCategories.includes(p.category));
    }

    if (selectedCommunes.length > 0) {
      list = list.filter((p) => selectedCommunes.includes(p.commune));
    }

    if (budgetRange === 'under10') list = list.filter((p) => p.priceXOF < 10000);
    if (budgetRange === '10to25') list = list.filter((p) => p.priceXOF >= 10000 && p.priceXOF <= 25000);
    if (budgetRange === '25to50') list = list.filter((p) => p.priceXOF > 25000 && p.priceXOF <= 50000);
    if (budgetRange === 'over50') list = list.filter((p) => p.priceXOF > 50000);

    if (sortBy === 'price-asc') list.sort((a, b) => a.priceXOF - b.priceXOF);
    if (sortBy === 'price-desc') list.sort((a, b) => b.priceXOF - a.priceXOF);
    if (sortBy === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    return list;
  }, [querySearch, genderFilter, selectedCategories, selectedCommunes, budgetRange, sortBy]);

  const handleQuickAdd = (p: StitchProduct) => {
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
      stockAvailable: 8,
    });
    setAddedIds((prev) => ({ ...prev, [p.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [p.id]: false }));
    }, 1800);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Curated Hero Strip */}
      <section className="w-full bg-surface-container-low px-margin-mobile sm:px-margin py-space-lg relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-primary-fixed/30 blur-3xl pointer-events-none animate-sapea-halo" />
        <div
          className="absolute left-1/3 -bottom-20 w-80 h-80 rounded-full bg-secondary-fixed/40 blur-2xl pointer-events-none animate-sapea-halo"
          style={{ animationDelay: '3s' }}
        />
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-space-md relative z-10">
          <div className="max-w-2xl animate-sapea-fade-up">
            <div className="flex flex-wrap items-center gap-space-xs mb-space-xs">
              <span className="inline-flex items-center gap-1 bg-primary text-on-primary font-label-sm text-label-sm px-space-sm py-1 rounded-full uppercase tracking-wider">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                100% Marchands Ivoiriens
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-tertiary">near_me</span>
                450+ Boutiques à Abidjan &amp; Intérieur
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
              Mode locale &amp; Boutiques indépendantes
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mt-1">
              Soutenez les créateurs et boutiques de quartier en Côte d&apos;Ivoire. Qualité certifiée, tissus authentiques et prix directs sans intermédiaire.
            </p>
          </div>

          {/* Segmented Hub Pills */}
          <div className="flex items-center gap-space-xs bg-surface-container-highest p-1.5 rounded-xl self-start md:self-auto shadow-sm">
            <button
              type="button"
              onClick={() => setHub('articles')}
              className={
                hub === 'articles'
                  ? 'font-label-md text-label-md px-space-md py-2 rounded-lg bg-primary text-on-primary shadow-sm flex items-center gap-1 transition-all'
                  : 'font-label-md text-label-md px-space-md py-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all flex items-center gap-1'
              }
            >
              <span className="material-symbols-outlined text-[18px]">grid_view</span>
              Articles (324)
            </button>
            <button
              type="button"
              onClick={() => setHub('boutiques')}
              className={
                hub === 'boutiques'
                  ? 'font-label-md text-label-md px-space-md py-2 rounded-lg bg-primary text-on-primary shadow-sm flex items-center gap-1 transition-all'
                  : 'font-label-md text-label-md px-space-md py-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all flex items-center gap-1'
              }
            >
              <span className="material-symbols-outlined text-[18px]">storefront</span>
              Boutiques (48)
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Controls Bar */}
      <section className="w-full bg-surface-container-lowest shadow-sm py-space-sm px-margin-mobile sm:px-margin">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-space-sm">
          <div className="flex items-center gap-space-sm flex-wrap">
            <span className="font-label-md text-label-md text-on-surface flex items-center gap-1">
              <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
              Filtres actifs :
            </span>
            {activeChips.map((chip) => (
              <span
                key={chip}
                className="inline-flex items-center gap-1 bg-surface-container px-space-sm py-1 rounded-full font-body-sm text-body-sm text-on-surface"
              >
                {chip}
                <button
                  type="button"
                  onClick={() => setActiveChips((prev) => prev.filter((c) => c !== chip))}
                  className="hover:text-error transition-colors flex items-center"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </span>
            ))}
            {genderFilter !== 'all' && (
              <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed-variant px-space-sm py-1 rounded-full font-body-sm text-body-sm font-semibold">
                Genre : {genderFilter}
                <button
                  type="button"
                  onClick={() => {
                    setGenderFilter('all');
                    setSearchParams({});
                  }}
                  className="hover:text-error transition-colors flex items-center"
                >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={resetAll}
              className="font-label-sm text-label-sm text-primary hover:underline"
            >
              Réinitialiser tout
            </button>
          </div>

          {/* Sorting Bar */}
          <div className="flex items-center gap-space-sm min-w-max">
            <span className="font-label-md text-label-md text-on-surface-variant flex items-center gap-1">
              <span className="material-symbols-outlined text-[18px]">sort</span>
              Trier par :
            </span>
            <div className="relative inline-block text-left">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-surface-container-low text-on-surface font-label-md text-label-md px-space-md py-2 pr-8 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option value="pertinence">Pertinence SAPÉA</option>
                <option value="price-asc">Prix croissant (FCFA)</option>
                <option value="price-desc">Prix décroissant</option>
                <option value="rating">Mieux notés par la communauté</option>
                <option value="proximity">Proximité (Communes d&apos;Abidjan)</option>
              </select>
              <span className="material-symbols-outlined absolute right-2 top-2.5 pointer-events-none text-outline text-[18px]">
                expand_more
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body Content Grid */}
      <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin py-space-lg w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* Left Faceted Filter Sidebar */}
          <aside className="lg:col-span-3 flex flex-col gap-space-md">
            {/* Wave Guarantee Badge */}
            <div className="bg-primary/5 rounded-xl p-space-md flex items-center gap-space-sm shadow-sm">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
              </div>
              <div>
                <p className="font-headline-sm text-headline-sm text-primary leading-tight font-bold">
                  100% Garanti Wave
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Fonds sécurisés jusqu&apos;à la remise en main propre.
                </p>
              </div>
            </div>

            <form className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col gap-space-lg">
              {/* Catégories */}
              <fieldset className="flex flex-col gap-space-xs">
                <legend className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs flex items-center justify-between w-full">
                  <span>Catégories</span>
                  <span className="material-symbols-outlined text-outline text-[20px]">checkroom</span>
                </legend>
                {CATEGORIES_LIST.map((cat) => (
                  <label
                    key={cat.value}
                    className="flex items-center gap-space-xs text-on-surface-variant hover:text-on-surface cursor-pointer py-1"
                  >
                    <input
                      checked={selectedCategories.includes(cat.value)}
                      onChange={() => toggleCategory(cat.value)}
                      className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary"
                      type="checkbox"
                    />
                    <span className="font-body-md text-body-md flex-1">{cat.label}</span>
                    <span className="font-label-sm text-label-sm text-outline">{cat.count}</span>
                  </label>
                ))}
              </fieldset>

              {/* Genre */}
              <fieldset className="flex flex-col gap-space-xs pt-space-xs">
                <legend className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs flex items-center justify-between w-full">
                  <span>Genre</span>
                  <span className="material-symbols-outlined text-outline text-[20px]">people</span>
                </legend>
                <div className="grid grid-cols-3 gap-1 bg-surface-container-low p-1 rounded-lg">
                  {[
                    { label: 'Femme', value: 'femme' as const },
                    { label: 'Homme', value: 'homme' as const },
                    { label: 'Famille', value: 'famille' as const },
                  ].map((g) => (
                    <button
                      key={g.value}
                      type="button"
                      onClick={() => setGenderFilter(genderFilter === g.value ? 'all' : g.value)}
                      className={
                        genderFilter === g.value
                          ? 'py-1.5 text-center font-label-md text-label-md rounded bg-surface-container-lowest text-primary font-bold shadow-sm'
                          : 'py-1.5 text-center font-label-md text-label-md rounded text-on-surface-variant hover:text-on-surface'
                      }
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Origine Boutique */}
              <fieldset className="flex flex-col gap-space-xs pt-space-xs">
                <legend className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs flex items-center justify-between w-full">
                  <span>Origine Boutique</span>
                  <span className="material-symbols-outlined text-outline text-[20px]">location_on</span>
                </legend>
                <div className="flex flex-col max-h-48 overflow-y-auto pr-1">
                  {COMMUNES_LIST.map((com) => (
                    <label
                      key={com.value}
                      className="flex items-center gap-space-xs text-on-surface-variant hover:text-on-surface cursor-pointer py-1"
                    >
                      <input
                        checked={selectedCommunes.includes(com.value)}
                        onChange={() => toggleCommune(com.value)}
                        className="w-4 h-4 rounded accent-primary"
                        type="checkbox"
                      />
                      <span className="font-body-md text-body-md flex-1">{com.label}</span>
                      <span className="font-label-sm text-label-sm text-outline">{com.count}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Budget Range in XOF */}
              <fieldset className="flex flex-col gap-space-xs pt-space-xs">
                <legend className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs flex items-center justify-between w-full">
                  <span>Budget (FCFA)</span>
                  <span className="material-symbols-outlined text-outline text-[20px]">payments</span>
                </legend>
                <div className="space-y-1">
                  {[
                    { label: 'Tous les budgets', value: 'all' as const },
                    { label: 'Moins de 10 000 XOF', value: 'under10' as const },
                    { label: '10 000 - 25 000 XOF', value: '10to25' as const },
                    { label: '25 000 - 50 000 XOF', value: '25to50' as const },
                    { label: 'Plus de 50 000 XOF', value: 'over50' as const },
                  ].map((b) => (
                    <label
                      key={b.value}
                      className="flex items-center gap-space-xs text-on-surface-variant hover:text-on-surface cursor-pointer py-1"
                    >
                      <input
                        checked={budgetRange === b.value}
                        onChange={() => setBudgetRange(b.value)}
                        className="accent-primary"
                        name="budget"
                        type="radio"
                      />
                      <span
                        className={`font-body-md text-body-md ${
                          budgetRange === b.value ? 'font-semibold text-primary' : ''
                        }`}
                      >
                        {b.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* Services & Garanties */}
              <fieldset className="flex flex-col gap-space-xs pt-space-xs">
                <legend className="font-headline-sm text-headline-sm text-on-surface font-bold mb-space-xs flex items-center justify-between w-full">
                  <span>Services &amp; Garanties</span>
                  <span className="material-symbols-outlined text-outline text-[20px]">verified_user</span>
                </legend>
                <label className="flex items-center gap-space-xs text-on-surface-variant hover:text-on-surface cursor-pointer py-1">
                  <input defaultChecked className="w-4 h-4 rounded accent-primary" type="checkbox" />
                  <span className="font-body-md text-body-md flex-1">Expédié sous 24h Abidjan</span>
                  <span className="material-symbols-outlined text-[16px] text-secondary">bolt</span>
                </label>
                <label className="flex items-center gap-space-xs text-on-surface-variant hover:text-on-surface cursor-pointer py-1">
                  <input defaultChecked className="w-4 h-4 rounded accent-primary" type="checkbox" />
                  <span className="font-body-md text-body-md flex-1">Paiement Wave accepté</span>
                  <span className="font-label-sm text-label-sm text-primary font-bold">W</span>
                </label>
                <label className="flex items-center gap-space-xs text-on-surface-variant hover:text-on-surface cursor-pointer py-1">
                  <input className="w-4 h-4 rounded accent-primary" type="checkbox" />
                  <span className="font-body-md text-body-md flex-1">Validé Styliste IA</span>
                  <span className="material-symbols-outlined text-[16px] text-tertiary">auto_awesome</span>
                </label>
              </fieldset>
            </form>

            {/* Mini Community Impact Card */}
            <div className="bg-surface-container-high rounded-xl p-space-md flex flex-col gap-space-xs">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm text-secondary uppercase font-bold tracking-wider">
                  Impact Local
                </span>
                <span className="font-headline-sm text-headline-sm font-bold text-primary">88%</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                De la valeur de chaque commande reste directement chez les couturiers et revendeurs ivoiriens de quartier.
              </p>
              <div className="w-full bg-surface-container-low h-2 rounded-full overflow-hidden mt-1">
                <div className="bg-primary h-full rounded-full" style={{ width: '88%' }} />
              </div>
            </div>
          </aside>

          {/* Right Main Content & Product Showcase */}
          <div className="lg:col-span-9 flex flex-col gap-space-lg">
            {/* Banner Spotlight: Boutique de la Semaine */}
            <Reveal>
              <article className="group relative w-full rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 bg-primary text-on-primary">
                <div className="grid grid-cols-1 md:grid-cols-12 min-h-[220px]">
                  <div className="md:col-span-7 p-space-lg flex flex-col justify-between z-10">
                    <div>
                      <div className="flex items-center gap-space-xs mb-space-xs">
                        <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-space-sm py-0.5 rounded-full uppercase font-bold flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
                          Boutique de la semaine
                        </span>
                        <span className="font-label-sm text-label-sm text-on-primary/80">
                          Treichville, Rue 12
                        </span>
                      </div>
                      <h2 className="font-headline-lg text-headline-lg font-bold leading-tight">
                        Atelier Kente &amp; Wax Moderne
                      </h2>
                      <p className="font-body-md text-body-md text-on-primary/90 mt-1 max-w-md">
                        Maître couturier Jean-Luc Bahi revisite les étoffes traditionnelles en coupes modernes pour la vie active et les cérémonies.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-space-md pt-space-md">
                      <div className="flex items-center gap-1 font-label-md text-label-md">
                        <span
                          className="material-symbols-outlined text-[18px] text-secondary-container"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                        <span>4.9 / 5</span>
                        <span className="text-on-primary/70 font-body-sm">(124 avis vérifiés)</span>
                      </div>
                      <Link
                        to="/boutique/maison-wax-traditions"
                        className="font-label-md text-label-md bg-surface-container-lowest text-primary px-space-md py-2 rounded-lg shadow hover:bg-surface active:scale-[0.98] transition-all flex items-center gap-1 font-bold"
                      >
                        Visiter la boutique
                        <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">
                          arrow_forward
                        </span>
                      </Link>
                    </div>
                  </div>
                  <div className="md:col-span-5 relative min-h-[160px] md:min-h-full overflow-hidden">
                    <img
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                      alt="Intérieur chaleureux d'un atelier de couture à Treichville Abidjan"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuCZ7uFniuLwY6WzrtbYKq5hm51AyTMdvxVmLaJm_C0GreLyQH3i9ImxeO3-CCWytlBytHXGmQmU0O0GtMZUHouVdHZ39xi4tHtDh7h3qvmwUxpQTl80CmrKaBEkYsvDEpt5qZsElKfuNtlnK6LBkYwnbr_ju-GO7K--YBG9dYSK68MllS7YeewRlzJog8AUvpqa9lB5F0zNmX3zqwKo56TFYQ9TjqImvD7EPEhxPHg"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-primary via-primary/40 to-transparent" />
                  </div>
                </div>
              </article>
            </Reveal>

            {hub === 'boutiques' ? (
              /* Boutiques Directory Grid when segmented toggle is on Boutiques */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
                {STITCH_HOME_SHOPS.map((shop, idx) => (
                  <Reveal key={shop.id} delay={(idx % 2) * 80} className="h-full">
                    <div className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
                      <div className="relative w-full h-52 bg-surface-container overflow-hidden">
                        <img
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
                          alt={shop.alt}
                          src={shop.image}
                        />
                      <span className="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur text-primary text-label-sm font-label-sm px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">location_on</span> {shop.commune}
                      </span>
                    </div>
                    <div className="p-space-md flex flex-col flex-1 justify-between gap-space-sm">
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
                        <h3 className="font-headline-md text-headline-md text-on-surface font-bold mt-2">
                          {shop.name}
                        </h3>
                        <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                          {shop.description}
                        </p>
                      </div>
                      <div className="pt-space-sm border-t border-surface-container flex items-center justify-between">
                        <span className="font-label-md text-label-md text-on-surface-variant">
                          {shop.articlesCount} articles en ligne
                        </span>
                        <Link
                          to={`/boutique/${shop.slug}`}
                          className="font-label-md text-label-md text-primary font-bold hover:underline flex items-center gap-1"
                        >
                          Visiter la boutique
                          <span className="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-1">arrow_forward</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                  </Reveal>
                ))}
              </div>
            ) : (
              /* Product Cards Grid */
              <>
                {filteredProducts.length === 0 ? (
                  <div className="bg-surface-container-lowest rounded-xl p-space-xl text-center space-y-3 shadow-sm">
                    <span className="material-symbols-outlined text-[40px] text-outline">search_off</span>
                    <p className="font-headline-sm text-headline-sm text-on-surface">
                      Aucun article ne correspond à ces filtres.
                    </p>
                    <button
                      type="button"
                      onClick={resetAll}
                      className="bg-primary text-on-primary px-space-md py-2 rounded-lg font-label-md text-label-md"
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-space-md">
                    {filteredProducts.map((p) => {
                      const isAdded = !!addedIds[p.id];
                      const isFav = !!favorites[p.id];
                      return (
                        <div
                          key={p.id}
                          className="bg-surface-container-lowest rounded-xl p-space-sm shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 flex flex-col group relative"
                        >
                          <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden bg-surface-container">
                            <Link to={`/produit/${p.id}`} className="block w-full h-full">
                              <img
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                                alt={p.alt}
                                src={p.image}
                              />
                            </Link>

                            {p.badgeText && (
                              <span
                                className={`absolute top-2 left-2 font-label-sm text-label-sm px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm ${
                                  p.badgeVariant === 'primary'
                                    ? 'bg-primary text-on-primary'
                                    : p.badgeVariant === 'secondary'
                                    ? 'bg-secondary text-on-secondary'
                                    : 'bg-secondary-container text-on-secondary-container font-bold'
                                }`}
                              >
                                {p.badgeIcon && (
                                  <span className="material-symbols-outlined text-[12px]">{p.badgeIcon}</span>
                                )}
                                {p.badgeText}
                              </span>
                            )}

                            <button
                              type="button"
                              aria-label="Ajouter aux favoris"
                              onClick={() => setFavorites((prev) => ({ ...prev, [p.id]: !prev[p.id] }))}
                              className={`absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-lowest/90 active:scale-90 transition-all flex items-center justify-center shadow-sm ${
                                isFav ? 'text-error' : 'text-on-surface hover:text-error'
                              }`}
                            >
                              <span
                                className={`material-symbols-outlined text-[18px] ${isFav ? 'animate-sapea-pop' : ''}`}
                                style={isFav ? { fontVariationSettings: "'FILL' 1" } : undefined}
                              >
                                favorite
                              </span>
                            </button>

                            {p.aiTip && (
                              <div className="absolute bottom-2 left-2 right-2 bg-surface-container-lowest/95 backdrop-blur-sm rounded-lg p-2 flex items-center gap-1 shadow-sm">
                                <span className="material-symbols-outlined text-[16px] text-tertiary">
                                  auto_awesome
                                </span>
                                <span className="font-label-sm text-label-sm text-tertiary font-bold truncate">
                                  {p.aiTip}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-1 pt-space-sm flex-1">
                            <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                              <span className="font-medium text-primary flex items-center gap-1 truncate">
                                <span className="material-symbols-outlined text-[14px]">store</span>
                                {p.shopName}
                              </span>
                              <span className="flex items-center gap-0.5 text-secondary shrink-0">
                                <span
                                  className="material-symbols-outlined text-[14px]"
                                  style={{ fontVariationSettings: "'FILL' 1" }}
                                >
                                  star
                                </span>
                                {p.rating?.toFixed(1)}
                              </span>
                            </div>
                            <Link to={`/produit/${p.id}`}>
                              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                                {p.name}
                              </h3>
                            </Link>
                            <div className="flex items-baseline gap-space-xs mt-auto pt-space-xs">
                              <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                                {p.priceXOF.toLocaleString('fr-FR')} XOF
                              </span>
                              {p.oldPriceXOF && (
                                <span className="font-body-sm text-body-sm text-outline line-through">
                                  {p.oldPriceXOF.toLocaleString('fr-FR')} XOF
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-on-surface-variant font-body-sm text-body-sm">
                              <span className="material-symbols-outlined text-[14px] text-primary">
                                {p.shippingLabel?.includes('Wave') ? 'account_balance_wallet' : 'local_shipping'}
                              </span>
                              <span>{p.shippingLabel}</span>
                            </div>
                            <div className="grid grid-cols-5 gap-space-xs pt-space-xs">
                              <button
                                type="button"
                                onClick={() => handleQuickAdd(p)}
                                className={`col-span-4 font-label-md text-label-md py-2 px-space-sm rounded-lg flex items-center justify-center gap-1 transition-colors ${
                                  isAdded
                                    ? 'bg-tertiary-container text-on-tertiary'
                                    : 'bg-primary text-on-primary hover:bg-primary-container'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[18px]">
                                  {isAdded ? 'done' : 'shopping_bag'}
                                </span>
                                {isAdded ? 'Ajouté !' : 'Ajouter'}
                              </button>
                              <Link
                                to={`/produit/${p.id}`}
                                aria-label="Conseil de taille instantané"
                                className="col-span-1 bg-surface-container hover:bg-surface-container-high text-primary rounded-lg flex items-center justify-center transition-colors"
                              >
                                <span className="material-symbols-outlined text-[18px]">straighten</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* Embedded Interactive AI Style Consultation Callout */}
            <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm flex flex-col md:flex-row items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-md">
                <div className="w-12 h-12 rounded-xl bg-tertiary-container text-on-tertiary-container flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-[28px]">smart_toy</span>
                </div>
                <div>
                  <p className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    Besoin d&apos;aide pour assortir un pagne ou choisir votre taille ?
                  </p>
                  <p className="font-body-md text-body-md text-on-surface-variant">
                    Le styliste IA SAPÉA analyse l&apos;occasion (mariage, culte, bureau, dot) et vous propose les meilleures tenues locales selon votre morphologie.
                  </p>
                </div>
              </div>
              <Link
                to="/styliste-ia"
                className="w-full md:w-auto font-label-md text-label-md bg-tertiary-container text-on-tertiary px-space-lg py-2.5 rounded-lg font-bold flex items-center justify-center gap-space-xs whitespace-nowrap shadow-sm hover:opacity-95 transition-opacity"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                Démarrer le conseil Styliste IA
              </Link>
            </div>

            {/* Partners & Verified Tailors Strip */}
            <section className="flex flex-col gap-space-md pt-space-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                  Boutiques de quartier à la une
                </h2>
                <button
                  type="button"
                  onClick={() => setHub('boutiques')}
                  className="font-label-md text-label-md text-primary hover:underline flex items-center gap-1"
                >
                  Voir les 48 boutiques
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
                {STITCH_FEATURED_NEIGHBORHOOD_SHOPS.map((s) => (
                  <div
                    key={s.id}
                    className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-label-sm text-label-sm bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">
                          {s.commune}
                        </span>
                        <span className="font-body-sm text-body-sm text-secondary font-bold flex items-center gap-0.5">
                          <span
                            className="material-symbols-outlined text-[14px]"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            star
                          </span>{' '}
                          {s.rating}
                        </span>
                      </div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold mt-2">
                        {s.name}
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                        {s.description}
                      </p>
                    </div>
                    <div className="pt-space-md flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-outline">
                        {s.articlesCount} articles disponibles
                      </span>
                      <Link
                        to={`/boutique/${s.slug}`}
                        className="font-label-md text-label-md text-primary font-bold hover:underline"
                      >
                        Découvrir →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Pagination Controls */}
            <nav aria-label="Pagination Catalogue" className="flex items-center justify-center gap-space-xs pt-space-lg">
              <button
                aria-label="Page précédente"
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="w-10 h-10 rounded-lg bg-surface-container-low text-on-surface-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              {[1, 2, 3].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setCurrentPage(p)}
                  className={
                    currentPage === p
                      ? 'w-10 h-10 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm'
                      : 'w-10 h-10 rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors'
                  }
                >
                  {p}
                </button>
              ))}
              <span className="font-label-md text-label-md text-outline px-1">...</span>
              <button
                type="button"
                onClick={() => setCurrentPage(12)}
                className={
                  currentPage === 12
                    ? 'w-10 h-10 rounded-lg bg-primary text-on-primary font-label-md text-label-md font-bold shadow-sm'
                    : 'w-10 h-10 rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors'
                }
              >
                12
              </button>
              <button
                aria-label="Page suivante"
                type="button"
                onClick={() => setCurrentPage((p) => p + 1)}
                className="w-10 h-10 rounded-lg bg-surface-container-low text-on-surface-variant flex items-center justify-center hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Trust Banner Wave & Fast Dispatch */}
      <section className="w-full bg-surface-container-lowest mt-space-lg py-space-lg px-margin-mobile sm:px-margin shadow-sm">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-space-lg">
          <Reveal delay={0} className="flex items-start gap-space-md">
            <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[28px]">payments</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                Paiement Mobile Wave &amp; Orange Money
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Réglez directement en toute sécurité avec 0 frais caché et confirmation par SMS.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100} className="flex items-start gap-space-md">
            <div className="w-12 h-12 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[28px]">delivery_dining</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                Livraison Rapide à Abidjan
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Colis acheminé par coursier certifié sous 24h à 48h dans toutes les 10 communes.
              </p>
            </div>
          </Reveal>

          <Reveal delay={200} className="flex items-start gap-space-md">
            <div className="w-12 h-12 rounded-xl bg-tertiary-container/20 text-tertiary flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[28px]">verified</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                Boutiques Auditées sur Place
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Chaque atelier est visité par nos équipes à Adjamé, Treichville et Cocody avant homologation.
              </p>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};

export const CatalogPage: React.FC = () => {
  return <BoutiquesCatalogContent defaultHub="articles" />;
};

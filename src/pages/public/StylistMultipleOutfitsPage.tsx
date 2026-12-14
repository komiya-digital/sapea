import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { StylistSubNav } from '@/components/stylist/StylistSubNav';

const MULTI_LOOKS = [
  {
    id: 'ml-1',
    category: 'mariage',
    affinity: '99% Affinité IA',
    contextBadge: 'Mariage civil Riviera',
    weatherBadge: 'Idéal 29°C humide',
    weatherIcon: 'thermostat',
    title: 'Cérémonie Lin Solaire',
    subtitle: 'Assortiment coordonné pour solennité et fraîcheur lagunaire.',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDx72rNOTO3DxfhjYUCDlXYAxgS4NGaAGVX945aK4oEUZytTviOYpyKVCK8JUvJaWG_gKmaMf4tYOOg63sZuGudaapicOpr-j_L338K9W3ff4kLw15DyJHKZvfDt3A6Edp6dNWKRnkjBURVEntsvdIMC7X92H02b_UithMvdMn6vR6LEcMgbsig_2Ml4ivTDguZPEkQkFmNL4YKsb9E8M6nbxQPeuqK2cgcmh95-jQ',
    pieces: [
      { label: 'Chemise Lin Brodé (Treichville)', price: 15000 },
      { label: 'Chino Coton Sable (Marcory)', price: 11500 },
      { label: 'Bracelet Baoulé Perles (Adjamé)', price: 4500 },
    ],
    aiNote:
      "« Ce tissage en lin d'Adjamé évacue parfaitement l'humidité sans froisser excessivement pendant la mairie. »",
    totalXOF: 28500,
    oldTotalXOF: 31000,
    tagBadge: 'Économie Pack -2 500 F',
    tagOrange: true,
  },
  {
    id: 'ml-2',
    category: 'bureau',
    affinity: '96% Affinité IA',
    contextBadge: 'Col officier Plateau',
    weatherBadge: 'Bureau & Afterwork',
    weatherIcon: 'domain',
    title: 'Vendredi Chic Urbain',
    subtitle: "L'équilibre parfait entre rigorisme professionnel et allure africaine.",
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCmmogKwfzuSP4_v3X5zddIQwwZkuXDUI1uc87ldHe1Bay4URkpKTkq4-nbKHe4g8dCjpQvrRY1hynd_lqfAVCGyiROzPffuNjnYbgJRU0NyNMH3G4Y0SnrZEpimu_E1aJNaJipDGwbYGnZebjOA2b9qIhRv-HAFVI7Yjce85Rseg9sd6MNLr3VpCvJEyF5aIWvAyWUWFgdwI6vY1KadYfj2q-tdklmJG3uYsrd19g',
    pieces: [
      { label: 'Veste Saharienne Kaki (Koumassi)', price: 16000 },
      { label: 'Pantalon Lin Pur Ivoire (Cocody)', price: 12500 },
      { label: 'Pochette Soie Tissée Main', price: 3500 },
    ],
    aiNote:
      '« Portez la veste ouverte avec un t-shirt blanc pour passer du bureau de midi au lounge de Zone 4 le soir. »',
    totalXOF: 32000,
    tagBadge: 'Livraison Abidjan Offerte',
    tagOrange: false,
  },
  {
    id: 'ml-3',
    category: 'soiree',
    affinity: '94% Affinité IA',
    contextBadge: 'Option Prestige Artisanale',
    weatherBadge: 'Édition Limitée (10 ex.)',
    weatherIcon: 'star',
    title: 'Soirée Prestige Indigo',
    subtitle: 'Broderie au fil de coton teinté végétal par les maîtres tailleurs de Treichville.',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCEipY69UclEp_0p3NByvdNFCC_bzh15n8Us9KKuZArKCdRF8SIv2i8S8OgrZpXWzuBDR1JcRpBMX1oWmViiq-e7nyuXOiDWf9z5KikvCn407btg8iulCDEfwvrXmuOHJWT5TNC5uJnM_s-VcPdmUbWYYnQj7v_qRlOyAW-heZScOlHic7jSSEaHDqITjF4_LIMs6Z5dcWdnc7tHGQfa43bpK3hI7SuOaTufeBu420',
    pieces: [
      { label: 'Tunique Broderie Indigo Coton', price: 18000 },
      { label: 'Pantalon Noir Droit Ajusté', price: 12000 },
      { label: 'Mocassins Cuir Artisanal (Assinie)', price: 14000 },
    ],
    aiNote:
      "« Les mocassins en cuir naturel d'Assinie s'assouplissent dès le second port et complètent l'allure sans besoin de chaussettes. »",
    totalXOF: 44000,
    tagBadge: 'Paiement 2x Wave dispo',
    tagOrange: false,
  },
];

const HIGHLIGHT_PIECES = [
  {
    id: 'hp-1',
    badge: 'Lin 100%',
    badgeClass: 'bg-surface-container-lowest/90 text-primary',
    shop: 'Maison Wax • Treichville',
    title: 'Chemise Lin Céladon',
    price: 14500,
    size: 'Taille L dispo',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBJOoCpcT4mGe07wsl6ZQ2cg-nCxEjSlax3Mj2VD-w9liTcOk626N2XiVrDu4JWD0nmdG-TIxsW4Fd59Ck_XE5CNJqCxVZ4KOcanQHd9n34s53ad5cy8SdS3PRtad1VfKCt9oYr5Re68oRrd6t8dnY-4qqQ50Bc9j7Tsp1NwblYA-0re2kOZmhsRAOi9U-Qk1COmdfuqfsGAXfK_3EFWYWwLv9OUwJ5EKiEnN73FNw',
  },
  {
    id: 'hp-2',
    badge: 'Coup de cœur',
    badgeClass: 'bg-secondary-container text-on-secondary-container',
    shop: 'Atelier Marcory Couture',
    title: 'Pantalon Souple Lin Beige',
    price: 12500,
    size: 'Taille 42',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDJScdjNy2iGS7ltiBhs-mgQxwk_aNC0PhXfR09UT5-52AXOnaGkQ9wNdXSuoUgsJp4Uyzr1innf5F7UhTUOcID5vCS9GPhty1cnznHgojP9wF77JL_c7NJ8f2va3_OSLpX3CrZbWCN0O-S6IIO4c9g6PMClYPtsPV0Fp8wW2eEkQBvioAumCBoxvJ49Vi-STtEyuMYOzZ-LaownJjiCiSMqJ3QoNUAa7Fk4ynmzUo',
  },
  {
    id: 'hp-3',
    badge: 'Cuir Artisanal',
    badgeClass: 'bg-primary-container text-on-primary',
    shop: 'Cuir & Lagon • Assinie',
    title: 'Mocassins Cuir Assinie',
    price: 14000,
    size: 'Pointure 42',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAOzgj5cOB4Bb1Gqi8LLJ6ur3rZr0eH52NExdjnzKqlWhLQu6UbrqYovRSJ3aBZ8Niqphew_f4BiBlAtyE4EF-XQTKjiTGycRKWPF2m5tWuJndwKX63xsP_YBtcCv4bOBY8WH17VDMsOXih8ESdZ3lmkQlvBpHXpgew7bNAN6HC8ooPhnfg8H5Po0SRpgk5mrF6vHZpDUZhkHXeTQLSy9v2sZeJgEGoeisvMcXlHfo',
  },
  {
    id: 'hp-4',
    badge: 'Patrimoine',
    badgeClass: 'bg-tertiary text-tertiary-fixed',
    shop: 'Orfèvre Korhogo • Adjamé',
    title: 'Collier Bronze Sénoufo',
    price: 6500,
    size: 'Pièce unique',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCgAWGvyxoo6C338hspcbczxelwuLf9iGeJi41-SS72YbG5HOarDz-y3y2PCSpqUcVBOpLSCesmu3F9pj8wfXc_7vUpz3QRQwl7Q9S_EdVhb9iw0NEozqtASFHqDlZmfs5I0lO-_mYihq3yLw9gPFhtjQpd0J3pxFyUxl2HeAcdQGTa-o9mKcaYnSj_crCD_filQ07CUs2a2aHCj_RkGxmK-IE6Jq4dr44CeNCHhrI',
  },
];

export const StylistMultipleOutfitsPage: React.FC = () => {
  const { addItem } = useCart();
  const [filterCategory, setFilterCategory] = useState('all');
  const [budgetValue, setBudgetValue] = useState(35000);
  const [styleChoice, setStyleChoice] = useState('Afro-Chic');
  const [contextQuery, setContextQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<{ title: string; message: string } | null>(null);

  const showToast = (title: string, message: string) => {
    setToast({ title, message });
    setTimeout(() => setToast(null), 4000);
  };

  const visibleLooks =
    filterCategory === 'all'
      ? MULTI_LOOKS
      : MULTI_LOOKS.filter((l) => l.category === filterCategory);

  const handleAddPack = (look: (typeof MULTI_LOOKS)[number]) => {
    look.pieces.forEach((p, i) => {
      addItem({
        productId: `${look.id}-p-${i}`,
        sellerId: 'atelier-atelya',
        sellerName: 'Artisan Certifié SAPÉA',
        name: p.label,
        price: p.price,
        size: 'L',
        color: 'Assorti',
        image: look.image,
        quantity: 1,
        stockAvailable: 5,
      });
    });
    showToast(
      'Pack réservé !',
      `${look.title} (${look.totalXOF.toLocaleString('fr-FR')} FCFA) ajouté à votre panier SAPÉA.`
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast(
        'Algorithme recalculé !',
        `3 nouveaux looks optimisés pour votre budget de ${budgetValue.toLocaleString('fr-FR')} FCFA.`
      );
    }, 800);
  };

  return (
    <div className="flex flex-col w-full">
      <StylistSubNav />

      {/* BANDEAU ATELYA IA (11_ai_stylist_multiple_outfits.html) */}
      <section className="w-full bg-surface-container-low py-space-lg">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mb-space-md">
            <div className="flex items-start gap-space-sm">
              <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-tertiary-fixed shadow-md shrink-0">
                <span
                  className="material-symbols-outlined text-[28px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-space-xs flex-wrap">
                  <span className="font-headline-md text-headline-md text-primary font-bold">
                    Styliste IA ATELYA
                  </span>
                  <span className="font-label-sm text-label-sm bg-tertiary text-tertiary-fixed px-space-sm py-0.5 rounded-full flex items-center gap-1 font-bold">
                    <span className="material-symbols-outlined text-[12px]">bolt</span> ANALYSE TEMPS RÉEL
                  </span>
                  <span className="font-label-sm text-label-sm bg-surface-container-highest text-on-surface-variant px-space-sm py-0.5 rounded-full">
                    Abidjan • Mis à jour il y a 8 min
                  </span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                  Synthèse exclusive générée à partir de vos 14 dernières interactions et consultations d&apos;artisans.
                </p>
              </div>
            </div>

            <div className="w-full lg:w-96 relative">
              <div className="flex items-center bg-surface-container-lowest rounded-xl shadow-sm px-space-md py-2.5">
                <span className="material-symbols-outlined text-outline text-[20px] mr-2">psychology</span>
                <input
                  className="w-full bg-transparent font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
                  placeholder="Préciser une occasion (ex: Dîner gala Cocody)..."
                  type="text"
                  value={contextQuery}
                  onChange={(e) => setContextQuery(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() =>
                    showToast(
                      'Recherche Vocale ATELYA',
                      'Parlez maintenant : Décrivez votre événement abidjanais...'
                    )
                  }
                  className="p-1 rounded-full text-secondary hover:bg-secondary-fixed transition-colors"
                  title="Recherche vocale"
                >
                  <span className="material-symbols-outlined text-[20px]">mic</span>
                </button>
              </div>
            </div>
          </div>

          {/* Ruban synthétique des critères détectés */}
          <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-space-md">
            <div className="flex items-center gap-space-sm flex-wrap font-body-sm text-body-sm text-on-surface-variant">
              <span className="font-label-md text-label-md text-primary flex items-center gap-1 font-bold">
                <span className="material-symbols-outlined text-[16px] text-secondary">tune</span> Critères actifs :
              </span>
              <span className="bg-surface-container-high text-on-surface px-space-sm py-1 rounded-lg">
                Occasions : Mariage civil Riviera &amp; Vendredi chic
              </span>
              <span className="bg-surface-container-high text-on-surface px-space-sm py-1 rounded-lg">
                Matières : Lin pur &amp; Coton peigné
              </span>
              <span className="bg-surface-container-high text-on-surface px-space-sm py-1 rounded-lg">
                Budget : 20 000 — 40 000 FCFA
              </span>
              <span className="bg-surface-container-high text-on-surface px-space-sm py-1 rounded-lg">
                Taille : L (42)
              </span>
              <span className="bg-primary-container text-on-primary font-label-sm text-label-sm px-space-sm py-1 rounded-lg font-bold">
                Communes : Cocody • Marcory • Treichville
              </span>
            </div>
            <a
              href="#algoWidget"
              className="font-label-sm text-label-sm text-secondary hover:underline flex items-center gap-1 shrink-0 font-bold"
            >
              Modifier les paramètres <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
            </a>
          </div>

          {/* Filtres d'intention rapides */}
          <div className="flex items-center gap-space-xs overflow-x-auto py-space-sm no-scrollbar mt-space-sm">
            {[
              { id: 'all', label: 'Tous vos univers de recherche (7 looks)' },
              { id: 'mariage', label: 'Mariage & Célébration (3 looks)' },
              { id: 'bureau', label: 'Vendredi Chic & Plateau (2 looks)' },
              { id: 'soiree', label: 'Afterwork & Lagunaire (2 looks)' },
              { id: 'weekend', label: 'Week-end & Détente Assinie (2 looks)' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilterCategory(pill.id)}
                className={
                  filterCategory === pill.id
                    ? 'px-space-md py-2 rounded-lg font-label-md text-label-md bg-primary text-on-primary shrink-0 transition-colors shadow-sm'
                    : 'px-space-md py-2 rounded-lg font-label-md text-label-md bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-high shrink-0 transition-colors shadow-sm'
                }
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION LOOKS MAJEURS RECOMMANDÉS (3 COLONNES COMPARATIVES) */}
      <section className="w-full py-space-xl">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-lg gap-space-sm">
            <div>
              <span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-bold">
                Sélection exclusive du Styliste
              </span>
              <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
                3 Ensembles Complets Clés en Main
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Conçus pour matcher vos proportions, vos couleurs favorites et la température abidjanaise actuelle.
              </p>
            </div>
            <div className="flex items-center gap-space-xs font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-space-sm py-1.5 rounded-lg shrink-0">
              <span className="material-symbols-outlined text-[16px] text-tertiary-container">verified</span>
              Artisans vérifiés SAPÉA Abidjan
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
            {visibleLooks.map((look) => (
              <article
                key={look.id}
                className="group bg-surface-container-lowest rounded-xl shadow-md overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:-translate-y-1 relative animate-sapea-fade-up"
              >
                <div className="p-space-md flex flex-col gap-space-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label-sm text-label-sm bg-primary-container text-on-primary-container font-bold px-space-sm py-1 rounded-full flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">auto_awesome</span> {look.affinity}
                    </span>
                    <span
                      className={`font-label-sm text-label-sm px-space-sm py-1 rounded-full ${
                        look.id === 'ml-3'
                          ? 'text-on-secondary-container bg-secondary-container/20 font-bold'
                          : 'text-on-surface-variant bg-surface-container-high'
                      }`}
                    >
                      {look.contextBadge}
                    </span>
                  </div>

                  <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden bg-surface-container">
                    <img
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      alt={look.title}
                      src={look.image}
                    />
                    <div
                      className={`absolute bottom-3 left-3 px-space-sm py-1 rounded font-label-sm text-label-sm flex items-center gap-1 shadow ${
                        look.id === 'ml-1'
                          ? 'bg-primary/90 backdrop-blur text-on-primary'
                          : 'bg-surface-container-lowest/90 backdrop-blur text-on-surface'
                      }`}
                    >
                      <span
                        className={`material-symbols-outlined text-[14px] ${
                          look.id === 'ml-1'
                            ? 'text-secondary-container'
                            : look.id === 'ml-3'
                            ? 'text-secondary'
                            : 'text-primary'
                        }`}
                      >
                        {look.weatherIcon}
                      </span>{' '}
                      {look.weatherBadge}
                    </div>
                    <button
                      type="button"
                      onClick={() => showToast('Look sauvegardé !', `« ${look.title} » ajouté aux favoris.`)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-container-lowest/80 backdrop-blur flex items-center justify-center text-on-surface hover:text-error transition-colors"
                      title="Sauvegarder"
                    >
                      <span className="material-symbols-outlined text-[18px]">favorite</span>
                    </button>
                  </div>

                  <div className="pt-space-xs">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      {look.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      {look.subtitle}
                    </p>
                  </div>

                  <div className="bg-surface-container-low rounded-lg p-space-sm flex flex-col gap-space-xs">
                    {look.pieces.map((p) => (
                      <div key={p.label} className="flex items-center justify-between font-body-sm text-body-sm">
                        <div className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                          <span className="text-on-surface">{p.label}</span>
                        </div>
                        <span className="font-semibold text-on-surface">
                          {p.price.toLocaleString('fr-FR')} F
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-surface-bright p-space-sm rounded-lg flex items-start gap-space-xs">
                    <span className="material-symbols-outlined text-tertiary-container text-[18px] shrink-0 mt-0.5">
                      tips_and_updates
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant italic">{look.aiNote}</p>
                  </div>
                </div>

                <div className="p-space-md pt-0">
                  <div className="flex items-baseline justify-between py-space-xs mb-space-sm flex-wrap gap-2">
                    <div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant block">
                        Total look complet
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-headline-md text-headline-md text-primary font-bold">
                          {look.totalXOF.toLocaleString('fr-FR')} FCFA
                        </span>
                        {look.oldTotalXOF && (
                          <span className="font-body-sm text-body-sm text-outline line-through">
                            {look.oldTotalXOF.toLocaleString('fr-FR')} F
                          </span>
                        )}
                      </div>
                    </div>
                    <span
                      className={`font-label-sm text-label-sm px-space-xs py-0.5 rounded font-bold ${
                        look.tagOrange
                          ? 'bg-secondary-container text-on-secondary-container'
                          : look.id === 'ml-2'
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      {look.tagBadge}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-space-xs">
                    <Link
                      to="/styliste-ia/recommandations"
                      className="py-2.5 px-space-sm rounded-lg font-label-md text-label-md bg-surface-container-high text-on-surface hover:bg-surface-container-highest transition-colors flex items-center justify-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span> Personnaliser
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleAddPack(look)}
                      className="py-2.5 px-space-sm rounded-lg font-label-md text-label-md bg-primary text-on-primary hover:bg-primary-container transition-colors flex items-center justify-center gap-1 shadow-sm font-bold"
                    >
                      <span className="material-symbols-outlined text-[16px]">shopping_bag</span> Acheter le pack
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION INTERACTIVE : AJUSTER L'ALGORITHME ATELYA */}
      <section className="w-full bg-surface-container py-space-lg" id="algoWidget">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-lg">
              <div className="max-w-md">
                <div className="flex items-center gap-space-xs text-primary font-bold font-headline-sm text-headline-sm">
                  <span className="material-symbols-outlined text-secondary">tune</span>
                  Ajuster les recommandations ATELYA
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                  Affinez votre budget plafond et orientez la sensibilité stylistique pour régénérer instantanément les propositions.
                </p>
              </div>

              <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-space-md">
                <div className="flex flex-col gap-1 bg-surface-container-low p-space-sm rounded-lg">
                  <div className="flex justify-between items-center font-label-md text-label-md">
                    <span className="text-on-surface-variant">Budget Max :</span>
                    <span className="text-primary font-bold">
                      {budgetValue.toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                  <input
                    className="w-full accent-primary cursor-pointer"
                    max={60000}
                    min={15000}
                    step={2500}
                    type="range"
                    value={budgetValue}
                    onChange={(e) => setBudgetValue(Number(e.target.value))}
                  />
                  <div className="flex justify-between font-label-sm text-label-sm text-outline">
                    <span>15 000 F</span>
                    <span>35 000 F</span>
                    <span>60 000 F</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 bg-surface-container-low p-space-sm rounded-lg">
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    Dominante stylistique :
                  </span>
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    {['Afro-Chic', 'Minimaliste', 'Casual Lin'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setStyleChoice(st)}
                        className={
                          styleChoice === st
                            ? 'py-1.5 px-1 rounded font-label-sm text-label-sm bg-primary text-on-primary text-center transition-colors'
                            : 'py-1.5 px-1 rounded font-label-sm text-label-sm bg-surface-container text-on-surface hover:bg-surface-container-high text-center transition-colors'
                        }
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={refreshing}
                onClick={handleRefresh}
                className="w-full lg:w-auto px-space-lg py-3 rounded-lg bg-secondary text-on-secondary font-label-md text-label-md hover:bg-secondary/90 transition-all flex items-center justify-center gap-2 shadow shrink-0 font-bold"
              >
                <span className={`material-symbols-outlined text-[18px] ${refreshing ? 'animate-spin' : ''}`}>
                  {refreshing ? 'progress_activity' : 'refresh'}
                </span>
                {refreshing ? 'Calcul des coupes...' : 'Rafraîchir les suggestions'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PIÈCES FORTES ISSUES DE VOS RECHERCHES */}
      <section className="w-full py-space-xl">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-lg gap-space-sm">
            <div>
              <span className="font-label-md text-label-md uppercase tracking-wider text-secondary font-bold">
                Derniers clics &amp; Découvertes
              </span>
              <h2 className="font-headline-lg text-headline-lg text-primary mt-1">
                Pièces Fortes Issues de vos Recherches
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Vous avez regardé ces articles récents. Laissez ATELYA concevoir un look autour de l&apos;une d&apos;elles.
              </p>
            </div>
            <Link
              to="/catalogue"
              className="font-label-md text-label-md text-primary hover:underline flex items-center gap-1 font-bold"
            >
              Explorer tout le catalogue <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
            {HIGHLIGHT_PIECES.map((piece) => (
              <div
                key={piece.id}
                className="bg-surface-container-lowest rounded-xl p-space-sm shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow group"
              >
                <div>
                  <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container mb-space-sm">
                    <img
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      alt={piece.title}
                      src={piece.image}
                    />
                    <span
                      className={`absolute top-2 left-2 backdrop-blur font-label-sm text-label-sm font-bold px-2 py-0.5 rounded ${piece.badgeClass}`}
                    >
                      {piece.badge}
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant">{piece.shop}</span>
                  <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold mt-0.5">
                    {piece.title}
                  </h4>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      {piece.price.toLocaleString('fr-FR')} FCFA
                    </span>
                    <span className="font-label-sm text-label-sm text-outline">{piece.size}</span>
                  </div>
                </div>
                <Link
                  to="/styliste-ia/recommandations"
                  className="mt-space-sm w-full py-2 px-space-sm rounded-lg bg-surface-container text-primary font-label-sm text-label-sm hover:bg-primary hover:text-on-primary transition-colors flex items-center justify-center gap-1 font-bold"
                >
                  <span className="material-symbols-outlined text-[14px]">auto_awesome</span> Composer un look avec cette pièce
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RÉASSURANCE, ARTISANS LOCAUX & TÉMOIGNAGES ABIDJAN */}
      <section className="w-full bg-surface-container-low py-space-xl">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md mb-space-xl">
            {[
              {
                icon: 'storefront',
                title: 'Artisans Certifiés',
                desc: 'Confection locale suivie à Treichville, Cocody, Marcory & Adjamé.',
                bg: 'bg-primary-fixed text-on-primary-fixed',
              },
              {
                icon: 'rocket_launch',
                title: 'Livraison 24h Abidjan',
                desc: 'Livreurs dédiés dans les 10 communes et expéditions rapides intérieur.',
                bg: 'bg-primary-fixed text-on-primary-fixed',
              },
              {
                icon: 'straighten',
                title: 'Retouches Offertes',
                desc: 'Ajustement taille ou ourlet gratuit sous 48h par le tailleur partenaire.',
                bg: 'bg-primary-fixed text-on-primary-fixed',
              },
              {
                icon: 'payments',
                title: 'Wave & Orange Money',
                desc: 'Paiement instantané à la commande ou à la livraison sans aucun frais.',
                bg: 'bg-secondary-fixed text-on-secondary-fixed',
              },
            ].map((pilier) => (
              <div
                key={pilier.title}
                className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-start gap-space-sm"
              >
                <div
                  className={`w-10 h-10 rounded-lg ${pilier.bg} flex items-center justify-center shrink-0`}
                >
                  <span className="material-symbols-outlined text-[22px]">{pilier.icon}</span>
                </div>
                <div>
                  <h5 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    {pilier.title}
                  </h5>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{pilier.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
            <div className="flex flex-col md:flex-row items-center justify-between mb-space-md gap-space-sm">
              <div>
                <span className="font-label-md text-label-md text-secondary uppercase font-bold tracking-wider">
                  Expériences Réelles
                </span>
                <h3 className="font-headline-md text-headline-md text-primary font-bold mt-0.5">
                  Ils ont composé leur tenue avec ATELYA
                </h3>
              </div>
              <div className="flex items-center gap-1 text-secondary">
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                ))}
                <span className="font-body-sm text-body-sm text-on-surface-variant ml-2 font-bold">
                  4.9 / 5 (380+ avis)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
              {[
                {
                  quote:
                    "« J'avais un mariage le samedi à l'Hôtel Ivoire. ATELYA a combiné une chemise en lin avec un pantalon sable en respectant exactement mes 30 000 FCFA. Reçu le vendredi, ajustement impeccable ! »",
                  initials: 'YB',
                  name: 'Yannick B.',
                  meta: 'Cocody Angré • Recommandation Mariage',
                },
                {
                  quote:
                    "« Le fait que l'IA connaisse les boutiques de Marcory et Treichville change tout. J'ai eu un ensemble saharienne introuvable en magasin standard à un prix direct atelier. »",
                  initials: 'MK',
                  name: 'Mamadou K.',
                  meta: 'Le Plateau • Recommandation Vendredi Chic',
                },
                {
                  quote:
                    "« Paiement Wave sécurisé en un clic et les mocassins d'Assinie sont d'une souplesse incroyable. Le service client SAPÉA m'a même appelé pour valider la longueur de manche. »",
                  initials: 'AT',
                  name: 'Aimé T.',
                  meta: 'Marcory Biétry • Recommandation Soirée',
                },
              ].map((t) => (
                <div
                  key={t.name}
                  className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between"
                >
                  <p className="font-body-sm text-body-sm text-on-surface italic">{t.quote}</p>
                  <div className="flex items-center gap-space-xs mt-space-sm pt-space-xs">
                    <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-label-sm">
                      {t.initials}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-label-sm text-label-sm font-bold text-on-surface">
                        {t.name}
                      </span>
                      <span className="font-body-sm text-body-sm text-outline text-[11px]">{t.meta}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 max-w-sm">
          <div className="bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-xl flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-tertiary-fixed text-[24px]">check_circle</span>
            <div className="flex flex-col">
              <span className="font-label-md text-label-md font-bold">{toast.title}</span>
              <span className="font-body-sm text-body-sm text-on-primary-container">{toast.message}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

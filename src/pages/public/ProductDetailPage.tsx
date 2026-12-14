import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { STITCH_PRODUCT_DETAIL_PHOTOS } from '@/data/stitchMockData';

const PRODUCT_SIZES = [
  { label: 'S', sub: '38-40' },
  { label: 'M', sub: '42' },
  { label: 'L', sub: '44 (Populaire)', popular: true },
  { label: 'XL', sub: '46-48' },
  { label: 'XXL', sub: '50+' },
];

const OCCASIONS = [
  { id: 'ceremonie', label: 'Mariage / Cérémonie Riviera' },
  { id: 'plateau', label: 'Vendredi Chic Plateau' },
  { id: 'afterwork', label: 'Afterwork Lounge Assinie' },
  { id: 'brunch', label: 'Brunch Dimanche en Famille' },
];

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('L');
  const [quantity, setQuantity] = useState(1);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeOccasion, setActiveOccasion] = useState('ceremonie');
  const [activeBudget, setActiveBudget] = useState<'10000' | '16000' | '25000'>('16000');
  const [toast, setToast] = useState<string | null>(null);

  const basePrice = 15000;
  const totalPrice = basePrice * quantity;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddMainProduct = () => {
    addItem({
      productId: id || 'chemise-lin-ivoire',
      sellerId: 'maison-wax-traditions',
      sellerName: 'Maison Wax & Traditions',
      name: 'Chemise Lin Ivoire & Broderie Dorée',
      price: basePrice,
      size: selectedSize,
      color: 'Ivoire & Or',
      image: STITCH_PRODUCT_DETAIL_PHOTOS[0].src,
      quantity,
      stockAvailable: 4,
    });
    showToast(`Chemise ajoutée au panier (${totalPrice.toLocaleString('fr-FR')} FCFA)`);
  };

  const handleWaveBuy = () => {
    handleAddMainProduct();
    navigate('/checkout');
  };

  const handleOrderLook1 = () => {
    const pieces = [
      {
        id: 'chemise-lin-ivoire',
        name: 'Chemise Lin Ivoire & Broderie Dorée',
        price: 15000,
        seller: 'Maison Wax',
        img: STITCH_PRODUCT_DETAIL_PHOTOS[0].src,
      },
      {
        id: 'chino-coton-ivoire',
        name: 'Chino Coton Ivoire',
        price: 11500,
        seller: 'Atelier Marcory',
        img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBMKpOTXWZpHSuaNSJ79WJB63a__m18Hnr7QEvEhoCplfT6McFMC5nQB66iKCyR784CvwJLzqIVAvfAmDSyOgCt5fTeOk13u2_mAVXVC5oImRZWz38KbsMHOzTeqHZGjyd3LcWBPUe5cYYIdr1JOStkVuwlk2L6cYQFZxtcSgu_5Oas1Ux_94Z87HMCcB7xtHuG3wA01fUerQwfPwGr2G5NLlnC9K7PsR6r4yEkjqU',
      },
      {
        id: 'bracelet-baoule-ebene',
        name: 'Bracelet Baoulé Ébène',
        price: 4500,
        seller: "Bijoux d'Adjamé",
        img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQiWzVWTmIY2119Bm7HxvjleAfmurd2gRBo7WpdpFQnX7yslZ_S81KJ2fBuWJkqxtADP4AQlxdcH-xOs3YeN-CQm1De5qRlGG9aQyJYR5bxrHefiwP9H_N5NgCBIFU1WlarzFgQYXXC1mHu8nuKD75BfY3yxyAoo2yBGUi5Rfd3J9OUQt0QbSX3OgIQORoTX_WJEO-2aaT-we_HM4Z9AF5nlZFVbMRxO4SKCQw2Tg',
      },
    ];
    pieces.forEach((p) =>
      addItem({
        productId: p.id,
        sellerId: 'maison-wax-traditions',
        sellerName: p.seller,
        name: p.name,
        price: p.price,
        size: selectedSize,
        color: 'Assorti',
        image: p.img,
        quantity: 1,
        stockAvailable: 5,
      })
    );
    showToast('Look Cérémonie Riviera (3 pièces • 31 000 FCFA) ajouté au panier !');
  };

  return (
    <div className="flex flex-col w-full pb-24 lg:pb-0">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-on-background text-inverse-on-surface font-label-md text-label-md shadow-xl flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-tertiary-fixed">check_circle</span>
          <span>{toast}</span>
        </div>
      )}

      {/* Fil d'Ariane & Alerte Stock Locale */}
      <section className="max-w-7xl mx-auto w-full px-margin-mobile sm:px-margin py-space-sm">
        <div className="flex flex-wrap items-center justify-between gap-space-sm font-body-sm text-body-sm text-on-surface-variant">
          <nav className="flex items-center gap-space-xs flex-wrap">
            <Link to="/" className="hover:text-primary transition-colors">
              Accueil
            </Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <Link to="/catalogue?gender=homme" className="hover:text-primary transition-colors">
              Mode Homme
            </Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <Link to="/boutiques" className="hover:text-primary transition-colors">
              Treichville - Rue 12
            </Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-on-surface font-semibold truncate max-w-[220px]">
              Chemise Lin Ivoire &amp; Broderie
            </span>
          </nav>
          <div className="flex items-center gap-space-xs bg-surface-container-low px-space-sm py-1 rounded-full text-primary font-label-md text-label-md">
            <span className="inline-block w-2 h-2 rounded-full bg-secondary-container animate-pulse" />
            <span>Pièce cousue main en atelier • Reste 4 exemplaires en taille L</span>
          </div>
        </div>
      </section>

      {/* Section Principale Fiche Produit : Galerie & Achat Immédiat */}
      <section className="max-w-7xl mx-auto w-full px-margin-mobile sm:px-margin pb-space-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* Galerie Photo Interactive & Badges Artisanaux */}
          <div className="lg:col-span-7 flex flex-col md:flex-row-reverse gap-space-md">
            {/* Photo Grande Résolution */}
            <div className="relative flex-1 rounded-2xl overflow-hidden bg-surface-container-lowest shadow-md aspect-[4/5] group">
              <img
                alt="Chemise Lin Ivoire et Broderie Dorée"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                src={STITCH_PRODUCT_DETAIL_PHOTOS[activePhotoIndex].src}
              />
              <div className="absolute top-space-md left-space-md flex flex-col gap-space-xs items-start">
                <span className="bg-primary text-on-primary font-label-sm text-label-sm px-space-sm py-1 rounded-full shadow-sm uppercase tracking-wider flex items-center gap-1">
                  <span
                    className="material-symbols-outlined text-[14px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                  Certifié SAPÉA
                </span>
                <span className="bg-secondary-container text-on-secondary-container font-label-sm text-label-sm px-space-sm py-1 rounded-full shadow-sm font-bold uppercase tracking-wider">
                  Créateur Local • Treichville
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsFavorite((v) => !v)}
                className={`absolute top-space-md right-space-md w-11 h-11 rounded-full bg-surface-container-lowest/90 backdrop-blur-md shadow-md flex items-center justify-center transition-all hover:scale-110 active:scale-95 ${
                  isFavorite ? 'text-error' : 'text-on-surface hover:text-error'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[24px]"
                  style={isFavorite ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  favorite
                </span>
              </button>

              <div className="absolute bottom-space-md left-space-md right-space-md flex items-center justify-between p-space-sm rounded-xl bg-surface-container-lowest/90 backdrop-blur-md text-on-surface shadow-sm">
                <div className="flex items-center gap-space-xs font-label-md text-label-md">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    temp_preferences_custom
                  </span>
                  <span>100% Lin Peigné Respirant d&apos;Afrique de l&apos;Ouest</span>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-space-xs py-0.5 rounded">
                  Vue {activePhotoIndex + 1} / 4
                </span>
              </div>
            </div>

            {/* Miniatures interactives */}
            <div className="flex md:flex-col gap-space-sm overflow-x-auto pb-space-xs md:pb-0 scrollbar-none min-w-[90px]">
              {STITCH_PRODUCT_DETAIL_PHOTOS.map((photo, idx) => (
                <button
                  key={photo.label}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`relative flex-shrink-0 w-20 h-24 rounded-xl overflow-hidden shadow-sm bg-surface-container transition-all ${
                    activePhotoIndex === idx
                      ? 'ring-2 ring-primary opacity-100'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {idx === 3 ? (
                    <div className="w-full h-full bg-surface-container-high flex flex-col items-center justify-center p-2 text-center text-primary">
                      <span className="material-symbols-outlined text-[24px]">view_in_ar</span>
                      <span className="font-label-sm text-label-sm mt-1 leading-tight font-bold">
                        Zoom 3D Atelier
                      </span>
                    </div>
                  ) : (
                    <img alt={photo.label} className="w-full h-full object-cover" src={photo.thumb} />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Fiche Descriptive & Panneau d'Achat Réactif */}
          <div className="lg:col-span-5 flex flex-col gap-space-md">
            {/* Vendeur certifié & Avis */}
            <div className="flex items-center justify-between">
              <Link to="/boutique/maison-wax-traditions" className="inline-flex items-center gap-space-xs group">
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary font-bold flex items-center justify-center font-headline-sm text-[13px]">
                  MW
                </div>
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md text-on-surface group-hover:text-primary transition-colors flex items-center gap-1 font-bold">
                    Maison Wax &amp; Traditions
                    <span
                      className="material-symbols-outlined text-[16px] text-primary"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      check_circle
                    </span>
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Treichville, Rue 12 • Atelier de Maître Tailleur
                  </span>
                </div>
              </Link>
              <div className="flex items-center gap-1 bg-surface-container px-space-sm py-1 rounded-full">
                <span
                  className="material-symbols-outlined text-[18px] text-secondary-container"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
                <span className="font-label-md text-label-md text-on-surface font-bold">4.8</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">(210)</span>
              </div>
            </div>

            {/* Titre & Prix XOF */}
            <div className="flex flex-col gap-space-xs">
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight leading-snug">
                Chemise Lin Ivoire &amp; Broderie Dorée
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Coupe contemporaine taillée dans les règles de l&apos;art à Abidjan. Manches longues retroussables, col officier rehaussé de fil d&apos;or.
              </p>
              <div className="flex items-baseline gap-space-md mt-space-xs flex-wrap">
                <span className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-primary font-bold tracking-tight">
                  15 000 FCFA
                </span>
                <span className="font-body-lg text-body-lg text-outline line-through">18 500 FCFA</span>
                <span className="bg-secondary text-on-secondary font-label-sm text-label-sm px-space-xs py-0.5 rounded font-bold uppercase tracking-wider">
                  -19% Lancement
                </span>
              </div>
            </div>

            {/* Guide morphologique et sélecteur de tailles ivoiriennes */}
            <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <span className="font-label-lg text-label-lg text-on-surface">Choisir la taille :</span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((v) => !v)}
                  className="font-label-md text-label-md text-primary flex items-center gap-1 hover:underline"
                >
                  <span className="material-symbols-outlined text-[18px]">straighten</span>
                  Guide morphologique Abidjan
                </button>
              </div>

              {/* Tailles */}
              <div className="grid grid-cols-5 gap-space-xs">
                {PRODUCT_SIZES.map((s) => {
                  const active = selectedSize === s.label;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setSelectedSize(s.label)}
                      className={
                        active
                          ? 'py-2.5 rounded-xl font-label-md text-label-md bg-primary text-on-primary ring-2 ring-primary shadow-sm flex flex-col items-center transition-all'
                          : 'py-2.5 rounded-xl font-label-md text-label-md bg-surface-container text-on-surface hover:bg-surface-container-high transition-all flex flex-col items-center'
                      }
                    >
                      <span>{s.label}</span>
                      <span
                        className={`font-body-sm text-[10px] ${
                          active ? 'text-primary-fixed' : 'text-on-surface-variant'
                        }`}
                      >
                        {s.sub}
                      </span>
                    </button>
                  );
                })}
              </div>

              {showSizeGuide && (
                <div className="mt-space-xs p-space-sm bg-surface-container-low rounded-xl font-body-sm text-body-sm text-on-surface-variant">
                  <p className="font-label-md text-label-md text-on-surface mb-1">
                    Nos coupes respectent les carrures d&apos;Afrique de l&apos;Ouest :
                  </p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li>Épaules amples &amp; aisance au torse pour les climats chauds et humides.</li>
                    <li>
                      Besoin d&apos;un ajustement ? Retouche offerte à l&apos;atelier de Treichville Rue 12 sur présentation de votre commande SAPÉA.
                    </li>
                  </ul>
                </div>
              )}

              {/* Quantité */}
              <div className="flex items-center justify-between pt-space-xs">
                <span className="font-body-md text-body-md text-on-surface-variant">Quantité</span>
                <div className="flex items-center bg-surface-container-low rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-8 h-8 rounded bg-surface-container-lowest text-on-surface flex items-center justify-center hover:bg-surface-container-high transition-colors font-bold"
                  >
                    -
                  </button>
                  <span className="px-4 font-headline-sm text-headline-sm text-on-surface">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(4, q + 1))}
                    className="w-8 h-8 rounded bg-surface-container-lowest text-on-surface flex items-center justify-center hover:bg-surface-container-high transition-colors font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Boutons d'Action Principaux */}
            <div className="flex flex-col gap-space-sm">
              <button
                type="button"
                onClick={handleAddMainProduct}
                className="w-full bg-primary text-on-primary font-label-lg text-label-lg py-3.5 px-space-md rounded-xl hover:bg-primary-container shadow-md transition-all flex items-center justify-center gap-space-xs active:scale-[0.99]"
              >
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                <span>Ajouter au panier ({totalPrice.toLocaleString('fr-FR')} FCFA)</span>
              </button>
              <button
                type="button"
                onClick={handleWaveBuy}
                className="w-full bg-surface-container-lowest text-primary ring-2 ring-primary/20 hover:ring-primary font-label-lg text-label-lg py-3 px-space-md rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-space-xs"
              >
                <span className="material-symbols-outlined text-[20px] text-primary">payments</span>
                <span>Acheter directement avec Wave / Orange Money</span>
              </button>
            </div>

            {/* Garanties Locales Côte d'Ivoire */}
            <div className="grid grid-cols-2 gap-space-sm bg-surface-container-lowest p-space-md rounded-2xl shadow-sm">
              <div className="flex items-start gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[22px] flex-shrink-0">
                  electric_moped
                </span>
                <div>
                  <p className="font-label-md text-label-md text-on-surface">Livraison 24h Abidjan</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Cocody, Marcory, Yopougon, Plateau, Bingerville.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[22px] flex-shrink-0">replay</span>
                <div>
                  <p className="font-label-md text-label-md text-on-surface">Échange &amp; Retouches 48h</p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Gratuit en boutique partenaire ou par coursier.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-space-xs col-span-2 pt-space-xs">
                <span className="material-symbols-outlined text-secondary text-[22px] flex-shrink-0">
                  verified_user
                </span>
                <div>
                  <p className="font-label-md text-label-md text-on-surface">
                    Paiement 100% Sécurisé sans frais supplémentaires
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Wave, Orange Money, MTN MoMo, Moov Money et Cash à la livraison certifié.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WIDGET D'ACCÈS CONTEXTUEL AU STYLISTE IA ATELYA */}
      <section className="w-full bg-gradient-to-b from-surface-container-low via-surface-container to-surface-container-low py-space-xl my-space-lg relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-tertiary-fixed-dim/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-secondary-container/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin flex flex-col gap-space-lg relative">
          {/* En-tête du Styliste IA */}
          <div className="bg-surface-container-lowest rounded-3xl p-space-lg md:p-space-xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-space-lg">
            <div className="flex items-start gap-space-md max-w-3xl">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-tertiary flex items-center justify-center text-on-primary shadow-lg flex-shrink-0">
                <span
                  className="material-symbols-outlined text-[34px] animate-pulse"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-space-xs flex-wrap">
                  <span className="bg-tertiary-container text-on-tertiary font-label-sm text-label-sm px-space-sm py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">psychology</span>
                    Styliste IA ATELYA
                  </span>
                  <span className="font-label-md text-label-md text-secondary font-bold">
                    Conseil Morphologique &amp; Culturel
                  </span>
                </div>
                <h2 className="font-headline-lg text-headline-lg text-on-surface">
                  Composer un look complet autour de cette chemise
                </h2>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Tu as le coup de cœur pour cette pièce maîtresse ? Laisse ATELYA assembler instantanément une tenue équilibrée avec les meilleures pièces des créateurs d&apos;Abidjan, selon l&apos;événement et ton budget.
                </p>
              </div>
            </div>

            {/* Statut d'ancrage de la chemise */}
            <div className="flex items-center gap-space-sm bg-surface-container-low px-space-md py-space-sm rounded-2xl flex-shrink-0">
              <div className="w-12 h-14 rounded-lg overflow-hidden bg-surface-container-lowest shadow-sm flex-shrink-0">
                <img
                  alt="Chemise ancrée"
                  className="w-full h-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBfpNEWJYGHpMCzKmZpB96BKnXX1q_vKIiwXHYr-CX5EugeJidkuiH3b-EoA97y2B9QyMEV9T7_gvCqaNeQYfqWmwUQ_znZ1IySz9uZbT3qUE0L_yJh1l2pyh695haF-4_QhqU3dMIK_H0ZCh2PB4bUgSz0U7UssMhwUCa2W4PifBvz09xpgZDz1Z0gA867Auj6_5gOrGA2I87I60QZRBZyWxMkFQYczvmUZ_g8IG0"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-primary flex items-center gap-1 font-bold">
                  <span className="material-symbols-outlined text-[14px]">lock</span>
                  Pièce maîtresse fixée
                </span>
                <span className="font-label-md text-label-md text-on-surface">Chemise Lin (15 000 F)</span>
              </div>
            </div>
          </div>

          {/* Contrôles Interactifs de Contexte */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-center">
            <div className="md:col-span-7 flex flex-col gap-space-xs">
              <span className="font-label-lg text-label-lg text-on-surface flex items-center gap-1">
                <span className="material-symbols-outlined text-primary text-[18px]">event</span>
                1. Quelle est l&apos;occasion de sortie ?
              </span>
              <div className="flex flex-wrap gap-space-xs">
                {OCCASIONS.map((occ) => (
                  <button
                    key={occ.id}
                    type="button"
                    onClick={() => setActiveOccasion(occ.id)}
                    className={
                      activeOccasion === occ.id
                        ? 'px-space-md py-2 rounded-xl font-label-md text-label-md bg-primary text-on-primary shadow-sm transition-all flex items-center gap-1.5'
                        : 'px-space-md py-2 rounded-xl font-label-md text-label-md bg-surface-container-lowest text-on-surface hover:bg-surface-container-high transition-all flex items-center gap-1.5'
                    }
                  >
                    <span>{occ.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col gap-space-xs bg-surface-container-lowest p-space-md rounded-2xl shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-label-lg text-label-lg text-on-surface flex items-center gap-1">
                  <span className="material-symbols-outlined text-secondary text-[18px]">
                    account_balance_wallet
                  </span>
                  2. Budget additionnel souhaité :
                </span>
                <span className="font-headline-sm text-headline-sm text-primary font-bold">
                  +{Number(activeBudget).toLocaleString('fr-FR')} FCFA
                </span>
              </div>
              <div className="flex items-center gap-space-xs pt-1">
                {[
                  { id: '10000' as const, label: 'Max 25k F' },
                  { id: '16000' as const, label: 'Look à ~31k F' },
                  { id: '25000' as const, label: 'Look Prestige 40k F' },
                ].map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveBudget(b.id)}
                    className={
                      activeBudget === b.id
                        ? 'flex-1 py-1.5 rounded-lg font-label-sm text-label-sm bg-primary text-on-primary font-bold transition-all shadow-sm'
                        : 'flex-1 py-1.5 rounded-lg font-label-sm text-label-sm bg-surface-container text-on-surface hover:bg-surface-container-high font-bold transition-all'
                    }
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* LOOKS PRÉ-GÉNÉRÉS PAR ATELYA */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-lg">
            {/* Look 1 */}
            <div className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-md flex flex-col justify-between gap-space-md hover:shadow-xl transition-all">
              <div className="flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[20px]">recommend</span>
                    <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Look : Cérémonie Riviera Cocody
                    </span>
                  </div>
                  <span className="bg-primary-container text-on-primary font-label-sm text-label-sm px-space-sm py-1 rounded-full font-bold">
                    Score Harmonie 98%
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                  « L&apos;accord parfait entre le lin ivoire brodé et un chino beige épuré, sublimé par un bracelet baoulé d&apos;artisan. Idéal pour une dot ou une réception de jour. »
                </p>

                <div className="grid grid-cols-3 gap-space-sm pt-space-xs">
                  <div className="flex flex-col bg-surface-container-low rounded-xl p-space-xs relative">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-lowest mb-1">
                      <img
                        alt="Chemise Lin"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAqin4R-tUjRrBGNOr9gTrETxUN4FwKhIQyLv13Je511c0QH1mbfIKAGiquOGdzMhX2LB695xxz3vR_pfgduTx_xz1KfRdpcOqT46GH0VIc-XiZFx0rOK2GPSJ2dwvlC13h9EMfCXL7tB7bZ9aL9QkLxNoiioE7tMtyjdCnRxMyUWPBk14N04MJLiu1ntbdBo32pk3uINqbTW-rh04M48oZyJjT-SFMxt2v1D9I86Q"
                      />
                      <span className="absolute top-1 left-1 bg-primary text-on-primary p-0.5 rounded flex items-center justify-center">
                        <span className="material-symbols-outlined text-[14px]">lock</span>
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface font-bold truncate">
                      Chemise Lin Ivoire
                    </span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant truncate">Maison Wax</span>
                    <span className="font-label-md text-label-md text-primary font-bold mt-auto">
                      15 000 FCFA
                    </span>
                  </div>

                  <div className="flex flex-col bg-surface-container-low rounded-xl p-space-xs relative">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-lowest mb-1">
                      <img
                        alt="Pantalon Chino"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBMKpOTXWZpHSuaNSJ79WJB63a__m18Hnr7QEvEhoCplfT6McFMC5nQB66iKCyR784CvwJLzqIVAvfAmDSyOgCt5fTeOk13u2_mAVXVC5oImRZWz38KbsMHOzTeqHZGjyd3LcWBPUe5cYYIdr1JOStkVuwlk2L6cYQFZxtcSgu_5Oas1Ux_94Z87HMCcB7xtHuG3wA01fUerQwfPwGr2G5NLlnC9K7PsR6r4yEkjqU"
                      />
                      <Link
                        to="/styliste-ia/recommandations"
                        className="absolute top-1 right-1 bg-surface-container-lowest/90 hover:bg-surface-container p-1 rounded-full text-on-surface shadow-sm"
                        title="Changer de pantalon"
                      >
                        <span className="material-symbols-outlined text-[14px]">sync</span>
                      </Link>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface font-bold truncate">
                      Chino Coton Ivoire
                    </span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant truncate">Atelier Marcory</span>
                    <span className="font-label-md text-label-md text-primary font-bold mt-auto">
                      11 500 FCFA
                    </span>
                  </div>

                  <div className="flex flex-col bg-surface-container-low rounded-xl p-space-xs relative">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-lowest mb-1">
                      <img
                        alt="Bracelet Baoulé"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDQiWzVWTmIY2119Bm7HxvjleAfmurd2gRBo7WpdpFQnX7yslZ_S81KJ2fBuWJkqxtADP4AQlxdcH-xOs3YeN-CQm1De5qRlGG9aQyJYR5bxrHefiwP9H_N5NgCBIFU1WlarzFgQYXXC1mHu8nuKD75BfY3yxyAoo2yBGUi5Rfd3J9OUQt0QbSX3OgIQORoTX_WJEO-2aaT-we_HM4Z9AF5nlZFVbMRxO4SKCQw2Tg"
                      />
                      <Link
                        to="/styliste-ia/recommandations"
                        className="absolute top-1 right-1 bg-surface-container-lowest/90 hover:bg-surface-container p-1 rounded-full text-on-surface shadow-sm"
                        title="Changer d'accessoire"
                      >
                        <span className="material-symbols-outlined text-[14px]">sync</span>
                      </Link>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface font-bold truncate">
                      Bracelet Baoulé Ébène
                    </span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant truncate">Bijoux d&apos;Adjamé</span>
                    <span className="font-label-md text-label-md text-primary font-bold mt-auto">
                      4 500 FCFA
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-space-sm flex flex-col sm:flex-row items-center justify-between gap-space-sm bg-surface-container-low p-space-md rounded-2xl">
                <div className="flex flex-col">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Ensemble complet (3 pièces) :</span>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline-lg text-headline-lg text-primary font-bold">31 000 FCFA</span>
                    <span className="font-body-sm text-body-sm text-secondary font-bold">Économisez 2 500 F</span>
                  </div>
                </div>
                <div className="flex items-center gap-space-xs w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleOrderLook1}
                    className="flex-1 sm:flex-initial bg-primary text-on-primary font-label-md text-label-md px-space-md py-2.5 rounded-xl hover:bg-primary-container shadow-md transition-all flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[18px]">done_all</span>
                    Commander le Look
                  </button>
                  <Link
                    to="/styliste-ia/recommandations"
                    className="p-2.5 rounded-xl bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary transition-all shadow-sm"
                    title="Ouvrir dans le studio ATELYA"
                  >
                    <span className="material-symbols-outlined text-[20px]">tune</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Look 2 */}
            <div className="bg-surface-container-lowest rounded-3xl p-space-lg shadow-md flex flex-col justify-between gap-space-md hover:shadow-xl transition-all">
              <div className="flex flex-col gap-space-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[20px]">business_center</span>
                    <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Look : Vendredi Chic au Plateau
                    </span>
                  </div>
                  <span className="bg-primary-container text-on-primary font-label-sm text-label-sm px-space-sm py-1 rounded-full font-bold">
                    Score Harmonie 95%
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                  « Transition parfaite entre réunion d&apos;affaires et cocktail en bord de lagune. Des mocassins cuir souple façonnés pour le confort de la journée. »
                </p>

                <div className="grid grid-cols-3 gap-space-sm pt-space-xs">
                  <div className="flex flex-col bg-surface-container-low rounded-xl p-space-xs relative">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-lowest mb-1">
                      <img
                        alt="Chemise Lin"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuATxBIXs-cmmwQyO5qSn2bzzdYfOTdEB_opzHc1RgqbPdJHLvD5oKJHwlNi5J2CAieRMEbckJx8cMjWR2DjewLZMJfUjwSGliCP4Wb7NA5ua4j6WAqFqzqeVnOaIj3NuTNzFFa3vkW37XSLogx9D6qPU7eWxNZY9zzP2XLKaU6s0bNgY7_Jxcl1jwGrk4Sv0wFJNwJWCi5L-cnOj5WtFxFK9U_v__6VbxolzuYmR74"
                      />
                      <span className="absolute top-1 left-1 bg-primary text-on-primary p-0.5 rounded flex items-center justify-center">
                        <span className="material-symbols-outlined text-[14px]">lock</span>
                      </span>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface font-bold truncate">
                      Chemise Lin Ivoire
                    </span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant truncate">Maison Wax</span>
                    <span className="font-label-md text-label-md text-primary font-bold mt-auto">
                      15 000 FCFA
                    </span>
                  </div>

                  <div className="flex flex-col bg-surface-container-low rounded-xl p-space-xs relative">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-lowest mb-1">
                      <img
                        alt="Mocassins Cuir"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuDDLaDSVOgDeTWtPSyMC7nE9u6DMXM2hj-QdeZYsIztuwTRjvZvgm3zspwuZ_vr3qfEfjYPddrjQYQJZGOpV4ZGL9qzynDKi0wnYEWPQ_djnxpM4hQyEFsxObHbC3jOt1QR4sh413lxzdcZ_uBOU1Y6ELCcw5QtdK3RveJIw17MnhGYzAg31xq4IE9LdSlxLWO0OlwJ_JCm-5IRh8m6bIg3CweB9QoeUFsly1xCJS0"
                      />
                      <Link
                        to="/styliste-ia/recommandations"
                        className="absolute top-1 right-1 bg-surface-container-lowest/90 hover:bg-surface-container p-1 rounded-full text-on-surface shadow-sm"
                        title="Changer de souliers"
                      >
                        <span className="material-symbols-outlined text-[14px]">sync</span>
                      </Link>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface font-bold truncate">
                      Mocassins Cuir Assinie
                    </span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant truncate">Cuir &amp; Lagon</span>
                    <span className="font-label-md text-label-md text-primary font-bold mt-auto">
                      14 000 FCFA
                    </span>
                  </div>

                  <div className="flex flex-col bg-surface-container-low rounded-xl p-space-xs relative">
                    <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-surface-container-lowest mb-1">
                      <img
                        alt="Pochette Tissée"
                        className="w-full h-full object-cover"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuA84j2ZpzgPv9_g-NurS9DLW6X4QF01dkGEYqm84VErI78X3oFhsXvNTY3a2u9HryS7E_lclfJmV8DO5AFmatIcH579zE_QVzVR3q1O6ZiQ-IPFwOznjOqPpB-aA3xOVowc3A33PYIgE6tG3lt5TXjBhjJa1dEFX2UvGEW70ELuEfCOPiAnsMERoXvk4JtmyQlDo1edRwWHyvag9-W5iahi6QHJ_cZ8JSx2_xrC7w0"
                      />
                      <Link
                        to="/styliste-ia/recommandations"
                        className="absolute top-1 right-1 bg-surface-container-lowest/90 hover:bg-surface-container p-1 rounded-full text-on-surface shadow-sm"
                        title="Changer de pochette"
                      >
                        <span className="material-symbols-outlined text-[14px]">sync</span>
                      </Link>
                    </div>
                    <span className="font-label-sm text-label-sm text-on-surface font-bold truncate">
                      Pochette Soie &amp; Kita
                    </span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant truncate">Maison Wax</span>
                    <span className="font-label-md text-label-md text-primary font-bold mt-auto">
                      3 500 FCFA
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-space-sm flex flex-col sm:flex-row items-center justify-between gap-space-sm bg-surface-container-low p-space-md rounded-2xl">
                <div className="flex flex-col">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Ensemble complet (3 pièces) :</span>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-headline-lg text-headline-lg text-primary font-bold">32 500 FCFA</span>
                    <span className="font-body-sm text-body-sm text-secondary font-bold">Livraison offerte</span>
                  </div>
                </div>
                <div className="flex items-center gap-space-xs w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleOrderLook1}
                    className="flex-1 sm:flex-initial bg-primary text-on-primary font-label-md text-label-md px-space-md py-2.5 rounded-xl hover:bg-primary-container shadow-md transition-all flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[18px]">done_all</span>
                    Commander le Look
                  </button>
                  <Link
                    to="/styliste-ia/recommandations"
                    className="p-2.5 rounded-xl bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary transition-all shadow-sm"
                    title="Ouvrir dans le studio ATELYA"
                  >
                    <span className="material-symbols-outlined text-[20px]">tune</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Point d'entrée direct vers le Studio Complet ATELYA */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-space-md bg-surface-container-lowest rounded-2xl shadow-sm gap-space-sm">
            <div className="flex items-center gap-space-sm">
              <div className="w-10 h-10 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold shrink-0">
                <span className="material-symbols-outlined text-[20px]">draw</span>
              </div>
              <div>
                <p className="font-label-lg text-label-lg text-on-surface">
                  Envie de personnaliser un pantalon en lin sur-mesure ou une autre couleur ?
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Ouvre ce look dans le Studio Styliste IA pour dialoguer directement avec ATELYA.
                </p>
              </div>
            </div>
            <Link
              to="/styliste-ia"
              className="inline-flex items-center gap-space-xs font-label-md text-label-md text-primary hover:text-primary-container transition-colors font-bold whitespace-nowrap"
            >
              <span>Ouvrir l&apos;Atelier Créatif ATELYA</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* DÉTAILS DE L'ARTISANAT, ATELIER DE TREICHVILLE & CARACTÉRISTIQUES */}
      <section className="max-w-7xl mx-auto w-full px-margin-mobile sm:px-margin py-space-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* Fiche Technique & Avis */}
          <div className="lg:col-span-8 flex flex-col gap-space-lg">
            <div className="bg-surface-container-lowest p-space-lg rounded-3xl shadow-sm flex flex-col gap-space-md">
              <h3 className="font-headline-md text-headline-md text-on-surface flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-primary text-[24px]">architecture</span>
                L&apos;Artisanat de la Maison Wax &amp; Traditions
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                Chaque chemise est individuellement assemblée par les artisans de la{' '}
                <strong>Rue 12 à Treichville</strong>, épicentre historique de l&apos;élégance ivoirienne. Le lin peigné utilisé est sélectionné pour sa fraîcheur sous le climat abidjanais, garantissant un tombé souple et naturel tout au long de la journée sans froissement excessif.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-space-md pt-space-xs">
                <div className="flex items-start gap-space-sm p-space-sm bg-surface-container-low rounded-xl">
                  <span className="material-symbols-outlined text-primary text-[22px]">texture</span>
                  <div>
                    <span className="font-label-md text-label-md text-on-surface block">Matière Principale</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      100% Lin Peigné Haute Densité (220g/m²).
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-space-sm p-space-sm bg-surface-container-low rounded-xl">
                  <span className="material-symbols-outlined text-primary text-[22px]">styler</span>
                  <div>
                    <span className="font-label-md text-label-md text-on-surface block">Broderie Manuelle</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Fil de lurex doré inaltérable au lavage régulier.
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-space-sm p-space-sm bg-surface-container-low rounded-xl">
                  <span className="material-symbols-outlined text-primary text-[22px]">dry_cleaning</span>
                  <div>
                    <span className="font-label-md text-label-md text-on-surface block">Conseils d&apos;Entretien</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Lavage délicat à 30°C ou à la main. Repassage doux sur l&apos;envers.
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-space-sm p-space-sm bg-surface-container-low rounded-xl">
                  <span className="material-symbols-outlined text-primary text-[22px]">handyman</span>
                  <div>
                    <span className="font-label-md text-label-md text-on-surface block">Finitions Coutures</span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Coutures anglaises rabattues, boutons en nacre végétale.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Avis Clients Vérifiés */}
            <div className="bg-surface-container-lowest p-space-lg rounded-3xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center justify-between flex-wrap gap-space-sm">
                <div>
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    Avis de clients vérifiés à Abidjan
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    97% des acheteurs recommandent cette chemise pour des célébrations familiales
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => showToast('Merci ! Votre avis vérifié pourra être déposé après livraison.')}
                  className="bg-surface-container-low hover:bg-surface-container text-primary font-label-md text-label-md px-space-md py-2 rounded-xl transition-colors"
                >
                  Laisser un avis vérifié
                </button>
              </div>

              <div className="flex flex-col gap-space-xs p-space-md bg-surface-container-low rounded-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <div className="w-9 h-9 rounded-full bg-primary text-on-primary font-bold flex items-center justify-center font-label-md text-label-md">
                      YA
                    </div>
                    <div>
                      <span className="font-label-md text-label-md text-on-surface block font-bold">
                        Yves Alain K.
                      </span>
                      <span className="font-body-sm text-[11px] text-on-surface-variant">
                        Acheté à Cocody Angré • Il y a 5 jours
                      </span>
                    </div>
                  </div>
                  <div className="flex text-secondary-container">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className="material-symbols-outlined text-[16px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                </div>
                <p className="font-body-md text-body-md text-on-surface">
                  « Portée pour le baptême de mon neveu à la Riviera Bonoumin. Le lin respire parfaitement même en plein après-midi. La broderie dorée ressort magnifiquement sur les photos. Livraison en 20h chrono via Wave. Je recommande chaudement ! »
                </p>
              </div>

              <div className="flex flex-col gap-space-xs p-space-md bg-surface-container-low rounded-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container font-bold flex items-center justify-center font-label-md text-label-md">
                      MO
                    </div>
                    <div>
                      <span className="font-label-md text-label-md text-on-surface block font-bold">
                        Marc-Olivier D.
                      </span>
                      <span className="font-body-sm text-[11px] text-on-surface-variant">
                        Acheté à Marcory Zone 4 • Il y a 2 semaines
                      </span>
                    </div>
                  </div>
                  <div className="flex text-secondary-container">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className="material-symbols-outlined text-[16px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        star
                      </span>
                    ))}
                  </div>
                </div>
                <p className="font-body-md text-body-md text-on-surface">
                  « J&apos;ai suivi le conseil d&apos;ATELYA avec le chino beige. Tout le monde au bureau m&apos;a demandé où j&apos;avais trouvé cette pépite. La finition à Treichville est d&apos;un niveau tailleur haut de gamme. »
                </p>
              </div>
            </div>
          </div>

          {/* Encart Boutique Vendeuse Physique & Contact WhatsApp */}
          <div className="lg:col-span-4 flex flex-col gap-space-md">
            <div className="bg-surface-container-lowest p-space-lg rounded-3xl shadow-sm flex flex-col gap-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="w-14 h-14 rounded-2xl overflow-hidden bg-primary-container text-on-primary flex items-center justify-center font-headline-md text-headline-md font-bold shadow-md">
                  MW
                </div>
                <div className="flex flex-col">
                  <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                    Maison Wax &amp; Traditions
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Membre vérifié SAPÉA depuis 2023
                  </span>
                  <span className="font-label-sm text-label-sm text-primary font-bold">
                    1 420 ventes réussies
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low p-space-sm rounded-xl">
                <div className="flex items-start gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-[18px]">store</span>
                  <span>Boutique &amp; Atelier : Rue 12 x Avenue 7, Treichville, Abidjan</span>
                </div>
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-[18px]">schedule</span>
                  <span>Ouvert du lundi au samedi : 08h30 - 19h00</span>
                </div>
              </div>

              {/* Localisation Map Preview */}
              <div
                className="w-full h-36 rounded-xl bg-cover bg-center overflow-hidden relative shadow-inner"
                style={{
                  backgroundImage:
                    "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDf7S2-9yiOnQZvL79ruRSEacd2-U3LCW45wVfn3bKYySSIrM618oNJcRYxH7BL1s6Vb2OTfi5NCDTGFUYXewcUVZX2vn3Wx4wipV0EmkCzmDKd5xHFnI7uq-yzXO9Ta1iUZWl54fQO1taCsyENFC6wM-wRYj_j3BPN7SOFjy00Sol8svs8q3yZpn1qopzeSRY-OE-X_ULylIqrtl2ruXr_OAPoYoVdCk6KR27NBBc')",
                }}
              >
                <div className="absolute inset-0 bg-primary/10" />
                <div className="absolute bottom-2 left-2 bg-surface-container-lowest/90 backdrop-blur-md px-space-xs py-1 rounded text-[11px] font-label-md text-primary font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">pin_drop</span>
                  Treichville Rue 12
                </div>
              </div>

              <div className="flex flex-col gap-space-xs">
                <a
                  className="w-full bg-primary-container text-on-primary font-label-md text-label-md py-2.5 rounded-xl hover:bg-primary transition-all text-center flex items-center justify-center gap-1.5 shadow-sm"
                  href="https://wa.me/22507000000"
                  rel="noreferrer"
                  target="_blank"
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                  Poser une question à l&apos;atelier (WhatsApp)
                </a>
                <Link
                  to="/boutique/maison-wax-traditions"
                  className="w-full bg-surface-container-low text-on-surface font-label-md text-label-md py-2.5 rounded-xl hover:bg-surface-container transition-all text-center flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">storefront</span>
                  Voir toute la collection du vendeur (48 créations)
                </Link>
              </div>
            </div>

            <div className="bg-surface-container-low p-space-md rounded-2xl flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-primary text-[28px]">eco</span>
              <div className="flex flex-col">
                <span className="font-label-md text-label-md text-on-surface font-bold">
                  Mode Circulaire &amp; Solidaire
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  88% de la valeur de votre achat revient directement aux tailleurs et brodeuses de Treichville.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CROSS-SELL INTELLIGENT : CRÉATIONS SIMILAIRES */}
      <section className="max-w-7xl mx-auto w-full px-margin-mobile sm:px-margin pt-space-md pb-space-xl">
        <div className="flex items-center justify-between mb-space-md">
          <div className="flex flex-col">
            <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
              Autres créations de Maison Wax
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Des pièces coordonnées cousues avec les mêmes finitions soignées
            </p>
          </div>
          <Link
            to="/catalogue"
            className="font-label-md text-label-md text-primary hover:underline flex items-center gap-1"
          >
            <span>Tout explorer</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-space-md">
          {[
            {
              id: 'tunique-lin-indigo',
              title: 'Tunique Lin Indigo & Fils Blancs',
              price: 18000,
              tag: 'Indigo Pur',
              tagClass: 'bg-surface-container-lowest/90 text-on-surface',
              img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyB1wTIMJ4INg_aUF3wPOedY5D6Xn9kid4daq_oIhrUHbHQ5PIbSnhEmjyavjGmBfUVU3N0IwVgLXA8qE5j9y8HtMYm_IBrYkokhGs7R5GQuZ5E1kncLgorQL85QWBTJoUKgELxNWZRfk578O-6SqOXXPEKQVBPttySpbG-FAp02CqU7GpvGArUYx4U1SOP8tA01kSEPSPycsRCOeSNQM6qxjxUOsiLtVKHuslKS0',
            },
            {
              id: 'saharienne-coton-ecru',
              title: 'Saharienne Coton Écru Contemporain',
              price: 22500,
              tag: 'Nouveau',
              tagClass: 'bg-secondary-container text-on-secondary-container uppercase',
              img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJg-M8ljXjeO-w1a5yaWL00VsJ9Pu0YAzN7YEfUKZ2KIZDg-p607rSebbZ199D4TSZBmy7R1wNlbwfI_3evIkAhxH_F-cXPFwqYcH_WWLdef6BjLiB5ENVikvoGKqnh5khI1-A_C-Vshk5HepwVa7f4rc3DPfm_1Du64aajBM4mUyHnXhk3ZuRnqTabsfpbgGTyZPsAlPkX7AF3UeiaFlYNqMZTiGWdYSM2aM5dSE',
            },
            {
              id: 'pantalon-lin-beige',
              title: 'Pantalon Souple Lin Beige Doré',
              price: 12500,
              img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSwoVxD2-m6X9tpRpEhqIpd-fsK1Eb4foHKEywiiwzGtBxtNQ3iC4z4I3qdANbl_Poo6HuIDG5nTW6d8Ro2OzYPAcT5N3z0wKllpw20JsMeyd6y6yaqbtCmu-ZwP83EvrQ1f12WP33DG691Y-0IvHiAWrVEhp7xdP0CDR8VSuwchDklRrNvWqm7-WsWe8LN9KxQBut0PMVi_fbG2jNPXdgjNX0CZnvhXTNV1qdOjI',
            },
            {
              id: 'chemise-popeline-wax',
              title: 'Chemise Popeline & Revers Wax Block',
              price: 14000,
              tag: 'Best-seller',
              tagClass: 'bg-primary text-on-primary',
              img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQtugwLuDQodl5jjfQ4-Y2cuL1SKWWQghAqFhABBvCtrTyGClKkpwTLToNl1VV8BBXl-fXK5XVcHsPKYDK2M3lfSHnXhPGxLlur7E2t1q4V3SsPUjvFdWriqmem8_pl5M-2sUb9PjLefY28cnpNN89QB8d05Jw-xZ3L1ow8M7CKc7BesidCEiNOYuHa4_OctIcCLSMCtucrXnKvBCh6sZudGyzRYd__3laBwZL120',
            },
          ].map((item) => (
            <div
              key={item.id}
              className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col group"
            >
              <Link to={`/produit/${item.id}`} className="relative w-full aspect-[4/5] bg-surface-container overflow-hidden">
                <img
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  src={item.img}
                />
                {item.tag && (
                  <span
                    className={`absolute top-2 left-2 font-label-sm text-label-sm px-space-xs py-0.5 rounded font-bold ${item.tagClass}`}
                  >
                    {item.tag}
                  </span>
                )}
              </Link>
              <div className="p-space-sm flex flex-col gap-1 flex-1">
                <Link to={`/produit/${item.id}`} className="font-label-md text-label-md text-on-surface line-clamp-1 font-bold">
                  {item.title}
                </Link>
                <span className="font-body-sm text-body-sm text-on-surface-variant">Maison Wax</span>
                <div className="flex items-baseline justify-between mt-auto pt-1">
                  <span className="font-headline-sm text-headline-sm text-primary font-bold">
                    {item.price.toLocaleString('fr-FR')} FCFA
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      addItem({
                        productId: item.id,
                        sellerId: 'maison-wax-traditions',
                        sellerName: 'Maison Wax & Traditions',
                        name: item.title,
                        price: item.price,
                        size: 'L',
                        color: 'Standard',
                        image: item.img,
                        quantity: 1,
                        stockAvailable: 6,
                      });
                      showToast(`« ${item.title} » ajouté au panier !`);
                    }}
                    className="w-8 h-8 rounded-full bg-surface-container hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors"
                    title="Ajout rapide"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sticky Mobile Action Bar (04_product_detail_mobile.html) */}
      <aside className="lg:hidden fixed bottom-14 left-0 right-0 z-40 bg-surface/95 backdrop-blur-xl shadow-[0_-4px_20px_rgba(11,93,59,0.10)] px-margin-mobile py-2.5 flex items-center justify-between gap-3 border-t border-outline-variant/20">
        <div className="flex flex-col min-w-0">
          <span className="font-body-sm text-[11px] text-on-surface-variant leading-none">Total article</span>
          <span className="font-headline-md text-headline-md text-primary font-bold tracking-tight">
            {totalPrice.toLocaleString('fr-FR')} <span className="text-[12px] font-semibold">FCFA</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleWaveBuy}
            className="h-11 px-3.5 rounded-lg bg-[#1DC3EC] text-white flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[19px]">account_balance_wallet</span>
            <span className="font-label-md text-label-md font-bold tracking-tight">Wave</span>
          </button>
          <button
            type="button"
            onClick={handleAddMainProduct}
            className="h-11 px-4 rounded-lg bg-primary-container text-on-primary flex items-center gap-2 shadow-sm active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
            <span className="font-label-lg text-label-lg">Ajouter</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { StylistSubNav } from '@/components/stylist/StylistSubNav';
import {
  PieceReplacementDrawer,
  type ReplacementPiecePayload,
} from '@/components/stylist/PieceReplacementDrawer';

interface RecoPiece {
  id: string;
  tag: string;
  stockLabel: string;
  title: string;
  shop: string;
  sizeLabel: string;
  fitLabel: string;
  priceXOF: number;
  image: string;
  locked: boolean;
}

const INITIAL_RECO_PIECES: RecoPiece[] = [
  {
    id: 'piece-chemise',
    tag: 'Pièce 1 • Haut',
    stockLabel: '• Stock vérifié (4 dispo)',
    title: 'Chemise Lin Peigné Ivoire & Broderie Dorée',
    shop: 'Maison Wax & Traditions • Rue 12, Treichville',
    sizeLabel: 'Taille : L',
    fitLabel: 'Coupe : Ajustée',
    priceXOF: 15000,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCV1LIydXQPVGXs8tXq9S5tP5_ZU3vdHxh0JSKtLQq6j-pGcwPyO9NnFxJL-962Y59wpIGLdI5lK5EFCd1q8MNZDMErvjhypV1ZAsfONau66Y_brABoE1t2xA7bpBhd-qR-A1IClHj1HduevOSqTiBuGGclKKRQiFs_-vTbr8Rdnc-_-0R7vbd6j3D3Jh43eRK0jn3tpaGfWuKI01Jbbn9PPqU_RPoIOXcbWgbMeYk',
    locked: true,
  },
  {
    id: 'piece-chino',
    tag: 'Pièce 2 • Bas',
    stockLabel: '• En stock',
    title: 'Chino Coton Égyptien Sable Marcory',
    shop: 'Atelier Marcory Zone 4 • Coupe semi-slim',
    sizeLabel: 'Taille : 34 (L)',
    fitLabel: 'Ourlet gratuit inclus',
    priceXOF: 11500,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC0n5xNiJuQbYC2vj37gcHNRaUHtXKc3SP-HTmUdkVC5QaLx2cuUeVK4ZPCwACXcwX6OD8jmWCCjpu9hlmlx9ZqmmqXUd56GNsdO5SaQelF6Hj6m7Z5kCYSTPHiMT4TypJ0VzoMf8GSp6rkUikZtuXCNbBIUNvDcOd6trdHIDg0AkHNIhfcYAFNpw6lgabYDnH9Ydb4dq-TlKL1ipTIGAYZU8Upx4Ahr_lrckC6rJE',
    locked: false,
  },
  {
    id: 'piece-bracelet',
    tag: 'Pièce 3 • Accessoire',
    stockLabel: '• Fait main',
    title: 'Bracelet Perles Ébène & Laiton Baoulé',
    shop: 'Orfèvre Adjamé Marché • Pièce authentique',
    sizeLabel: 'Cordon ajustable',
    fitLabel: 'Finition or mat',
    priceXOF: 4500,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDan9_wZjC7L_PTfC9-g9F0XsYpGeOEwz93TB7n5fXHARivyVLUh5wC2NpUon_GQXRYQHehd-PygzzRaTEIAwQ9WdwEt4QODP_GGmQmfwWNGG0yszOqZJoklpNLeW0ZLCZ47g5HKj73onDl2fN6B4DtAKQQ7JM4MWRQHDGxKW4jOFo1ih-hr2H0ylOfpvgobePbbOxTqkAFo1LfHB9Fboc1R8UWQ2Tr24FKpPdPAo0',
    locked: false,
  },
];

export const StylistRecommendationsPage: React.FC = () => {
  const { addItem } = useCart();
  const [activeTier, setActiveTier] = useState<'essentiel' | 'equilibre' | 'signature'>('equilibre');
  const [pieces, setPieces] = useState<RecoPiece[]>(INITIAL_RECO_PIECES);
  const [includeMocassins, setIncludeMocassins] = useState(false);
  const [commune, setCommune] = useState('Cocody (Angré, Riviera 2/3/4, Deux-Plateaux) — Livré en 24h');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dragDropMode, setDragDropMode] = useState(false);
  const [replacingPiece, setReplacingPiece] = useState<RecoPiece>(INITIAL_RECO_PIECES[1]);
  const [dropActive, setDropActive] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const piecesTotal =
    pieces.reduce((sum, p) => sum + p.priceXOF, 0) + (includeMocassins ? 14000 : 0);
  const budgetCap = 35000;
  const remaining = budgetCap - piecesTotal;
  const gaugePct = Math.min(100, Math.round((piecesTotal / budgetCap) * 1000) / 10);

  const openDrawerForPiece = (piece: RecoPiece, enableDrag = false) => {
    setReplacingPiece(piece);
    setDragDropMode(enableDrag);
    setDrawerOpen(true);
  };

  const applyReplacement = (payload: ReplacementPiecePayload) => {
    setPieces((prev) =>
      prev.map((p) =>
        p.id === replacingPiece.id
          ? {
              ...p,
              title: payload.title,
              shop: payload.shop,
              priceXOF: payload.priceXOF,
              sizeLabel: `Taille : ${payload.size}`,
              image: payload.image,
            }
          : p
      )
    );
    showToast(`Silhouette mise à jour avec « ${payload.title} » !`);
  };

  const handleDropOnMannequin = (e: React.DragEvent) => {
    e.preventDefault();
    setDropActive(false);
    try {
      const raw = e.dataTransfer.getData('application/json');
      if (!raw) return;
      const payload = JSON.parse(raw) as ReplacementPiecePayload;
      applyReplacement(payload);
    } catch {
      // Ignore invalid drop payload
    }
  };

  const handleOrderCompleteLook = () => {
    pieces.forEach((p) =>
      addItem({
        productId: p.id,
        sellerId: 'atelier-atelya',
        sellerName: p.shop,
        name: p.title,
        price: p.priceXOF,
        size: 'L',
        color: 'Assorti',
        image: p.image,
        quantity: 1,
        stockAvailable: 5,
      })
    );
    if (includeMocassins) {
      addItem({
        productId: 'mocassins-assinie',
        sellerId: 'cuir-lagon',
        sellerName: 'Cuir & Lagon • Assinie',
        name: 'Mocassins Cuir Végétal Tanné Assinie',
        price: 14000,
        size: '42',
        color: 'Cognac',
        image:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuDJ1z9HRYErMCvLq_wS02N5KFIs_S3AtQ65wpsERhdM5t18t_sZ6xKcg3PkO5tSgZVTsm2hpmFe9zDv2jON9asrdRnSMPLBGM9HolRNz8mf_QDcjcZMTXuUUkRDkcJntyBpA0_BEo41rZsTO7dD3QzsVzO8zguejfW5PeotJAJFyr0aQUsBhr_ITfG_YsigO05KKk6yCMmMtkrj5ME1ahvATc1-jIW72_62iRoELjY',
        quantity: 1,
        stockAvailable: 4,
      });
    }
    showToast(`Pack Tenue Complète (${piecesTotal.toLocaleString('fr-FR')} FCFA) ajouté au panier !`);
  };

  return (
    <div className="flex flex-col w-full pb-20 lg:pb-0">
      <StylistSubNav />

      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-xl flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-tertiary-fixed text-[20px]">check_circle</span>
          <span className="font-label-md text-label-md font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Top Hero Context Bar (08_ai_stylist_recommendations.html) */}
      <section className="w-full bg-surface-container-low px-margin-mobile sm:px-margin py-space-md border-b border-surface-container">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-space-md">
            <div className="flex items-center gap-space-sm bg-surface-container-lowest px-space-md py-space-xs rounded-full shadow-sm">
              <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-on-primary">
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-space-xs">
                  <span className="font-headline-sm text-headline-sm text-primary tracking-tight font-bold">
                    ATELYA
                  </span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
                    Conseil IA Actif
                  </span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  L&apos;art de bien s&apos;habiller à Abidjan
                </span>
              </div>
            </div>

            <div className="hidden sm:block w-px h-8 bg-outline-variant/40" />

            <div className="flex flex-wrap items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
              <span className="inline-flex items-center gap-1 bg-surface-container-high px-space-sm py-1 rounded-lg text-on-surface">
                <span className="material-symbols-outlined text-[16px] text-primary">celebration</span>
                Mariage civil Riviera
              </span>
              <span className="inline-flex items-center gap-1 bg-surface-container-high px-space-sm py-1 rounded-lg text-on-surface">
                <span className="material-symbols-outlined text-[16px] text-secondary">payments</span>
                Max 35 000 FCFA
              </span>
              <span className="inline-flex items-center gap-1 bg-surface-container-high px-space-sm py-1 rounded-lg text-on-surface">
                <span className="material-symbols-outlined text-[16px] text-primary">person</span>
                Homme • L
              </span>
            </div>
          </div>

          <div className="flex items-center gap-space-xs self-stretch sm:self-auto justify-end flex-wrap">
            <Link
              to="/styliste-ia/personnel"
              className="flex items-center gap-1 px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">edit_note</span>
              <span>Modifier critères</span>
            </Link>
            <button
              type="button"
              onClick={() => openDrawerForPiece(pieces[1], true)}
              className="flex items-center gap-1 px-space-md py-1.5 rounded-lg bg-secondary-container text-on-secondary-container font-label-md text-label-md font-bold hover:opacity-90 transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">drag_pan</span>
              <span>Essai Drag &amp; Drop</span>
            </button>
            <button
              type="button"
              onClick={() => showToast('Lien de ce look copié pour partage WhatsApp !')}
              className="flex items-center gap-1 px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-label-md text-label-md hover:bg-surface-container transition-colors shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">share</span>
              <span>Partager</span>
            </button>
          </div>
        </div>
      </section>

      {/* Segmented Control Bar: Look Tiers Switcher */}
      <section className="w-full bg-surface px-margin-mobile sm:px-margin pt-space-lg pb-space-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-space-md">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                Sélection Personnalisée
              </span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-secondary" />
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Prêt à commander en 1 clic
              </span>
            </div>
            <h1 className="font-headline-lg text-headline-lg text-on-surface mt-0.5">
              3 Propositions pour Votre Cérémonie
            </h1>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-surface-container-low shadow-inner max-w-full overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTier('essentiel')}
              className={
                activeTier === 'essentiel'
                  ? 'px-space-md py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md shadow-sm whitespace-nowrap flex items-center gap-1.5 font-bold'
                  : 'px-space-md py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:text-on-surface transition-all whitespace-nowrap flex items-center gap-1.5'
              }
            >
              <span>1. Essentiel</span>
              <span className="font-body-sm text-body-sm opacity-80">24 500 F</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTier('equilibre')}
              className={
                activeTier === 'equilibre'
                  ? 'px-space-md py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md shadow-sm whitespace-nowrap flex items-center gap-1.5 font-bold'
                  : 'px-space-md py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:text-on-surface transition-all whitespace-nowrap flex items-center gap-1.5'
              }
            >
              <span
                className="material-symbols-outlined text-[16px] text-secondary-container"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                star
              </span>
              <span>2. Équilibré (Recommandé)</span>
              <span className="px-1.5 py-0.5 rounded-full bg-surface-container-lowest/20 text-[11px]">
                31 000 F
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTier('signature')}
              className={
                activeTier === 'signature'
                  ? 'px-space-md py-2 rounded-lg bg-primary text-on-primary font-label-md text-label-md shadow-sm whitespace-nowrap flex items-center gap-1.5 font-bold'
                  : 'px-space-md py-2 rounded-lg text-on-surface-variant font-label-md text-label-md hover:text-on-surface transition-all whitespace-nowrap flex items-center gap-1.5'
              }
            >
              <span>3. Signature</span>
              <span className="font-body-sm text-body-sm opacity-80">34 800 F</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Showcase: 2 Columns */}
      <section className="w-full px-margin-mobile sm:px-margin py-space-md">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* Left Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-space-lg">
            {/* Mannequin / Visual Look Card with Interactive Hotspots + Drag & Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDropActive(true);
              }}
              onDragLeave={() => setDropActive(false)}
              onDrop={handleDropOnMannequin}
              className={`relative w-full rounded-2xl overflow-hidden bg-surface-container-lowest shadow-md group transition-all animate-sapea-fade-up ${
                dropActive ? 'ring-4 ring-secondary-container scale-[1.01]' : ''
              }`}
            >
              <div className="relative w-full aspect-[4/5] bg-surface-container-low overflow-hidden">
                <img
                  className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-700 ease-out"
                  alt="Silhouette homme ivoirien tenue mariage civil Cocody"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDs0p7g67caBfUGSoc1fldOpXV4eAEhnM212_QorkizLWoXvP9ii7Y66fYzYA9pdwwvvs0voD80S0Cc3USrraNfh0-iib36xU3nzjdN_U9G0gYnIDbdok73aqM9r3F9lwxQPSh8ookrZFUsHHhuHTwwxDAHTEJgxMMmQfVZR1zaH76fz-aErTCSV1vVZxyAoa4h9SyumHolFowcy6AhTjPdR3yho0-hHsHaAc7sZ3Y"
                />

                {dropActive && (
                  <div className="absolute inset-0 z-30 bg-primary/40 backdrop-blur-xs flex items-center justify-center">
                    <div className="bg-surface-container-lowest px-space-lg py-space-md rounded-2xl shadow-2xl flex items-center gap-space-sm text-primary font-headline-sm font-bold">
                      <span className="material-symbols-outlined text-[28px] text-secondary">drag_pan</span>
                      <span>Déposez ici pour essayer sur la silhouette !</span>
                    </div>
                  </div>
                )}

                {/* Top Left Floating Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2 z-20 animate-sapea-float-alt">
                  <span className="px-space-md py-1.5 rounded-full bg-primary text-on-primary font-label-md text-label-md flex items-center gap-1.5 shadow-md animate-sapea-ai-glow">
                    <span
                      className="material-symbols-outlined text-[16px] text-secondary-container"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      auto_awesome
                    </span>
                    Harmonie stylistique 98%
                  </span>
                  <span className="px-space-md py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md text-on-surface font-label-sm text-label-sm shadow-sm">
                    Sélection Cocody Riviera • Treichville
                  </span>
                </div>

                {/* Top Right Interactive Toggle */}
                <button
                  type="button"
                  onClick={() => openDrawerForPiece(pieces[1], true)}
                  className="absolute top-4 right-4 z-20 flex items-center gap-1.5 bg-surface-container-lowest/90 backdrop-blur-md px-space-sm py-1 rounded-full shadow-sm text-on-surface font-label-sm text-label-sm hover:bg-surface-container-lowest"
                >
                  <span className="material-symbols-outlined text-[16px] text-primary">view_in_ar</span>
                  <span>Vue interactive</span>
                </button>

                {/* Hotspot 1: Chemise */}
                <div className="absolute top-[32%] left-[48%] -translate-x-1/2 -translate-y-1/2 z-20 group/spot">
                  <button
                    type="button"
                    onClick={() => openDrawerForPiece(pieces[0], false)}
                    aria-label="Voir détail Chemise Lin Ivoire"
                    className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary shadow-lg ring-4 ring-primary/25 animate-pulse transition-transform hover:scale-110"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                  </button>
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/spot:flex flex-col w-56 p-space-sm rounded-xl bg-surface-container-lowest text-on-surface shadow-xl z-30 pointer-events-none">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-secondary uppercase font-bold">
                        Pièce Haute
                      </span>
                      <span className="font-headline-sm text-headline-sm text-primary font-bold">
                        {pieces[0].priceXOF.toLocaleString('fr-FR')} F
                      </span>
                    </div>
                    <p className="font-headline-sm text-headline-sm font-semibold truncate mt-0.5">
                      {pieces[0].title}
                    </p>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Maison Wax &amp; Traditions
                    </span>
                  </div>
                </div>

                {/* Hotspot 2: Chino */}
                <div className="absolute top-[68%] left-[52%] -translate-x-1/2 -translate-y-1/2 z-20 group/spot">
                  <button
                    type="button"
                    onClick={() => openDrawerForPiece(pieces[1], true)}
                    aria-label="Voir détail Chino Marcory"
                    className="relative flex items-center justify-center w-8 h-8 rounded-full bg-primary text-on-primary shadow-lg ring-4 ring-primary/25 transition-transform hover:scale-110"
                  >
                    <span className="material-symbols-outlined text-[18px]">add</span>
                  </button>
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/spot:flex flex-col w-56 p-space-sm rounded-xl bg-surface-container-lowest text-on-surface shadow-xl z-30 pointer-events-none">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-secondary uppercase font-bold">
                        Bas Ajusté
                      </span>
                      <span className="font-headline-sm text-headline-sm text-primary font-bold">
                        {pieces[1].priceXOF.toLocaleString('fr-FR')} F
                      </span>
                    </div>
                    <p className="font-headline-sm text-headline-sm font-semibold truncate mt-0.5">
                      {pieces[1].title}
                    </p>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      Zone 4 • Coton peigné
                    </span>
                  </div>
                </div>

                {/* Hotspot 3: Bracelet */}
                <div className="absolute top-[58%] left-[28%] -translate-x-1/2 -translate-y-1/2 z-20 group/spot">
                  <button
                    type="button"
                    onClick={() => openDrawerForPiece(pieces[2], false)}
                    aria-label="Voir détail Bracelet Baoulé"
                    className="relative flex items-center justify-center w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container shadow-lg ring-4 ring-secondary-container/30 transition-transform hover:scale-110"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                  </button>
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover/spot:flex flex-col w-52 p-space-sm rounded-xl bg-surface-container-lowest text-on-surface shadow-xl z-30 pointer-events-none">
                    <div className="flex items-center justify-between">
                      <span className="font-label-sm text-label-sm text-secondary font-bold">Artisanat</span>
                      <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                        {pieces[2].priceXOF.toLocaleString('fr-FR')} F
                      </span>
                    </div>
                    <p className="font-headline-sm text-headline-sm font-semibold truncate mt-0.5">
                      {pieces[2].title}
                    </p>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">Marché d&apos;Adjamé</span>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/40 to-transparent pointer-events-none" />

                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between bg-surface-container-lowest/95 backdrop-blur-md px-space-md py-2.5 rounded-xl shadow-sm">
                  <div className="flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-[22px] text-primary">verified</span>
                    <div>
                      <div className="font-label-md text-label-md text-on-surface font-bold">
                        Silhouette complète : {pieces.length} pièces harmonisées
                      </div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">
                        Conforme au protocole de mariage civil sous les tropiques
                      </div>
                    </div>
                  </div>
                  <span className="font-headline-sm text-headline-sm text-primary font-bold">
                    {piecesTotal.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>
            </div>

            {/* Editorial Note from ATELYA Stylist */}
            <div className="rounded-2xl bg-surface-container-lowest p-space-lg shadow-sm border border-outline-variant/30 flex flex-col gap-space-sm relative overflow-hidden">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-space-sm">
                  <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold font-headline-sm text-headline-sm">
                    A
                  </div>
                  <div>
                    <h2 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      L&apos;analyse stylistique d&apos;ATELYA
                    </h2>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Recommandation personnalisée • Abidjan Mode
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-surface-container-low text-primary font-label-md text-label-md">
                  <span
                    className="material-symbols-outlined text-[16px] text-secondary-container"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    thumb_up
                  </span>
                  <span>Idéal climat humide &amp; 29°C</span>
                </div>
              </div>

              <p className="font-body-md text-body-md text-on-surface leading-relaxed mt-1">
                « <strong className="text-primary font-semibold">Pourquoi ce look fonctionne :</strong> L&apos;accord parfait entre le lin ivoire respirant et les broderies dorées capte subtilement la lumière des après-midis à Cocody sans surcharger la silhouette. Le pantalon chino sable tempère l&apos;ensemble avec un tombé chic et moderne. Le bracelet artisanal d&apos;Adjamé apporte une touche d&apos;identité ivoirienne forte, tout en conservant une réserve de{' '}
                <span className="text-secondary font-bold">
                  {Math.max(0, remaining).toLocaleString('fr-FR')} FCFA
                </span>{' '}
                sur votre plafond initial de 35 000 FCFA. »
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm pt-space-xs mt-space-xs border-t border-surface-container">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary">water_drop</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Tissus 100% respirants
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary">iron</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Froissage noble &amp; chic
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary">storefront</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    100% Ateliers d&apos;Abidjan
                  </span>
                </div>
              </div>
            </div>

            {/* Detailed Pieces Breakdown */}
            <div className="flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <h3 className="font-headline-md text-headline-md text-on-surface font-bold">
                  Détail des pièces &amp; Vendeurs certifiés
                </h3>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Toutes les pièces sont interchangeables
                </span>
              </div>

              {pieces.map((p) => (
                <div
                  key={p.id}
                  className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col sm:flex-row gap-space-md items-center justify-between transition-all hover:shadow-md"
                >
                  <div className="flex items-center gap-space-md w-full sm:w-auto">
                    <div className="w-20 h-24 rounded-xl overflow-hidden bg-surface-container-low flex-shrink-0">
                      <img className="w-full h-full object-cover" alt={p.title} src={p.image} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-label-sm text-label-sm text-secondary uppercase font-bold">
                          {p.tag}
                        </span>
                        <span className="text-on-surface-variant text-[11px]">{p.stockLabel}</span>
                      </div>
                      <h4 className="font-headline-sm text-headline-sm text-on-surface font-bold truncate">
                        {p.title}
                      </h4>
                      <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px] text-primary">store</span>
                        {p.shop}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="font-label-md text-label-md bg-surface-container px-2 py-0.5 rounded text-on-surface">
                          {p.sizeLabel}
                        </span>
                        <span className="font-label-md text-label-md bg-surface-container px-2 py-0.5 rounded text-on-surface">
                          {p.fitLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-space-xs pt-space-xs sm:pt-0 border-t sm:border-t-0 border-surface-container">
                    <span className="font-headline-md text-headline-md text-primary font-bold">
                      {p.priceXOF.toLocaleString('fr-FR')} FCFA
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setPieces((prev) =>
                            prev.map((item) =>
                              item.id === p.id ? { ...item, locked: !item.locked } : item
                            )
                          )
                        }
                        className={`p-2 rounded-lg transition-colors ${
                          p.locked
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container-low text-primary hover:bg-surface-container'
                        }`}
                        title="Verrouiller cette pièce dans le pack"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {p.locked ? 'lock' : 'lock_open'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openDrawerForPiece(p, false)}
                        className="p-2 rounded-lg bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors"
                        title="Remplacer par une alternative"
                      >
                        <span className="material-symbols-outlined text-[18px]">sync</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Optional Complementary Item */}
              <div className="p-space-md rounded-2xl bg-surface-container-low/70 border border-dashed border-outline-variant flex flex-col sm:flex-row gap-space-md items-center justify-between">
                <div className="flex items-center gap-space-md w-full sm:w-auto">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-surface-container flex-shrink-0">
                    <img
                      className="w-full h-full object-cover"
                      alt="Mocassins cuir végétal Assinie"
                      src="https://lh3.googleusercontent.com/aida-public/AB6AXuDJ1z9HRYErMCvLq_wS02N5KFIs_S3AtQ65wpsERhdM5t18t_sZ6xKcg3PkO5tSgZVTsm2hpmFe9zDv2jON9asrdRnSMPLBGM9HolRNz8mf_QDcjcZMTXuUUkRDkcJntyBpA0_BEo41rZsTO7dD3QzsVzO8zguejfW5PeotJAJFyr0aQUsBhr_ITfG_YsigO05KKk6yCMmMtkrj5ME1ahvATc1-jIW72_62iRoELjY"
                    />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase">
                        Optionnel suggéré
                      </span>
                      <span className="text-secondary font-label-sm text-label-sm">+ 14 000 FCFA</span>
                    </div>
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">
                      Mocassins Cuir Végétal Tanné Assinie
                    </h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      Complète parfaitement la tenue sans obligation d&apos;achat
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIncludeMocassins((v) => !v)}
                  className={`w-full sm:w-auto px-space-md py-2 rounded-lg font-label-md text-label-md transition-all flex items-center justify-center gap-1 shadow-sm ${
                    includeMocassins
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {includeMocassins ? 'check_circle' : 'add_circle'}
                  </span>
                  <span>{includeMocassins ? 'Inclus dans le pack' : 'Ajouter au pack'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Purchase Summary (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-space-lg lg:sticky lg:top-28">
            <div className="rounded-2xl bg-surface-container-lowest p-space-lg shadow-md border border-outline-variant/30 flex flex-col gap-space-md">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                  Récapitulatif Tenue Complète
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-container/20 text-on-secondary-container font-label-sm text-label-sm font-bold">
                  Économie Pack : -2 500 FCFA
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1 flex-wrap gap-2">
                <div className="flex flex-col">
                  <span className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-primary font-bold">
                    {piecesTotal.toLocaleString('fr-FR')} FCFA
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                    {(piecesTotal + 2500).toLocaleString('fr-FR')} FCFA séparés
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-label-md text-label-md text-primary bg-primary-fixed/40 px-space-sm py-1 rounded-full">
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  {pieces.length + (includeMocassins ? 1 : 0)} pièces incluses
                </span>
              </div>

              <div className="flex flex-col gap-1.5 p-space-sm bg-surface-container-low rounded-xl">
                <div className="flex items-center justify-between font-label-sm text-label-sm">
                  <span className="text-on-surface-variant">Budget alloué : 35 000 FCFA</span>
                  <span className="text-primary font-bold">
                    Reste : {remaining >= 0 ? `+${remaining.toLocaleString('fr-FR')}` : remaining.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container-high overflow-hidden flex">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${gaugePct}%` }}
                  />
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant text-[11px]">
                  Votre sélection respecte 100% de votre budget de départ fixé avec ATELYA.
                </p>
              </div>

              <div className="flex flex-col gap-space-xs">
                <label className="font-label-sm text-label-sm text-on-surface-variant uppercase font-semibold">
                  Commune de livraison Abidjan
                </label>
                <div className="relative">
                  <select
                    value={commune}
                    onChange={(e) => setCommune(e.target.value)}
                    className="w-full bg-surface-container-low px-space-md py-2.5 rounded-xl font-body-md text-body-md text-on-surface appearance-none focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option>Cocody (Angré, Riviera 2/3/4, Deux-Plateaux) — Livré en 24h</option>
                    <option>Marcory (Zone 4, Biétry, Résidentiel) — Livré en 24h</option>
                    <option>Plateau &amp; Treichville — Livré en 24h</option>
                    <option>Yopougon &amp; Abobo — Livré en 24h/48h</option>
                    <option>Grand-Bassam &amp; Bingerville — Livré en 48h</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-space-md top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">
                    expand_more
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-space-xs pt-space-xs">
                <button
                  type="button"
                  onClick={handleOrderCompleteLook}
                  className="w-full py-3.5 px-space-lg rounded-xl bg-primary text-on-primary font-label-lg text-label-lg font-bold shadow-md hover:bg-primary-container transition-all flex items-center justify-center gap-space-sm active:scale-[0.99]"
                >
                  <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                  <span>Commander la tenue complète ({piecesTotal.toLocaleString('fr-FR')} FCFA)</span>
                </button>
                <Link
                  to="/styliste-ia"
                  className="w-full py-2.5 px-space-md rounded-xl bg-surface-container-low text-primary font-label-md text-label-md font-semibold hover:bg-surface-container transition-all flex items-center justify-center gap-space-xs"
                >
                  <span className="material-symbols-outlined text-[18px]">chat_bubble_outline</span>
                  <span>Ajuster ce look avec le Styliste ATELYA</span>
                </Link>
              </div>

              <div className="p-space-sm rounded-xl bg-surface-container-low/80 flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="material-symbols-outlined text-[18px] text-primary">security</span>
                  Paiement à la commande ou livraison
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded bg-surface-container-lowest font-bold text-[11px] text-primary">
                    WAVE
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface-container-lowest font-bold text-[11px] text-secondary">
                    OM
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-space-xs text-on-surface-variant font-body-sm text-body-sm">
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary flex-shrink-0 mt-0.5">
                    local_shipping
                  </span>
                  <span>
                    <strong>Livraison unique groupée</strong> : tous vos articles arrivent dans le même colis SAPÉA sous 24h.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary flex-shrink-0 mt-0.5">
                    straighten
                  </span>
                  <span>
                    <strong>Ajustement garanti</strong> : Retouches gratuites sous 48h chez 14 tailleurs partenaires à Abidjan si la taille ne convient pas.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[18px] text-primary flex-shrink-0 mt-0.5">
                    assignment_return
                  </span>
                  <span>Retour sous 7 jours sans frais via nos points relais.</span>
                </div>
              </div>
            </div>

            <Link
              to="/styliste-ia"
              className="rounded-2xl bg-gradient-to-br from-primary-container to-primary text-on-primary p-space-md shadow-md flex items-center gap-space-md hover:opacity-95 transition-opacity"
            >
              <div className="w-12 h-12 rounded-full bg-surface-container-lowest/15 backdrop-blur-md flex items-center justify-center flex-shrink-0 text-on-primary">
                <span className="material-symbols-outlined text-[24px]">psychology</span>
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="font-label-sm text-label-sm text-secondary-container uppercase font-bold">
                  Un doute sur la coupe ?
                </span>
                <p className="font-headline-sm text-headline-sm font-semibold truncate">
                  Posez une question vocale ou texte
                </p>
                <span className="font-body-sm text-body-sm text-on-primary/80">
                  « Quelle couleur de chaussures convient le mieux ? »
                </span>
              </div>
              <span className="p-2.5 rounded-xl bg-surface-container-lowest text-primary flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Alternative Visual Looks Gallery */}
      <section className="w-full bg-surface-container-low px-margin-mobile sm:px-margin py-space-xl mt-space-lg">
        <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-xs">
            <div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                Autres pistes stylées
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface mt-0.5">
                Explorez les 2 Autres Options Conçues pour Vous
              </h2>
            </div>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              Calibrées sur vos mensurations et votre événement
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
            {/* Alternative 1 */}
            <div className="rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row group">
              <div className="w-full sm:w-2/5 aspect-[4/5] sm:aspect-auto bg-surface-container-high relative overflow-hidden">
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  alt="Saharienne coton kaki et pantalon ivoire"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAwsvFYVBhLnEeBRHdcPje3saSLFGeGjPuoYP9v-jvFePe8qcbUAyh87zUw1kfu26ouSFkjvVkXVNfSYYgFECgKDNc_JLvgx1zhdxfDNBS8-VH-LvWpEAF6-i9dXXHKHIRISWNfNm_higQAiN0lPRN0R3C5gy43FXzo8r9BMJIHvasBMaI0gUl79KAvVF1WZen2ToPBYDco5RKT9dRf1df7D0IHVqJR5RN-Q934Bsg"
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-surface-container-lowest/90 font-label-sm text-label-sm font-bold text-on-surface">
                  Option 1 • Budget Mini
                </span>
              </div>
              <div className="w-full sm:w-3/5 p-space-md flex flex-col justify-between gap-space-md">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-secondary font-bold uppercase">
                      Harmonie 92%
                    </span>
                    <span className="font-headline-md text-headline-md text-primary font-bold">
                      24 500 FCFA
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mt-1">
                    Veste Saharienne Coton &amp; Pantalon Ivoire
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    3 pièces légères. Idéal pour un mariage civil très intimiste en journée. Confectionné par l&apos;Atelier des Créateurs de Koumassi.
                  </p>
                  <div className="flex flex-wrap gap-1 mt-space-sm font-label-sm text-label-sm text-on-surface-variant">
                    <span className="bg-surface-container px-2 py-0.5 rounded">Saharienne Kaki</span>
                    <span className="bg-surface-container px-2 py-0.5 rounded">Pantalon Droit</span>
                    <span className="bg-surface-container px-2 py-0.5 rounded">Foulard Soie</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-space-xs border-t border-surface-container">
                  <span className="font-body-sm text-body-sm text-primary font-semibold">
                    Économie : +10 500 F sous budget
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTier('essentiel');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-space-md py-1.5 rounded-lg bg-surface-container-low text-primary font-label-md text-label-md font-bold hover:bg-primary hover:text-on-primary transition-all"
                  >
                    Voir ce look
                  </button>
                </div>
              </div>
            </div>

            {/* Alternative 2 */}
            <div className="rounded-2xl bg-surface-container-lowest overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col sm:flex-row group">
              <div className="w-full sm:w-2/5 aspect-[4/5] sm:aspect-auto bg-surface-container-high relative overflow-hidden">
                <img
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  alt="Ensemble Lin Brodé Indigo & Cuir Artisanal"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDidp3Sy9o8tAFHh3xIIQxcVkmg4NMOAkOctz1NGw_bFOxEVXpZqqGeoJYvUkiw6IP5CQtDWCzchCUqWyu38bbBL2CcYlLc3Wg0GQNbEB8jnsQW8R6XBEZAlmhzGEFY_b2nAnu4w6KSSztu_2IKN9Pt0LRaGaICFagVD_ZtzgzsFenu7fFoerh1E7SlEQXet-6LDmVyf_8Mt3_EYSzZ5UKVG6Po6zf9CiwxDqXvuX0"
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold">
                  Option 3 • Prestige
                </span>
              </div>
              <div className="w-full sm:w-3/5 p-space-md flex flex-col justify-between gap-space-md">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-secondary font-bold uppercase">
                      Harmonie 99%
                    </span>
                    <span className="font-headline-md text-headline-md text-primary font-bold">
                      34 800 FCFA
                    </span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold mt-1">
                    Ensemble Lin Brodé Indigo &amp; Cuir Artisanal
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    4 pièces finition haute couture d&apos;Abidjan. Coupe magistrale avec boutons en corne naturelle et pochette de soie tissée.
                  </p>
                  <div className="flex flex-wrap gap-1 mt-space-sm font-label-sm text-label-sm text-on-surface-variant">
                    <span className="bg-surface-container px-2 py-0.5 rounded">Tunique Indigo</span>
                    <span className="bg-surface-container px-2 py-0.5 rounded">Pantalon Lin Nuit</span>
                    <span className="bg-surface-container px-2 py-0.5 rounded">Pochette Soie</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-space-xs border-t border-surface-container">
                  <span className="font-body-sm text-body-sm text-secondary font-semibold">
                    Plafond optimisé (-200 F)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTier('signature');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-space-md py-1.5 rounded-lg bg-surface-container-low text-primary font-label-md text-label-md font-bold hover:bg-primary hover:text-on-primary transition-all"
                  >
                    Voir ce look
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="w-full bg-surface px-margin-mobile sm:px-margin py-space-xl">
        <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
            <div>
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                Retours d&apos;expérience
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface mt-0.5">
                L&apos;Avis des Familles et Acheteurs d&apos;Abidjan
              </h2>
            </div>
            <div className="flex items-center gap-1 text-secondary-container">
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className="material-symbols-outlined text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  star
                </span>
              ))}
              <span className="font-headline-sm text-headline-sm text-on-surface font-bold ml-1">
                4.9 / 5
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                (1 420 tenues composées)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md">
            {[
              {
                quote:
                  "« J'étais sceptique sur le conseil par IA pour un mariage civil, mais la chemise en lin de Treichville et le chino Zone 4 tombaient impeccablement. Commandé le jeudi par Wave, livré le vendredi après-midi à Cocody. Franchement chapeau SAPÉA ! »",
                name: 'Jean-Marc K.',
                meta: 'Acheté pour Mariage Civil • Cocody',
                avatar:
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuAVRH7yW1nohvSZEzsZdiYi_JhopyiBobKAVnqZ3bEWu5ftXRK9ILtCnONgRrsvSdK69XnTo6LpPLXxJoO8-2Df54hT8AideW8-3-Td7-OXggQWzEJSpjqackRbo7Ah4ZSvCU_RNEBVCxbfquyYWvOR1VRwImX--ViPFHVdLyv3dYZ9q-eCAGlP5-ccNB4PC04EpJunEwftwh3mx1hbt25e1Wn1SFCkFxDlwonLAzE',
              },
              {
                quote:
                  "« Le fait de pouvoir acheter la tenue complète en un clic tout en sachant quel artisan fabrique quoi dans quel quartier d'Abidjan, c'est ce qui manquait. La réduction de 2 500 F sur le pack est très appréciable. »",
                name: 'Awa D.',
                meta: 'Acheté pour son conjoint • Marcory',
                avatar:
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuBoSMSWgT8g-kyjKcPTabfUuuYDXvu-AxEheewVtsnPr447XwmWwMBrEGkVV5brnh8EhlE1EVb244pLIFZy_Hbmwvg1GJ51mMl2Df3Qp4q5Skb4PnAtmDdhuBPY4FYrBqTysvKGKVnoW5DIcB8YIBq8G0AD_M5ewi0SRzTAMcHcMc12dvEBpLt_dabFnE7wDIzQPTyne7ogprVqrgVA_rlypH-RvkVZIsOTV5sPxBY',
              },
              {
                quote:
                  "« Le bracelet en laiton d'Adjamé a fait sensation lors de la cérémonie. Le tailleur partenaire a fait l'ourlet du chino en 20 minutes sans que je débourse un franc de plus. Je recommande à 100%. »",
                name: 'Kouassi B.',
                meta: 'Cérémonie Riviera Golf • Yopougon',
                avatar:
                  'https://lh3.googleusercontent.com/aida-public/AB6AXuB4I2kTD3F6SHvvT2n1n9yc_EWX6SKhZfFbCeumDtpOsAR4zd-vGzk0TSs-wL-GG_5C-v2ak4PypdTKmKXRw9H-3Zolz0VFCrQKICs-8lw6sr5WtTl0ONyyRROSYdWr2R-KgXERnz0ON7SVxr3ork8gQSvFsNfzglJN6rP9nsiHSHc54f13vFPXFhEJwpeiCPIRjjf9TiPmU4W5Zrsgz_IpuK9M64TBPWCMrHZN_g4',
              },
            ].map((rev) => (
              <div
                key={rev.name}
                className="p-space-md rounded-2xl bg-surface-container-lowest shadow-sm flex flex-col justify-between gap-space-md"
              >
                <p className="font-body-md text-body-md text-on-surface italic">{rev.quote}</p>
                <div className="flex items-center gap-space-sm pt-space-xs border-t border-surface-container">
                  <div className="w-10 h-10 rounded-full bg-surface-container overflow-hidden flex-shrink-0">
                    <img className="w-full h-full object-cover" alt={rev.name} src={rev.avatar} />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                      {rev.name}
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{rev.meta}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PieceReplacementDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentPiece={{
          id: replacingPiece.id,
          title: replacingPiece.title,
          priceXOF: replacingPiece.priceXOF,
          size: replacingPiece.sizeLabel.replace('Taille : ', ''),
          image: replacingPiece.image,
        }}
        dragDropMode={dragDropMode}
        onToggleDragDropMode={setDragDropMode}
        onConfirmReplacement={applyReplacement}
      />
    </div>
  );
};

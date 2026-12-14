import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { StylistSubNav } from '@/components/stylist/StylistSubNav';
import { ReferenceModelBoard } from '@/components/stylist/ReferenceModelBoard';

export const StylistPersonalPage: React.FC = () => {
  const { addItem } = useCart();
  const [occasion, setOccasion] = useState<'mariage' | 'travail' | 'weekend' | 'decontracte'>('mariage');
  const [budgetMax, setBudgetMax] = useState(35000);
  const [stylePref, setStylePref] = useState('Afro-chic moderne');
  const [morphology, setMorphology] = useState('sablier');
  const [fit, setFit] = useState('fluide');
  const [userPrompt, setUserPrompt] = useState(
    'Je cherche une tenue avec une touche de wax moderne pour un baptême ce samedi à Abidjan...'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState<{ msg: string; icon: string } | null>(null);

  const showToast = (msg: string, icon = 'check_circle') => {
    setToast({ msg, icon });
    setTimeout(() => setToast(null), 3500);
  };

  const handleGenerateRecommendation = () => {
    if (isGenerating) return;
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      showToast('Styliste IA : Nouvelle déclinaison calculée selon vos critères !', 'auto_awesome');
    }, 650);
  };

  const outfitTotal = 31000;
  const savings = Math.max(0, budgetMax - outfitTotal);
  const budgetPct = Math.min(100, Math.round((outfitTotal / budgetMax) * 1000) / 10);

  const handleAddOutfitToCart = () => {
    const pieces = [
      {
        id: 'chemisier-wax-soie',
        name: 'Chemisier Wax & Soie',
        price: 14500,
        seller: 'Atelier Marcory',
        img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCmM3_kOYnu1g3PK8rRBlDVLgSEDYIMqUqI8XBD50qTu1EFRJjMaAdTWcc7l99X1UfalSaLbR6_GjxQ0s4OoyJNebOgbR6feS3LbY-RPo5r4ZhJu0bwr-W6TR6S3Lld7yiwl8viugg0F7TvrjjT_SS6P93T_BYiqUiPgBXvhv7NLGU3Hc0LELqOqoQDgg9D_QbmN6R5_FOSB6WHqQ_ovjW0HJptxGXJaiEhWZmdWQo',
      },
      {
        id: 'pantalon-fluide-ivoire',
        name: 'Pantalon Fluide Ivoire',
        price: 12000,
        seller: 'Boutique Plateau',
        img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCReGqi7z4Bzz1IyH5EqkxflCpBK5mXwALOIH_zsHZd7AdT_C41Jm53GjQT24aJS3ET80R9ugkHQ7FbQCqKvzcMJ8OO-bWiwKU28djSPPJOotTKkAkvbDy_DGb7dZ3fACcGaV9BYkL2BMhy8SyJ5RkfW4imS598ndUDxKVmoIwufLXQ43BAMkClC22C-3xkrI-JKR9LBc3MG7SS5arJzQbcxp_a8wzdHX7MMK1xrv8',
      },
      {
        id: 'boucles-dorees',
        name: "Boucles d'Oreilles Dorées",
        price: 4500,
        seller: 'Bijouterie Treichville',
        img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJhF2UChV7htJ00f3cS8bK9xmsla6D5fLeU1C-rShJzGwuSYXv_3z-bBzO4nTQE7VAMBIhDX8BnEWKLWWsGN8uEUcCsWt3Gox_IrbJj0r9LbFkwYixPHERm4KJh45LaRpNRueZr26etNyLya1Tlbcj02151kMrB_sRDBRh1wo1i0NJ-lBsQSKuzpBbjuAS6p3WO7jP36vVKo1MoArOVCBSiTqooiBKpx1nkfyLVuo',
      },
    ];
    pieces.forEach((p) => {
      addItem({
        productId: p.id,
        sellerId: 'atelier-marcory',
        sellerName: p.seller,
        name: p.name,
        price: p.price,
        size: 'M/L',
        color: 'Assorti',
        image: p.img,
        quantity: 1,
        stockAvailable: 5,
      });
    });
    showToast('Les 3 pièces de la tenue ont été ajoutées au panier !', 'shopping_bag');
  };

  return (
    <div className="flex flex-col w-full relative overflow-hidden">
      <StylistSubNav />

      <div className="relative w-full overflow-hidden">
        <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute top-80 right-0 w-80 h-80 rounded-full bg-secondary-container/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin py-space-md">
          {/* Section Header / Hero Pill (07_ai_stylist_personal.html) */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
            <div>
              <div className="inline-flex items-center gap-space-xs bg-tertiary-container/15 text-primary px-space-md py-1.5 rounded-full mb-space-xs shadow-sm">
                <span
                  className="material-symbols-outlined text-[18px] text-tertiary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
                <span className="font-label-sm text-label-sm tracking-wider uppercase">
                  Propulsé par le moteur IA SAPÉA
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-secondary-container animate-pulse" />
              </div>
              <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
                Mon Styliste Privé Abidjanais
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl mt-1">
                Compose des tenues complètes issues des ateliers de Cocody, Treichville et Adjamé, coordonnées en temps réel selon ta morphologie et ton budget garanti en FCFA.
              </p>
            </div>

            <div className="flex items-center gap-space-sm bg-surface-container-lowest p-space-sm rounded-xl shadow-sm self-start md:self-auto">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[22px]">payments</span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant">Livraison sécurisée</span>
                <span className="font-label-md text-label-md text-on-surface">
                  Wave • Orange Money • Cash
                </span>
              </div>
            </div>
          </div>

          {/* Main Layout: Bento Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* LEFT COLUMN: Profil & Paramètres Styliste (5 Cols) */}
            <div className="lg:col-span-5 flex flex-col gap-space-md">
              <div className="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span
                      className="material-symbols-outlined text-primary text-[22px]"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      tune
                    </span>
                    <span className="font-headline-sm text-headline-sm text-on-surface">
                      Mon Profil &amp; Contexte
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm bg-surface-container-high text-on-surface-variant px-space-xs py-0.5 rounded-full">
                    Étape 1/2
                  </span>
                </div>

                {/* Occasion Selector */}
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-space-xs">
                    Occasion visée
                  </label>
                  <div className="grid grid-cols-2 gap-space-xs">
                    {[
                      { id: 'mariage' as const, label: 'Mariage / Cérémonie', icon: 'celebration' },
                      { id: 'travail' as const, label: 'Travail & Bureau', icon: 'business_center' },
                      { id: 'weekend' as const, label: 'Week-end chic', icon: 'nightlife' },
                      { id: 'decontracte' as const, label: 'Décontracté cool', icon: 'sunny' },
                    ].map((occ) => (
                      <button
                        key={occ.id}
                        type="button"
                        onClick={() => setOccasion(occ.id)}
                        className={
                          occasion === occ.id
                            ? 'px-space-sm py-2 rounded-lg text-left font-label-md text-label-md flex items-center gap-space-xs bg-primary text-on-primary shadow-sm transition-all'
                            : 'px-space-sm py-2 rounded-lg text-left font-label-md text-label-md flex items-center gap-space-xs bg-surface-container-low text-on-surface-variant hover:bg-surface-container transition-all'
                        }
                      >
                        <span className="material-symbols-outlined text-[18px]">{occ.icon}</span>
                        <span className="truncate">{occ.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive Budget Slider */}
                <div className="bg-surface-container-low rounded-xl p-space-md">
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-md text-label-md text-on-surface flex items-center gap-space-xs">
                      <span className="material-symbols-outlined text-[18px] text-secondary">
                        account_balance_wallet
                      </span>
                      Budget Maximum
                    </span>
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      {budgetMax.toLocaleString('fr-FR')} XOF
                    </span>
                  </div>
                  <input
                    className="w-full accent-primary h-2 bg-surface-container-highest rounded-lg cursor-pointer"
                    max={100000}
                    min={10000}
                    step={5000}
                    type="range"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(Number(e.target.value))}
                  />
                  <div className="flex justify-between items-center mt-space-xs font-body-sm text-body-sm text-on-surface-variant">
                    <span>10 000 XOF</span>
                    <span className="text-secondary font-label-sm text-label-sm">Budget moyen Abidjan</span>
                    <span>100 000 XOF</span>
                  </div>
                </div>

                {/* Style Préféré */}
                <div>
                  <label className="block font-label-md text-label-md text-on-surface mb-space-xs">
                    Style vestimentaire
                  </label>
                  <div className="grid grid-cols-2 gap-space-xs">
                    {[
                      { label: 'Afro-chic moderne', icon: 'stars' },
                      { label: 'Élégant raffiné' },
                      { label: 'Streetwear Abidjan' },
                      { label: 'Minimaliste lin' },
                    ].map((st) => (
                      <button
                        key={st.label}
                        type="button"
                        onClick={() => setStylePref(st.label)}
                        className={
                          stylePref === st.label
                            ? 'bg-primary text-on-primary font-label-md text-label-md py-2 px-space-sm rounded-lg flex items-center justify-center gap-space-xs transition-all'
                            : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-label-md text-label-md py-2 px-space-sm rounded-lg flex items-center justify-center gap-space-xs transition-all'
                        }
                      >
                        {st.icon && <span className="material-symbols-outlined text-[16px]">{st.icon}</span>}
                        <span>{st.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Morphologie & Coupe */}
                <div className="grid grid-cols-2 gap-space-sm">
                  <div>
                    <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                      Morphologie
                    </label>
                    <div className="relative">
                      <select
                        value={morphology}
                        onChange={(e) => setMorphology(e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md py-2 px-space-sm rounded-lg appearance-none cursor-pointer focus:outline-none"
                      >
                        <option value="sablier">Sablier (Équilibrée)</option>
                        <option value="huit">Huit (Courbes pulpeuses)</option>
                        <option value="rectangle">Rectangle / Droite</option>
                        <option value="poire">Poire / Pyramide</option>
                        <option value="triangle-inverse">Triangle inversé</option>
                      </select>
                      <span className="material-symbols-outlined text-outline text-[18px] absolute right-2 top-2.5 pointer-events-none">
                        expand_more
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block font-label-sm text-label-sm text-on-surface-variant mb-1">
                      Coupe préférée
                    </label>
                    <div className="relative">
                      <select
                        value={fit}
                        onChange={(e) => setFit(e.target.value)}
                        className="w-full bg-surface-container-low text-on-surface font-body-md text-body-md py-2 px-space-sm rounded-lg appearance-none cursor-pointer focus:outline-none"
                      >
                        <option value="fluide">Fluide &amp; Aérée (Coton/Soie)</option>
                        <option value="ceintree">Cintrée à la taille</option>
                        <option value="oversize">Oversize décontracté</option>
                        <option value="tailleur">Structure Tailleur</option>
                      </select>
                      <span className="material-symbols-outlined text-outline text-[18px] absolute right-2 top-2.5 pointer-events-none">
                        expand_more
                      </span>
                    </div>
                  </div>
                </div>

                {/* Custom User Prompt Box */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-label-md text-label-md text-on-surface">
                      Précision libre au styliste
                    </label>
                    <span className="font-body-sm text-body-sm text-tertiary flex items-center gap-0.5">
                      <span className="material-symbols-outlined text-[14px]">psychology</span>
                      Compris par l&apos;IA
                    </span>
                  </div>
                  <textarea
                    className="w-full bg-surface-container-low rounded-lg p-space-sm font-body-md text-body-md text-on-surface focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary shadow-inner resize-none"
                    rows={3}
                    value={userPrompt}
                    onChange={(e) => setUserPrompt(e.target.value)}
                  />
                </div>

                {/* Generate Button */}
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerateRecommendation}
                  className="w-full py-3 px-space-md rounded-lg bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-md hover:bg-primary-container hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-75 transition-all"
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${isGenerating ? 'animate-spin' : ''}`}
                    style={isGenerating ? undefined : { fontVariationSettings: "'FILL' 1" }}
                  >
                    {isGenerating ? 'progress_activity' : 'auto_awesome'}
                  </span>
                  <span>{isGenerating ? 'Composition IA en cours...' : 'Générer ma recommandation'}</span>
                </button>
              </div>

              {/* Little Artisan Trust Card */}
              <div className="bg-surface-container-low rounded-xl p-space-md flex items-center gap-space-sm shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0">
                  <span className="material-symbols-outlined text-[26px]">checkroom</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-md text-label-md text-on-surface">
                    Ateliers Ivoiriens Certifiés
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Chaque pièce sélectionnée est garantie disponible en stock direct chez nos marchands partenaires à Abidjan.
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT / CENTER COLUMN: AI Stylist Output & Moodboard (7 Cols) */}
            <div className="lg:col-span-7 flex flex-col gap-space-md">
              {/* AI Speech Banner */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center gap-space-md animate-sapea-fade-up">
                <div className="w-12 h-12 rounded-full bg-tertiary-container text-on-tertiary flex items-center justify-center shrink-0 shadow-md animate-sapea-ai-glow">
                  <span className="material-symbols-outlined text-[24px] animate-sapea-float-alt">smart_toy</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-space-xs mb-0.5 flex-wrap">
                    <span className="font-label-md text-label-md text-primary font-bold">
                      Styliste IA SAPÉA
                    </span>
                    <span className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed px-space-xs py-0.5 rounded-full">
                      Recommandation Active
                    </span>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface">
                    « Voici ta sélection personnalisée SAPÉA, pensée pour sublimer ton style tout en respectant ton budget de{' '}
                    <strong>{budgetMax.toLocaleString('fr-FR')} XOF</strong> ! L&apos;accord entre le wax floral et la soie met en valeur les célébrations familiales du week-end sous le soleil abidjanais. »
                  </p>
                </div>
              </div>

              {/* Visual Moodboard Bento Grid */}
              <div
                className={`bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md transition-opacity duration-300 ${
                  isGenerating ? 'opacity-60 pointer-events-none' : 'opacity-100 animate-sapea-fade-up'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-secondary text-[22px]">style</span>
                    <span className="font-headline-sm text-headline-sm text-on-surface">
                      Moodboard de la tenue coordonnée
                    </span>
                  </div>
                  <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-low px-space-sm py-1 rounded-full">
                    4 pièces harmonisées
                  </span>
                </div>

                {/* Bento Outfit Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-space-sm">
                  {/* Piece 1: Chemisier Wax & Soie */}
                  <div className="sm:col-span-7 bg-surface-container-low rounded-xl p-space-sm flex flex-col justify-between group overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-space-xs">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt="Chemisier Wax & Soie"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCmM3_kOYnu1g3PK8rRBlDVLgSEDYIMqUqI8XBD50qTu1EFRJjMaAdTWcc7l99X1UfalSaLbR6_GjxQ0s4OoyJNebOgbR6feS3LbY-RPo5r4ZhJu0bwr-W6TR6S3Lld7yiwl8viugg0F7TvrjjT_SS6P93T_BYiqUiPgBXvhv7NLGU3Hc0LELqOqoQDgg9D_QbmN6R5_FOSB6WHqQ_ovjW0HJptxGXJaiEhWZmdWQo"
                      />
                      <span className="absolute top-2 left-2 font-label-sm text-label-sm bg-primary text-on-primary px-space-xs py-0.5 rounded shadow">
                        Pièce Maîtresse
                      </span>
                      <span className="absolute bottom-2 right-2 font-label-md text-label-md bg-surface-container-lowest/90 backdrop-blur text-primary px-space-xs py-0.5 rounded shadow">
                        14 500 XOF
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          Chemisier Wax &amp; Soie
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Taille M/L</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        Atelier Marcory • Création artisanale ivoirienne
                      </p>
                    </div>
                  </div>

                  {/* Piece 2: Pantalon Fluide Ivoire */}
                  <div className="sm:col-span-5 bg-surface-container-low rounded-xl p-space-sm flex flex-col justify-between group overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-space-xs">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt="Pantalon Fluide Ivoire"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCReGqi7z4Bzz1IyH5EqkxflCpBK5mXwALOIH_zsHZd7AdT_C41Jm53GjQT24aJS3ET80R9ugkHQ7FbQCqKvzcMJ8OO-bWiwKU28djSPPJOotTKkAkvbDy_DGb7dZ3fACcGaV9BYkL2BMhy8SyJ5RkfW4imS598ndUDxKVmoIwufLXQ43BAMkClC22C-3xkrI-JKR9LBc3MG7SS5arJzQbcxp_a8wzdHX7MMK1xrv8"
                      />
                      <span className="absolute bottom-2 right-2 font-label-md text-label-md bg-surface-container-lowest/90 backdrop-blur text-primary px-space-xs py-0.5 rounded shadow">
                        12 000 XOF
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          Pantalon Fluide Ivoire
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Taille 38-42</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        Boutique Plateau • Lin frais &amp; coton
                      </p>
                    </div>
                  </div>

                  {/* Piece 3: Boucles d'Oreilles Dorées */}
                  <div className="sm:col-span-6 bg-surface-container-low rounded-xl p-space-sm flex flex-col justify-between group overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden mb-space-xs">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt="Boucles d'Oreilles Dorées"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuAJhF2UChV7htJ00f3cS8bK9xmsla6D5fLeU1C-rShJzGwuSYXv_3z-bBzO4nTQE7VAMBIhDX8BnEWKLWWsGN8uEUcCsWt3Gox_IrbJj0r9LbFkwYixPHERm4KJh45LaRpNRueZr26etNyLya1Tlbcj02151kMrB_sRDBRh1wo1i0NJ-lBsQSKuzpBbjuAS6p3WO7jP36vVKo1MoArOVCBSiTqooiBKpx1nkfyLVuo"
                      />
                      <span className="absolute bottom-2 right-2 font-label-md text-label-md bg-surface-container-lowest/90 backdrop-blur text-primary px-space-xs py-0.5 rounded shadow">
                        4 500 XOF
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          Boucles d&apos;Oreilles Dorées
                        </span>
                        <span className="font-label-sm text-label-sm text-secondary font-bold">Artisanat</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        Bijouterie Treichville • Laiton doré ciselé
                      </p>
                    </div>
                  </div>

                  {/* Piece 4: Sandales Cuir & Pochette Camel */}
                  <div className="sm:col-span-6 bg-surface-container-low rounded-xl p-space-sm flex flex-col justify-between group overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                    <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden mb-space-xs">
                      <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        alt="Sandales Cuir & Pochette Camel"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuBajcc3PiWzqxEYHOcQWgDr3Uebc6BIgawMhtIJNglFIuziYlOtHWIGLdOSuLykX-q7kA1uC0x9Zr3NsDlBOZsL2HsTm-dEOzeFPujFR2AREp4nrnNsHjXLToAOh66DFD1B4MQNZeHcaFIXW-bJAWXo-v6Y8ySnxS1wRBycrynjG0U8xp2Gd9FVY0pI7hdWR91h84AZEUXmJP96UOIlBa0rfHTfSRdGIQSwB11EtHc"
                      />
                      <span className="absolute top-2 left-2 font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-space-xs py-0.5 rounded shadow font-bold">
                        Suggestion Dressing
                      </span>
                      <span className="absolute bottom-2 right-2 font-label-md text-label-md bg-surface-container-lowest/90 backdrop-blur text-on-surface px-space-xs py-0.5 rounded shadow">
                        Dans votre placard
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-label-md text-label-md text-on-surface font-bold">
                          Sandales Cuir &amp; Pochette Camel
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">Accord parfait</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                        Conseil IA : À marier avec vos talons nude
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Budget Breakdown & Savings Card */}
              <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
                <div className="flex items-center justify-between mb-space-sm flex-wrap gap-2">
                  <span className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-space-xs">
                    <span className="material-symbols-outlined text-primary text-[20px]">receipt_long</span>
                    Décomposition du Panier &amp; Respect du Budget
                  </span>
                  <div className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed px-space-sm py-1 rounded-full font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px]">verified</span>
                    Budget Maîtrisé
                  </div>
                </div>

                {/* Price Line Items */}
                <div className="flex flex-col gap-space-xs mb-space-md">
                  {[
                    { name: 'Chemisier Wax & Soie', shop: '(Atelier Marcory)', price: '14 500 XOF' },
                    { name: 'Pantalon fluide ivoire', shop: '(Boutique Plateau)', price: '12 000 XOF' },
                    { name: "Boucles d'oreilles dorées artisanales", shop: '(Treichville)', price: '4 500 XOF' },
                  ].map((line) => (
                    <div
                      key={line.name}
                      className="flex items-center justify-between py-1.5 px-space-sm rounded-lg bg-surface-container-low font-body-md text-body-md"
                    >
                      <div className="flex items-center gap-space-xs min-w-0">
                        <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                        <span className="text-on-surface font-semibold truncate">{line.name}</span>
                        <span className="text-on-surface-variant text-body-sm truncate">{line.shop}</span>
                      </div>
                      <span className="font-label-md text-label-md text-on-surface shrink-0">
                        {line.price}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Budget Progress Bar Comparison */}
                <div className="bg-surface-container-high/40 p-space-sm rounded-xl mb-space-md flex flex-col gap-space-xs">
                  <div className="flex justify-between items-baseline font-label-md text-label-md">
                    <span className="text-on-surface">Total de la tenue complète :</span>
                    <div className="text-right">
                      <span className="font-headline-md text-headline-md text-primary font-bold">
                        31 000 XOF
                      </span>
                      <span className="text-body-sm text-on-surface-variant ml-1 font-normal line-through">
                        {budgetMax.toLocaleString('fr-FR')} XOF
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-surface-container-highest h-3 rounded-full overflow-hidden flex">
                    <div
                      className="bg-primary h-full rounded-full transition-all duration-700"
                      style={{ width: `${budgetPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-body-sm font-body-sm">
                    <span className="text-tertiary flex items-center gap-1 font-semibold">
                      <span className="material-symbols-outlined text-[16px]">savings</span>
                      Économie : {savings.toLocaleString('fr-FR')} XOF sous ton budget alloué !
                    </span>
                    <span className="text-on-surface-variant font-label-sm text-label-sm">
                      {budgetPct}% du plafond
                    </span>
                  </div>
                </div>

                {/* Call To Actions */}
                <div className="flex flex-col sm:flex-row items-center gap-space-sm pt-space-xs">
                  <button
                    type="button"
                    onClick={handleAddOutfitToCart}
                    className="w-full sm:flex-1 py-3 px-space-md rounded-lg bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-md hover:bg-primary-container transition-all active:scale-[0.98]"
                  >
                    <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
                    <span>Ajouter la tenue complète au panier (31 000 XOF)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Styliste IA : Nouvelle déclinaison en cours de calcul...', 'auto_awesome')
                    }
                    className="w-full sm:w-auto py-3 px-space-md rounded-lg bg-secondary-container text-on-secondary-container font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-sm hover:brightness-105 transition-all active:scale-[0.98] shrink-0"
                  >
                    <span className="material-symbols-outlined text-[20px]">palette</span>
                    <span>Autre couleur / Régénérer</span>
                  </button>
                </div>
              </div>

              {/* Interactive Micro-Feedback */}
              <div className="bg-surface-container-low rounded-xl p-space-md flex flex-col md:flex-row items-start md:items-center justify-between gap-space-sm">
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-tertiary text-[22px]">lightbulb</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Tu aimes cette proposition ? L&apos;IA apprend de tes clics pour affiner tes prochaines tenues du quotidien.
                  </span>
                </div>
                <div className="flex items-center gap-space-xs self-end md:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => showToast('Merci pour votre avis positif !')}
                    className="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface hover:text-primary flex items-center justify-center shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">thumb_up</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Préférence enregistrée pour affiner les suggestions.')}
                    className="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface hover:text-error flex items-center justify-center shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px]">thumb_down</span>
                  </button>
                  <Link
                    to="/styliste-ia/recommandations"
                    className="w-8 h-8 rounded-lg bg-surface-container-lowest text-on-surface hover:text-primary flex items-center justify-center shadow-sm"
                    title="Voir recommandations détaillées"
                  >
                    <span className="material-symbols-outlined text-[18px]">share</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Modèles de Référence (Style Visuel Actif) */}
          <div className="mt-space-lg">
            <ReferenceModelBoard
              occasion={
                occasion === 'mariage'
                  ? 'Mariage / Grande Cérémonie'
                  : occasion === 'travail'
                  ? 'Travail & Bureau'
                  : occasion === 'weekend'
                  ? 'Casual Week-end'
                  : 'Sortie Dimanche'
              }
              budgetMaxXOF={budgetMax}
              userPrompt={userPrompt}
              gender="homme"
              onAddLookToast={(msg) => showToast(msg, 'auto_awesome')}
            />
          </div>
        </div>
      </div>

      {/* Live Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-inverse-surface text-inverse-on-surface px-space-md py-space-sm rounded-xl shadow-xl flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-primary-fixed-dim text-[22px]">{toast.icon}</span>
          <span className="font-label-md text-label-md">{toast.msg}</span>
        </div>
      )}
    </div>
  );
};

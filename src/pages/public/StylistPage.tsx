import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { StylistSubNav } from '@/components/stylist/StylistSubNav';
import { ReferenceModelBoard } from '@/components/stylist/ReferenceModelBoard';
import {
  PieceReplacementDrawer,
  type ReplacementPiecePayload,
} from '@/components/stylist/PieceReplacementDrawer';

interface ChatMessage {
  id: string;
  sender: 'atelya' | 'user';
  text: string;
  highlightNote?: string;
  subText?: string;
}

interface ExpertPiece {
  id: string;
  roleLabel: string;
  shopLabel: string;
  title: string;
  details: string;
  priceXOF: number;
  image: string;
  locked: boolean;
}

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    sender: 'atelya',
    text: "Bonjour ! Je suis ATELYA, ton styliste personnel sur SAPÉA. Dis-moi pour quelle occasion tu souhaites t'habiller, ou clique sur une inspiration ci-dessous.",
  },
  {
    id: 'm2',
    sender: 'user',
    text: "Je cherche une tenue pour le mariage civil d'un ami à Cocody ce samedi. Mon budget max est de 35 000 FCFA. J'aime les touches de pagne moderne mais élégant.",
  },
  {
    id: 'm3',
    sender: 'atelya',
    text: 'Magnifique choix ! Pour un mariage de jour à Cocody, j’ai sélectionné dans notre catalogue 3 tenues coordonnées respectant strictement tes 35 000 FCFA.',
    highlightNote: 'Chaque pièce est vérifiée disponible dans les ateliers d’Abidjan.',
    subText: '👉 Consulte la palette de propositions à droite et ajuste les articles à ta guise.',
  },
];

const INITIAL_PIECES: ExpertPiece[] = [
  {
    id: 'chemise-lin-brodee',
    roleLabel: 'Haut',
    shopLabel: 'Maison Wax & Traditions (Treichville)',
    title: 'Chemise Lin & Broderie Dorée',
    details: 'Taille sélectionnée : L (40-42) • Coupe Regular Comfort',
    priceXOF: 15000,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCm1aZ-bvEVkRVIYUxcTYe5FisWOLnDtmQnqPS5l_jQXFaLV7wg-h0JUTSt_WkhoH9pDUMOfaYhOpi4yalK5_u5ix0EgRZazHi5ZfCGn5MRCUp5WBqtsTFfNAU0Xw4ey1dQ6Rqzhg3TEnYe8C6qjc6g2r5naXgcmxClxIfAYv0OzS-4cCY5AGO4jvVNHn1PVB08LHOVhi_jVRHGKPQD-nosWECDDtrr3gHtKT8JvVA',
    locked: false,
  },
  {
    id: 'chino-coton-sable',
    roleLabel: 'Bas',
    shopLabel: 'Atelier Daba Chic (Cocody St Jean)',
    title: 'Pantalon Chino Coton Sable',
    details: 'Taille sélectionnée : 40 • Ourlet ajustable',
    priceXOF: 11500,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBzWtH-GIfcX3ZHNDvrIHmBabe4xuHnfXgT6hExmRpJXskFuHHPgv1pjwTewtZuZv5n09ANVvEgNSZMUd4YUWOUT4IiZscLwE0V78XxYB--OTL9zHJ7OPc4qAFpo6hZZIAfoBfmD7vA4rz9ZzS0iTB7iHgvTADvzYfK5MqmkxeBPiYR6FfGJj9hOiJdq07_bUZ55OJSWeiYPcaaGOskl262UpjKNih9NmCcVYAEpHY',
    locked: false,
  },
  {
    id: 'bracelet-baoule',
    roleLabel: 'Accessoire',
    shopLabel: 'Concept Kente (Marcory Zone 4)',
    title: 'Bracelet Perles Ébène & Laiton Baoulé',
    details: "Taille : Ajustable • Pièce d'artisan",
    priceXOF: 4500,
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCoR1N6_xShCjYMQxPk7zBnD21TR68oMcsTWEHS6gHRukQ1xMyYNTY2ha98aMLgXZzuKLRYPpypa9xOJHJVpZfQ68wrmBGtfTCX2jQsBvJMoazgB0PlOn5Al1KB5LierMp1kYbal2xzYV3WBengFjWTEN4ZXwMLp5koW9H1KzTUXZUn5c_gM6gvQUoA2OYYjh1gnHiK6vPE1PlxYsRHAoE097b14FUUh5S9rR_YBIU',
    locked: false,
  },
];

export const StylistPage: React.FC = () => {
  const { addItem } = useCart();
  const [activeModeTab, setActiveModeTab] = useState<'chat' | 'favorites' | 'prefs'>('chat');
  const [activeTier, setActiveTier] = useState<'essentiel' | 'equilibre' | 'signature'>('equilibre');
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [pieces, setPieces] = useState<ExpertPiece[]>(INITIAL_PIECES);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [replacingPiece, setReplacingPiece] = useState<ExpertPiece | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const tierAdjust = activeTier === 'essentiel' ? -6500 : activeTier === 'signature' ? 3800 : 0;
  const totalLookPrice = Math.max(
    18000,
    pieces.reduce((sum, p) => sum + p.priceXOF, 0) + tierAdjust
  );
  const budgetRemaining = Math.max(0, 35000 - totalLookPrice);
  const budgetPct = Math.min(100, Math.round((totalLookPrice / 35000) * 100));

  const handleSendMessage = (e?: React.FormEvent, quickPrompt?: string) => {
    e?.preventDefault();
    const content = (quickPrompt || inputText).trim();
    if (!content) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: content,
    };

    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'atelya',
      text: `Compris ! J’ai mis à jour mes propositions autour de « ${content} » en conservant les meilleurs ateliers de Treichville, Cocody et Marcory dans ton budget de 35 000 FCFA.`,
      highlightNote: '3 tenues vérifiées en stock prêtes pour livraison 24h.',
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    if (!quickPrompt) setInputText('');
  };

  const handleToggleLock = (id: string) => {
    setPieces((prev) => prev.map((p) => (p.id === id ? { ...p, locked: !p.locked } : p)));
  };

  const handleOpenReplace = (piece: ExpertPiece) => {
    setReplacingPiece(piece);
    setDrawerOpen(true);
  };

  const handleConfirmReplace = (payload: ReplacementPiecePayload) => {
    if (!replacingPiece) return;
    setPieces((prev) =>
      prev.map((p) =>
        p.id === replacingPiece.id
          ? {
              ...p,
              id: payload.id,
              title: payload.title,
              shopLabel: payload.shop,
              priceXOF: payload.priceXOF,
              details: `Taille sélectionnée : ${payload.size} • Remplacé via ATELYA`,
              image: payload.image,
            }
          : p
      )
    );
    showToast(`Pièce remplacée par « ${payload.title} » !`);
  };

  const handleAddCompleteOutfit = () => {
    pieces.forEach((p) => {
      addItem({
        productId: p.id,
        sellerId: 'atelier-atelya',
        sellerName: p.shopLabel,
        name: p.title,
        price: p.priceXOF,
        size: 'L',
        color: 'Assorti',
        image: p.image,
        quantity: 1,
        stockAvailable: 5,
      });
    });
    showToast(`Tenue complète (${totalLookPrice.toLocaleString('fr-FR')} FCFA) ajoutée au panier !`);
  };

  return (
    <div className="flex flex-col w-full">
      <StylistSubNav />

      {toastMsg && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-xl flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-tertiary-fixed text-[20px]">check_circle</span>
          <span className="font-label-md text-label-md font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Top Ambient Banner & Header (06_ai_stylist_expert.html) */}
      <section className="w-full bg-surface-container-low py-space-md">
        <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin">
          {/* Top Meta Navigation & Assurance Pill */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-sm mb-space-md">
            <div className="flex flex-wrap items-center gap-space-sm">
              <div className="flex items-center gap-1.5 px-space-sm py-1 rounded-full bg-primary-container text-on-primary font-label-sm text-label-sm uppercase tracking-wider shadow-sm">
                <span className="material-symbols-outlined text-[16px] text-secondary-container">
                  auto_awesome
                </span>
                <span>Styliste IA Expert SAPÉA</span>
              </div>
              <span className="flex items-center gap-1 font-label-md text-label-md text-on-surface-variant bg-surface-container-lowest px-space-sm py-1 rounded-full shadow-sm">
                <span className="material-symbols-outlined text-[16px] text-primary">verified</span>
                100% articles réels en stock chez nos créateurs ivoiriens vérifiés
              </span>
              <span className="flex items-center gap-1 font-label-md text-label-md bg-primary-fixed/40 text-on-primary-fixed-variant px-space-sm py-1 rounded-full font-bold">
                <span className="material-symbols-outlined text-[16px]">payments</span>
                Prix certifiés en FCFA (XOF)
              </span>
            </div>

            {/* Mode Selector Tabs */}
            <nav className="flex items-center bg-surface-container-highest p-1 rounded-xl shadow-inner gap-1 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveModeTab('chat')}
                className={
                  activeModeTab === 'chat'
                    ? 'flex items-center gap-1.5 px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-primary font-label-md text-label-md shadow-sm transition-all whitespace-nowrap'
                    : 'flex items-center gap-1.5 px-space-md py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors whitespace-nowrap'
                }
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>Discussion &amp; Conseils en direct</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModeTab('favorites')}
                className={
                  activeModeTab === 'favorites'
                    ? 'flex items-center gap-1.5 px-space-md py-1.5 rounded-lg bg-surface-container-lowest text-primary font-label-md text-label-md shadow-sm transition-all whitespace-nowrap'
                    : 'flex items-center gap-1.5 px-space-md py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors whitespace-nowrap'
                }
              >
                <span className="material-symbols-outlined text-[18px]">bookmark_heart</span>
                <span>
                  Mes Looks Favoris{' '}
                  <span className="bg-surface-container-high px-1.5 py-0.5 rounded-full text-primary font-bold">
                    4
                  </span>
                </span>
              </button>
              <Link
                to="/styliste-ia/personnel"
                className="flex items-center gap-1.5 px-space-md py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">tune</span>
                <span>Mon Profil &amp; Préférences</span>
              </Link>
            </nav>
          </div>

          {/* Identity Header Block */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm animate-sapea-fade-up">
            <div>
              <div className="flex items-baseline gap-space-sm">
                <h1 className="font-display-lg text-display-lg text-primary tracking-tight font-bold">
                  ATELYA
                </h1>
                <span className="font-headline-sm text-headline-sm text-secondary-container font-bold">
                  • Studio IA
                </span>
              </div>
              <p className="font-body-lg text-body-lg text-on-surface-variant italic mt-1">
                « L&apos;art de bien s&apos;habiller, selon ton style et ton budget. »
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-space-md bg-surface-container-low px-space-md py-space-sm rounded-lg">
              <div className="flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary-container animate-pulse" />
                <span>Ateliers connectés : Treichville, Cocody, Adjamé, Marcory</span>
              </div>
              <div className="h-4 w-px bg-outline-variant hidden sm:block" />
              <div className="flex items-center gap-1 font-label-sm text-label-sm text-primary font-bold">
                <span className="material-symbols-outlined text-[18px]">bolt</span>
                <span>Réponse instantanée</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workstation (Studio Grid) */}
      <div className="w-full max-w-7xl mx-auto px-margin-mobile sm:px-margin py-space-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* LEFT COLUMN : Chat & Smart Controls (40%) */}
          <div className="lg:col-span-5 flex flex-col gap-space-md">
            <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col min-h-[620px] max-h-[780px]">
              {/* Agent Status Bar */}
              <div className="p-space-md bg-surface-container-low flex items-center justify-between">
                <div className="flex items-center gap-space-sm">
                  <div className="relative">
                    <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-on-primary font-headline-sm shadow-md animate-sapea-ai-glow">
                      <span className="material-symbols-outlined text-[24px] text-tertiary-fixed animate-sapea-float-alt">
                        smart_toy
                      </span>
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-tertiary-fixed-dim rounded-full ring-2 ring-surface-container-lowest" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      Conseiller ATELYA
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      En ligne • Homme, Femme &amp; Cérémonies
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMessages(INITIAL_MESSAGES)}
                  className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors"
                  title="Réinitialiser la conversation"
                >
                  <span className="material-symbols-outlined text-[20px]">restart_alt</span>
                </button>
              </div>

              {/* Chat Messages Flow */}
              <div className="flex-1 p-space-md overflow-y-auto space-y-space-md bg-surface-bright/50">
                {messages.map((m) =>
                  m.sender === 'atelya' ? (
                    <div key={m.id} className="flex items-start gap-space-xs max-w-[92%]">
                      <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0 mt-1 shadow-sm">
                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                      </div>
                      <div className="bg-surface-container-low text-on-surface p-space-md rounded-2xl rounded-tl-sm shadow-sm font-body-md text-body-md flex flex-col gap-2">
                        <p>{m.text}</p>
                        {m.highlightNote && (
                          <div className="p-2.5 rounded-lg bg-surface-container-lowest flex items-center gap-2 text-primary font-label-md text-label-md">
                            <span className="material-symbols-outlined text-[18px] text-secondary-container">
                              inventory_2
                            </span>
                            <span>{m.highlightNote}</span>
                          </div>
                        )}
                        {m.subText && (
                          <p className="text-on-surface-variant font-body-sm text-body-sm">{m.subText}</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div key={m.id} className="flex items-start justify-end gap-space-xs max-w-[92%] ml-auto">
                      <div className="bg-primary text-on-primary p-space-md rounded-2xl rounded-tr-sm shadow-sm font-body-md text-body-md">
                        {m.text}
                      </div>
                      <div className="w-7 h-7 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface shrink-0 mt-1">
                        <span className="material-symbols-outlined text-[16px]">person</span>
                      </div>
                    </div>
                  )
                )}
              </div>

              {/* Quick Suggestions Chips */}
              <div className="px-space-md pt-space-xs pb-space-sm bg-surface-container-lowest">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider block mb-1.5">
                  Inspirations rapides :
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '👔 Tenue chic pour le bureau',
                    '💍 Mariage traditionnel moderne',
                    '🌴 Look décontracté week-end',
                    '✨ Moins de 25 000 FCFA',
                    '🌿 Chemise en lin',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleSendMessage(undefined, chip)}
                      className="px-space-sm py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm hover:bg-primary hover:text-on-primary transition-all"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rich Input Area & Modifiers */}
              <div className="p-space-md bg-surface-container-lowest">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-space-sm bg-surface-container-low p-2 rounded-lg text-on-surface font-label-sm text-label-sm">
                  <div className="flex flex-col">
                    <span className="text-on-surface-variant text-[10px]">Occasion</span>
                    <span className="font-bold truncate text-primary">Mariage Civil</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-on-surface-variant text-[10px]">Budget Max</span>
                    <span className="font-bold truncate text-secondary">35 000 FCFA</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-on-surface-variant text-[10px]">Genre</span>
                    <span className="font-bold truncate">Homme / Mixte</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-on-surface-variant text-[10px]">Taille standard</span>
                    <span className="font-bold truncate">L / 40</span>
                  </div>
                </div>

                <form
                  onSubmit={(e) => handleSendMessage(e)}
                  className="relative flex items-center bg-surface-container-lowest rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.06)] p-1.5"
                >
                  <button
                    type="button"
                    onClick={() => showToast('Sélectionnez un article du catalogue à joindre.')}
                    className="p-2 text-on-surface-variant hover:text-primary transition-colors"
                    title="Joindre un article SAPÉA"
                  >
                    <span className="material-symbols-outlined text-[20px]">attach_file</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Dictée vocale ATELYA prête : parlez en français ou nouchi.')}
                    className="p-2 text-on-surface-variant hover:text-primary transition-colors"
                    title="Saisie vocale"
                  >
                    <span className="material-symbols-outlined text-[20px]">mic</span>
                  </button>
                  <input
                    className="flex-1 bg-transparent px-space-xs py-2 font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none"
                    placeholder="Pose ta question ou décris ton envie de style..."
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md px-space-md py-2.5 rounded-lg flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <span>Envoyer</span>
                    <span className="material-symbols-outlined text-[16px]">send</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Saved Style Preferences Summary Pill */}
            <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex items-center justify-between gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <div className="w-10 h-10 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">tune</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-headline-sm text-headline-sm text-on-surface">
                    Préférences mémorisées
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Afro-Contemporain • Tailles L / 40 • 30k-40k FCFA
                  </span>
                </div>
              </div>
              <Link
                to="/styliste-ia/personnel"
                className="font-label-md text-label-md text-primary hover:underline px-space-sm py-1"
              >
                Modifier
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN : Recommendation Engine (60%) */}
          <div className="lg:col-span-7 flex flex-col gap-space-md">
            {/* Proposal Tabs (Tiers) */}
            <div className="grid grid-cols-3 gap-2 bg-surface-container-high p-1.5 rounded-xl shadow-inner">
              <button
                type="button"
                onClick={() => setActiveTier('essentiel')}
                className={
                  activeTier === 'essentiel'
                    ? 'flex flex-col items-center py-2 px-space-sm rounded-lg bg-surface-container-lowest text-primary shadow-sm font-bold text-center transition-all'
                    : 'flex flex-col items-center py-2 px-space-sm rounded-lg bg-transparent text-on-surface-variant hover:bg-surface-container-lowest/50 transition-all text-center'
                }
              >
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
                  Option 1
                </span>
                <span className="font-headline-sm text-headline-sm font-bold">ESSENTIEL</span>
                <span className="font-label-md text-label-md text-primary font-bold">24 500 FCFA</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTier('equilibre')}
                className={
                  activeTier === 'equilibre'
                    ? 'flex flex-col items-center py-2 px-space-sm rounded-lg bg-surface-container-lowest text-primary shadow-sm font-bold text-center relative overflow-hidden transition-all'
                    : 'flex flex-col items-center py-2 px-space-sm rounded-lg bg-transparent text-on-surface-variant hover:bg-surface-container-lowest/50 transition-all text-center relative overflow-hidden'
                }
              >
                <span className="absolute top-0 right-0 w-2 h-2 bg-secondary-container rounded-bl-sm" />
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  Meilleur Ratio ★
                </span>
                <span className="font-headline-sm text-headline-sm font-bold text-primary">ÉQUILIBRÉ</span>
                <span className="font-label-md text-label-md text-secondary-container font-bold">
                  31 000 FCFA
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTier('signature')}
                className={
                  activeTier === 'signature'
                    ? 'flex flex-col items-center py-2 px-space-sm rounded-lg bg-surface-container-lowest text-primary shadow-sm font-bold text-center transition-all'
                    : 'flex flex-col items-center py-2 px-space-sm rounded-lg bg-transparent text-on-surface-variant hover:bg-surface-container-lowest/50 transition-all text-center'
                }
              >
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-outline">
                  Option 3
                </span>
                <span className="font-headline-sm text-headline-sm font-bold">SIGNATURE</span>
                <span className="font-label-md text-label-md text-primary font-bold">34 800 FCFA</span>
              </button>
            </div>

            {/* Detailed Card of Chosen Look */}
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-sm">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="px-space-sm py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold">
                      {activeTier === 'essentiel'
                        ? 'Look Essentiel'
                        : activeTier === 'signature'
                        ? 'Look Signature'
                        : 'Look Équilibré'}
                    </span>
                    <span className="px-space-sm py-0.5 rounded-full bg-surface-container-high text-secondary-container font-label-sm text-label-sm font-bold">
                      -{budgetRemaining.toLocaleString('fr-FR')} FCFA sous ton plafond
                    </span>
                  </div>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                    Afro-Chic Cérémonie Cocody
                  </h2>
                </div>

                <div className="bg-surface-container-low px-space-md py-space-xs rounded-xl flex flex-col sm:items-end">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Coût total certifié
                  </span>
                  <span className="font-display-lg-mobile sm:font-display-lg text-display-lg-mobile sm:text-display-lg text-primary font-bold tracking-tight">
                    {totalLookPrice.toLocaleString('fr-FR')}{' '}
                    <span className="font-headline-sm text-headline-sm font-semibold">FCFA</span>
                  </span>
                </div>
              </div>

              {/* Stylist Editorial Context Note */}
              <div className="bg-surface-bright p-space-md rounded-xl flex items-start gap-space-sm shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">format_quote</span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  <strong className="text-on-surface">Note du Styliste :</strong> L&apos;alliance de la chemise brodée lin et coton peigné avec le chino beige sable crée une allure distinguée et fraîche, adaptée aux températures de midi à Cocody. Le bracelet de perles ébène et laiton traditionnel apporte cette touche d&apos;authenticité ivoirienne sans saturer l&apos;ensemble.
                </p>
              </div>

              {/* Product Cluster (3 Verified Articles) */}
              <div className="flex flex-col gap-space-sm">
                <span className="font-headline-sm text-headline-sm text-on-surface font-bold flex items-center justify-between flex-wrap gap-2">
                  <span>Articles coordonnés ({pieces.length} pièces)</span>
                  <Link
                    to="/styliste-ia/recommandations"
                    className="font-label-sm text-label-sm text-primary hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[14px]">visibility</span>
                    Voir l&apos;essayage éditorial complet
                  </Link>
                </span>

                <div className="grid grid-cols-1 gap-space-sm">
                  {pieces.map((piece) => (
                    <div
                      key={piece.id}
                      className="bg-surface-container-low rounded-xl p-space-md flex flex-col sm:flex-row items-center justify-between gap-space-md hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-space-md w-full sm:w-auto">
                        <div className="w-20 h-24 rounded-lg bg-surface-container overflow-hidden shrink-0 shadow-inner">
                          <img className="w-full h-full object-cover" alt={piece.title} src={piece.image} />
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span
                              className={`font-label-sm text-label-sm px-1.5 py-0.5 rounded font-bold ${
                                piece.roleLabel === 'Accessoire'
                                  ? 'bg-secondary-container/20 text-on-secondary-container'
                                  : 'bg-primary/15 text-primary'
                              }`}
                            >
                              {piece.roleLabel}
                            </span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-0.5">
                              <span className="material-symbols-outlined text-[14px] text-primary">store</span>
                              {piece.shopLabel}
                            </span>
                          </div>
                          <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
                            {piece.title}
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">
                            {piece.details}
                          </span>
                          <span className="font-headline-sm text-headline-sm text-primary font-bold mt-1">
                            {piece.priceXOF.toLocaleString('fr-FR')} FCFA
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center sm:flex-col gap-2 w-full sm:w-auto justify-end">
                        <button
                          type="button"
                          onClick={() => handleOpenReplace(piece)}
                          className="flex-1 sm:flex-initial px-space-sm py-1.5 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface font-label-md text-label-md flex items-center justify-center gap-1 shadow-sm"
                        >
                          <span className="material-symbols-outlined text-[16px]">autorenew</span>
                          <span>Remplacer</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleLock(piece.id)}
                          className={`px-space-sm py-1.5 rounded-lg font-label-sm text-label-sm flex items-center justify-center gap-1 ${
                            piece.locked
                              ? 'bg-primary text-on-primary font-bold'
                              : 'text-primary hover:bg-primary-container/10'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {piece.locked ? 'lock' : 'lock_open'}
                          </span>
                          <span>{piece.locked ? 'Conservé' : 'Conserver'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Budget Breakdown & Progress Indicator */}
              <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col gap-2">
                <div className="flex items-center justify-between font-label-md text-label-md">
                  <span className="text-on-surface font-bold">Décomposition transparente du budget :</span>
                  <span className="text-primary font-bold">
                    {totalLookPrice.toLocaleString('fr-FR')} FCFA / 35 000 FCFA
                  </span>
                </div>
                <div className="w-full h-3 bg-surface-container-high rounded-full overflow-hidden flex">
                  <div className="bg-primary h-full" style={{ width: '43%' }} />
                  <div className="bg-on-primary-fixed-variant h-full" style={{ width: '33%' }} />
                  <div className="bg-secondary-container h-full" style={{ width: '13%' }} />
                  <div
                    className="bg-surface-container-highest h-full"
                    style={{ width: `${Math.max(0, 100 - budgetPct)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between text-on-surface-variant font-body-sm text-body-sm pt-1">
                  <span>
                    {pieces.map((p) => p.priceXOF.toLocaleString('fr-FR')).join(' + ')}
                  </span>
                  <span className="text-primary font-bold bg-primary-fixed/40 px-2 py-0.5 rounded-full">
                    Économie restante : {budgetRemaining.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>

              {/* Action Hub */}
              <div className="flex flex-col sm:flex-row items-center gap-space-sm pt-space-xs">
                <button
                  type="button"
                  onClick={handleAddCompleteOutfit}
                  className="w-full sm:flex-1 py-3 px-space-md rounded-xl bg-secondary-container hover:bg-secondary text-on-secondary font-label-lg text-label-lg font-bold flex items-center justify-center gap-space-sm shadow-md transition-all"
                >
                  <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                  <span>
                    Ajouter la tenue complète ({totalLookPrice.toLocaleString('fr-FR')} FCFA)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => showToast('Tenue ajoutée à vos 4 looks favoris !')}
                  className="w-full sm:w-auto py-3 px-space-md rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px] text-error">favorite</span>
                  <span>Favoris</span>
                </button>
                <Link
                  to="/styliste-ia/tenues"
                  className="w-full sm:w-auto py-3 px-space-md rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">palette</span>
                  <span>Variantes</span>
                </Link>
              </div>

              {/* Wave & Trust Micro-Banner */}
              <div className="pt-space-xs flex flex-wrap items-center justify-between gap-2 bg-surface-container-lowest text-on-surface-variant font-body-sm text-body-sm">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-primary">local_shipping</span>
                  Livraison groupée unique en 24h à Cocody
                </span>
                <span className="flex items-center gap-1 font-bold text-primary">
                  <span className="material-symbols-outlined text-[16px]">qr_code_scanner</span>
                  Paiement Wave sans frais
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modèles de Référence (Style Visuel Actif) */}
        <div className="mt-space-lg">
          <ReferenceModelBoard
            occasion="Mariage / Grande Cérémonie"
            budgetMaxXOF={50000}
            gender="homme"
            onAddLookToast={(msg) => showToast(msg)}
          />
        </div>
      </div>

      {replacingPiece && (
        <PieceReplacementDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          currentPiece={{
            id: replacingPiece.id,
            title: replacingPiece.title,
            priceXOF: replacingPiece.priceXOF,
            image: replacingPiece.image,
          }}
          onConfirmReplacement={handleConfirmReplace}
        />
      )}
    </div>
  );
};

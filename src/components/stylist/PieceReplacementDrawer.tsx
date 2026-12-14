import React, { useState } from 'react';
import { STITCH_ALTERNATIVE_PIECES } from '@/data/stitchMockData';

export interface ReplacementPiecePayload {
  id: string;
  title: string;
  shop: string;
  priceXOF: number;
  image: string;
  size: string;
}

interface PieceReplacementDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentPiece: {
    id: string;
    title: string;
    priceXOF: number;
    size?: string;
    image: string;
  };
  dragDropMode?: boolean;
  onToggleDragDropMode?: (enabled: boolean) => void;
  onConfirmReplacement: (piece: ReplacementPiecePayload) => void;
}

export const PieceReplacementDrawer: React.FC<PieceReplacementDrawerProps> = ({
  isOpen,
  onClose,
  currentPiece,
  dragDropMode = false,
  onToggleDragDropMode,
  onConfirmReplacement,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'same' | 'cheaper' | 'lin' | 'prestige'>('all');
  const [selectedAltId, setSelectedAltId] = useState<string>(STITCH_ALTERNATIVE_PIECES[0].id);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const filteredAlternatives =
    activeFilter === 'all'
      ? STITCH_ALTERNATIVE_PIECES
      : STITCH_ALTERNATIVE_PIECES.filter((alt) => alt.filterTags.includes(activeFilter));

  const selectedAlt =
    STITCH_ALTERNATIVE_PIECES.find((a) => a.id === selectedAltId) || STITCH_ALTERNATIVE_PIECES[0];

  const baseLookWithoutCurrent = 31000 - currentPiece.priceXOF;
  const newTotal = baseLookWithoutCurrent + selectedAlt.priceXOF;
  const remaining = Math.max(0, 35000 - newTotal);

  const handleDragStart = (e: React.DragEvent, alt: (typeof STITCH_ALTERNATIVE_PIECES)[number]) => {
    const size = selectedSizes[alt.id] || alt.defaultSize;
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({
        id: alt.id,
        title: alt.title,
        shop: alt.shop,
        priceXOF: alt.priceXOF,
        image: alt.image,
        size,
      })
    );
    setSelectedAltId(alt.id);
  };

  const handleConfirm = () => {
    const size = selectedSizes[selectedAlt.id] || selectedAlt.defaultSize;
    onConfirmReplacement({
      id: selectedAlt.id,
      title: selectedAlt.title,
      shop: selectedAlt.shop,
      priceXOF: selectedAlt.priceXOF,
      image: selectedAlt.image,
      size,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end" id="replace-piece-drawer">
      {/* Overlay assombri avec backdrop blur (transparente en mode Drag & Drop pour voir le mannequin) */}
      <div
        onClick={onClose}
        className={`fixed inset-0 transition-opacity ${
          dragDropMode ? 'bg-on-surface/15 backdrop-blur-[1px]' : 'bg-on-surface/40 backdrop-blur-sm'
        }`}
      />

      {/* Panneau latéral / Side Sheet */}
      <div className="relative w-full max-w-xl bg-surface-container-lowest h-full shadow-2xl flex flex-col z-10">
        {/* 1. Header du Tiroir */}
        <div className="p-space-md border-b border-surface-container bg-surface-container-lowest flex flex-col gap-space-xs">
          <div className="flex items-start justify-between gap-space-sm">
            <div>
              <div className="flex items-center gap-space-xs flex-wrap">
                <span
                  className="material-symbols-outlined text-[20px] text-primary"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                  Styliste IA ATELYA
                </span>
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm">
                  Recommandations actives
                </span>
              </div>
              <h2 className="font-headline-md text-headline-md text-on-surface font-bold mt-0.5">
                Remplacer cette pièce
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Sélection de 4 bas harmonisés avec votre chemise lin dorée
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer le tiroir"
              className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors flex items-center justify-center"
            >
              <span className="material-symbols-outlined text-[22px]">close</span>
            </button>
          </div>

          {/* Badge pièce actuelle remplacée */}
          <div className="mt-space-xs p-space-xs px-space-sm rounded-xl bg-surface-container-low border border-surface-container flex items-center justify-between">
            <div className="flex items-center gap-space-sm min-w-0">
              <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-container flex-shrink-0">
                <img alt={currentPiece.title} className="w-full h-full object-cover" src={currentPiece.image} />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                  Pièce initiale à changer
                </span>
                <span className="font-label-md text-label-md text-on-surface font-semibold truncate">
                  {currentPiece.title}
                </span>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <span className="font-label-md text-label-md text-primary font-bold">
                {currentPiece.priceXOF.toLocaleString('fr-FR')} FCFA
              </span>
              <div className="text-outline font-label-sm text-label-sm">
                Taille {currentPiece.size || '34 (L)'}
              </div>
            </div>
          </div>
        </div>

        {/* Bandeau Mode Drag & Drop Visuel (10_ai_stylist_drawer_dragdrop.html) */}
        <div className="px-space-md py-2 bg-gradient-to-r from-primary-container/10 via-secondary-container/20 to-primary-container/10 border-b border-outline-variant/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center font-bold shadow-sm shrink-0">
              <span className="material-symbols-outlined text-[16px]">drag_pan</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-md text-label-md text-on-surface font-bold flex items-center gap-1 flex-wrap">
                Glisser-déposer sur le mannequin
                <span className="px-1.5 py-0.5 rounded-full bg-primary text-on-primary text-[10px]">
                  Instantané
                </span>
              </span>
              <span className="text-[11px] text-on-surface-variant font-medium">
                Testez le rendu en direct sur la silhouette ou cliquez sur Choisir
              </span>
            </div>
          </div>
          {onToggleDragDropMode && (
            <button
              type="button"
              onClick={() => onToggleDragDropMode(!dragDropMode)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-label-sm text-label-sm shadow-sm transition-all shrink-0 ${
                dragDropMode
                  ? 'bg-primary text-on-primary font-bold'
                  : 'bg-surface-container-lowest text-primary hover:bg-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[14px] ${
                  dragDropMode ? 'text-secondary-container' : 'text-secondary'
                }`}
              >
                touch_app
              </span>
              <span>{dragDropMode ? 'Mode Essai Actif' : 'Mode Essai'}</span>
            </button>
          )}
        </div>

        {/* 2. Barre de Filtres Rapides & Contrainte Budgétaire */}
        <div className="px-space-md py-space-sm bg-surface-container-low border-b border-surface-container flex flex-col gap-space-xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">
              Filtrer par budget &amp; style
            </span>
            <span className="font-label-sm text-label-sm text-primary font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">account_balance_wallet</span>
              Plafond restant : +4 000 FCFA
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {[
              { id: 'all' as const, label: 'Toutes (4)' },
              { id: 'same' as const, label: 'Même gamme (~)' },
              { id: 'cheaper' as const, label: 'Moins cher (-2 000 F)' },
              { id: 'lin' as const, label: 'Lin pur' },
              { id: 'prestige' as const, label: 'Prestige (+)' },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setActiveFilter(pill.id)}
                className={
                  activeFilter === pill.id
                    ? 'px-space-sm py-1 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-semibold whitespace-nowrap shadow-sm'
                    : 'px-space-sm py-1 rounded-full bg-surface-container-lowest text-on-surface-variant hover:text-on-surface font-label-sm text-label-sm whitespace-nowrap border border-outline-variant/30'
                }
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Corps défilable : Liste des 4 alternatives vérifiées */}
        <div className="flex-1 overflow-y-auto p-space-md flex flex-col gap-space-md">
          {filteredAlternatives.map((alt) => {
            const isSelected = selectedAltId === alt.id;
            const currentSize = selectedSizes[alt.id] || alt.defaultSize;

            return (
              <div
                key={alt.id}
                draggable
                onDragStart={(e) => handleDragStart(e, alt)}
                onClick={() => setSelectedAltId(alt.id)}
                className={`rounded-2xl p-space-md relative flex flex-col gap-space-sm transition-all cursor-pointer group ${
                  isSelected
                    ? 'border-2 border-primary bg-primary/5 shadow-md ring-2 ring-primary/20'
                    : 'border border-surface-container bg-surface-container-lowest hover:border-outline-variant shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <div
                      className="cursor-grab active:cursor-grabbing p-1 rounded-lg bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors flex items-center gap-0.5"
                      title="Glisser vers le mannequin"
                    >
                      <span className="material-symbols-outlined text-[18px]">drag_indicator</span>
                      <span className="font-label-sm text-label-sm font-bold uppercase tracking-wider text-secondary">
                        Glisser
                      </span>
                    </div>

                    {alt.isStar ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold shadow-sm">
                        <span
                          className="material-symbols-outlined text-[14px]"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                        >
                          star
                        </span>
                        {alt.tag}
                      </span>
                    ) : alt.id === 'alt-soie-lin-ecru' ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary text-on-secondary font-label-sm text-label-sm font-bold">
                        {alt.tag}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold">
                        {alt.tag}
                      </span>
                    )}

                    <span
                      className={`font-label-sm text-label-sm font-bold ${
                        alt.deltaLabel.includes('Économie')
                          ? 'px-2 py-0.5 rounded-full bg-secondary-container/20 text-on-secondary-container'
                          : 'text-secondary'
                      }`}
                    >
                      {alt.deltaLabel}
                    </span>
                  </div>

                  {isSelected ? (
                    <span className="font-label-sm text-label-sm text-primary font-bold flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded-full shadow-sm">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      Silhouette active
                    </span>
                  ) : (
                    <span className="font-body-sm text-body-sm text-primary font-bold">
                      {alt.remainingAfter}
                    </span>
                  )}
                </div>

                <div className="flex gap-space-md items-start">
                  <div className="w-24 h-28 rounded-xl overflow-hidden bg-surface-container-low flex-shrink-0 relative">
                    <img alt={alt.title} className="w-full h-full object-cover" src={alt.image} />
                    <div className="absolute inset-0 bg-primary/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="material-symbols-outlined text-primary text-[24px]">drag_pan</span>
                    </div>
                  </div>
                  <div className="flex flex-col flex-1 min-w-0">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">
                      {alt.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-[14px] text-primary">store</span>
                      {alt.shop}
                    </p>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-headline-sm text-headline-sm text-primary font-bold">
                        {alt.priceXOF.toLocaleString('fr-FR')} FCFA
                      </span>
                      {alt.oldPriceXOF ? (
                        <span className="text-body-sm text-body-sm text-on-surface-variant line-through">
                          {alt.oldPriceXOF.toLocaleString('fr-FR')} FCFA
                        </span>
                      ) : (
                        <span className="text-body-sm text-body-sm text-on-surface-variant">
                          {alt.remainingLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span className="font-label-sm text-label-sm text-on-surface-variant">Taille :</span>
                      {alt.sizes.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSizes((prev) => ({ ...prev, [alt.id]: sz }));
                            setSelectedAltId(alt.id);
                          }}
                          className={
                            currentSize === sz
                              ? 'px-2 py-0.5 rounded text-label-sm bg-primary text-on-primary font-bold ring-2 ring-primary/25'
                              : 'px-2 py-0.5 rounded text-label-sm bg-surface-container text-on-surface font-semibold hover:bg-surface-container-high'
                          }
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {alt.isStar ? (
                  <div className="p-space-xs px-space-sm rounded-lg bg-surface-container-lowest border border-primary/20 text-body-sm text-body-sm text-on-surface flex items-start gap-2">
                    <span className="material-symbols-outlined text-[18px] text-secondary flex-shrink-0 mt-0.5">
                      tips_and_updates
                    </span>
                    <span>
                      <strong>Note ATELYA :</strong> {alt.note}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-space-xs border-t border-surface-container gap-2">
                    <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                      « {alt.note} »
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedAltId(alt.id);
                        onConfirmReplacement({
                          id: alt.id,
                          title: alt.title,
                          shop: alt.shop,
                          priceXOF: alt.priceXOF,
                          image: alt.image,
                          size: currentSize,
                        });
                        onClose();
                      }}
                      className="px-space-md py-1.5 rounded-lg bg-surface-container-low text-primary hover:bg-primary hover:text-on-primary font-label-md text-label-md font-semibold transition-colors flex items-center gap-1 shrink-0"
                    >
                      <span>Choisir</span>
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 4. Sticky Footer avec récapitulatif instantané du pack & confirmation */}
        <div className="p-space-md bg-surface-container-lowest border-t border-surface-container flex flex-col gap-space-sm shadow-xl">
          <div className="flex items-center justify-between bg-surface-container-low px-space-md py-2 rounded-xl">
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                Nouveau Total Tenue Complète
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-headline-md text-headline-md text-primary font-bold">
                  {newTotal.toLocaleString('fr-FR')} FCFA
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant line-through">
                  31 000 FCFA
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary bg-primary-fixed/40 px-2 py-0.5 rounded-full font-bold">
                <span className="material-symbols-outlined text-[14px]">verified</span>Budget respecté
              </span>
              <div className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                Reste : +{remaining.toLocaleString('fr-FR')} FCFA
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-space-xs">
            <button
              type="button"
              onClick={handleConfirm}
              className="w-full sm:flex-1 py-3 px-space-md rounded-xl bg-primary text-on-primary font-label-md text-label-md font-bold shadow-md hover:bg-primary-container transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">check</span>
              <span>Confirmer le remplacement du look</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto py-3 px-space-md rounded-xl bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-label-md text-label-md font-semibold transition-colors"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { STYLIST_REFERENCE_MODELS } from '@/data/stylistReferenceModels';
import { stylistService } from '@/services/stylistService';
import type { GeneratedLook } from '@/types/models';
import { useCart } from '@/context/CartContext';

interface ReferenceModelBoardProps {
  occasion?: string;
  budgetMaxXOF?: number;
  userPrompt?: string;
  gender?: 'homme' | 'femme' | 'mixte';
  onAddLookToast?: (msg: string) => void;
}

export const ReferenceModelBoard: React.FC<ReferenceModelBoardProps> = ({
  occasion = 'Mariage / Grande Cérémonie',
  budgetMaxXOF = 50000,
  userPrompt = '',
  gender = 'homme',
  onAddLookToast,
}) => {
  const { addItem } = useCart();
  const [visualStyleActive, setVisualStyleActive] = useState(true);
  const [selectedModelId, setSelectedModelId] = useState<string>('');
  const [looks, setLooks] = useState<GeneratedLook[]>([]);
  const [activeLookIdx, setActiveLookIdx] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!visualStyleActive) return;
    let cancelled = false;
    setLoading(true);
    stylistService
      .generateLooks({
        gender,
        occasion,
        budgetMaxXOF,
        userMessage: userPrompt,
        visualStyleActive: true,
        referenceModelId: selectedModelId || undefined,
      })
      .then((res) => {
        if (!cancelled) {
          setLooks(res);
          setActiveLookIdx(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [visualStyleActive, gender, occasion, budgetMaxXOF, userPrompt, selectedModelId]);

  const activeLook = looks[activeLookIdx];
  const ref = activeLook?.reference_model;

  const handleAddAllToCart = () => {
    if (!activeLook) return;
    activeLook.items.forEach((item) => {
      addItem({
        productId: item.product.id,
        sellerId: item.product.seller_id,
        sellerName: item.product.seller?.shop_name || 'Boutique SAPÉA',
        name: item.product.name,
        price: item.product.discount_price_xof || item.product.base_price_xof,
        size: item.selected_size,
        color: item.selected_color,
        image: item.product.images[0] || '/logo.svg',
        quantity: 1,
        stockAvailable: 10,
      });
    });
    onAddLookToast?.(
      `${ref?.code || 'Look'} ajouté au panier (${activeLook.total_price.toLocaleString('fr-FR')} XOF) !`
    );
  };

  return (
    <div className="bg-surface-container-lowest rounded-2xl p-space-md sm:p-space-lg shadow-sm border border-outline-variant/20 flex flex-col gap-space-md animate-sapea-fade-up">
      {/* Header + Style Visuel Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[14px]">style</span>
              Style Visuel · Modèles de Référence
            </span>
            {visualStyleActive && ref && (
              <span className="font-label-sm text-label-sm bg-secondary-fixed text-on-secondary-fixed px-2.5 py-0.5 rounded-full font-bold">
                {ref.code} actif
              </span>
            )}
          </div>
          <h3 className="font-headline-md text-headline-md text-on-surface font-bold mt-1">
            Modèles de Référence SAPÉA (10 Silhouettes)
          </h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Lorsque le style visuel est actif, le Styliste IA suit uniquement ces modèles selon votre demande et les produits disponibles en base.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setVisualStyleActive((v) => !v)}
          className={`shrink-0 px-space-md py-2 rounded-lg font-label-md text-label-md font-bold flex items-center gap-2 transition-all active:scale-[0.98] ${
            visualStyleActive
              ? 'bg-primary text-on-primary shadow-sm'
              : 'bg-surface-container text-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {visualStyleActive ? 'visibility' : 'visibility_off'}
          </span>
          {visualStyleActive ? 'Style visuel actif' : 'Activer le style visuel'}
        </button>
      </div>

      {visualStyleActive && (
        <>
          {/* 10 Reference Models Selector Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick={() => setSelectedModelId('')}
              className={`shrink-0 px-3 py-1.5 rounded-full font-label-sm text-label-sm font-bold transition-all ${
                selectedModelId === ''
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              Auto (selon demande)
            </button>
            {STYLIST_REFERENCE_MODELS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModelId(m.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full font-label-sm text-label-sm font-bold transition-all flex items-center gap-1.5 ${
                  selectedModelId === m.id
                    ? 'bg-secondary-container text-on-secondary-container shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
                title={m.title}
              >
                <span>{m.code}</span>
                <span className="hidden md:inline font-normal opacity-85 truncate max-w-[140px]">
                  · {m.title.split(' ')[0]} {m.title.split(' ')[1]}
                </span>
              </button>
            ))}
          </div>

          {/* Tier Switcher if multiple matched looks */}
          {looks.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {looks.map((look, idx) => (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => setActiveLookIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm font-bold transition-all ${
                    idx === activeLookIdx
                      ? 'bg-primary-fixed text-on-primary-fixed ring-1 ring-primary/30'
                      : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {look.tier} · {look.reference_model?.code} ({look.total_price.toLocaleString('fr-FR')} F)
                </button>
              ))}
            </div>
          )}

          {/* Tri-Column Reference Layout (Exact textual copy of the 10 visual boards) */}
          {loading ? (
            <div className="py-10 flex items-center justify-center gap-2 text-primary font-label-md">
              <span className="material-symbols-outlined animate-spin">progress_activity</span>
              <span>Alignement sur le modèle de référence et la base de données...</span>
            </div>
          ) : ref && activeLook ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md bg-surface-container-low/60 rounded-xl p-space-md">
              {/* Colonne Gauche : Pièces vestimentaires */}
              <div className="lg:col-span-4 flex flex-col gap-2">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                  Colonne Gauche · Tenue &amp; Chaussures
                </span>
                {ref.leftPieces.map((piece, i) => (
                  <div
                    key={`${piece.label}-${i}`}
                    className="bg-surface-container-lowest rounded-lg p-2.5 shadow-xs flex flex-col gap-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        {piece.label}
                      </span>
                      <span className="font-label-sm text-label-sm text-secondary font-bold shrink-0">
                        {piece.color}
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{piece.details}</span>
                  </div>
                ))}
              </div>

              {/* Centre : Silhouette de référence + Articles réels correspondants en BDD */}
              <div className="lg:col-span-4 flex flex-col justify-between gap-space-sm bg-surface-container-lowest rounded-xl p-space-md shadow-xs">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary font-bold">
                      {ref.code} · Silhouette Centrale
                    </span>
                    <div className="flex items-center gap-1">
                      {ref.palette.map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          className="w-4 h-4 rounded-full border border-outline-variant/40"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <h4 className="font-headline-sm text-headline-sm text-primary font-bold">{ref.title}</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                    {ref.centerSilhouette}
                  </p>
                </div>

                {/* Matched Real Products from Database */}
                <div className="flex flex-col gap-2 pt-2 border-t border-surface-container">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                    Articles réels associés (Base SAPÉA)
                  </span>
                  {activeLook.items.map((item) => (
                    <Link
                      key={item.product.id}
                      to={`/produit/${item.product.id}`}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                    >
                      <img
                        src={item.product.images[0] || '/logo.svg'}
                        alt={item.product.name}
                        className="w-11 h-11 rounded object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-label-md text-label-md text-on-surface font-bold truncate">
                          {item.product.name}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                          {item.selected_color} • {item.product.seller?.shop_name || 'Boutique SAPÉA'}
                        </p>
                      </div>
                      <span className="font-label-md text-label-md text-primary font-bold shrink-0">
                        {(item.product.discount_price_xof || item.product.base_price_xof).toLocaleString('fr-FR')} F
                      </span>
                    </Link>
                  ))}
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant block">Total tenue</span>
                    <span className="font-headline-sm text-headline-sm text-primary font-bold">
                      {activeLook.total_price.toLocaleString('fr-FR')} XOF
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddAllToCart}
                    className="bg-primary text-on-primary px-space-md py-2 rounded-lg font-label-md text-label-md font-bold hover:bg-primary-container active:scale-[0.98] transition-all flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                    Ajouter ce look
                  </button>
                </div>
              </div>

              {/* Colonne Droite : Accessoires coordonnés */}
              <div className="lg:col-span-4 flex flex-col gap-2">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold">
                  Colonne Droite · Accessoires
                </span>
                {ref.rightAccessories.map((acc, i) => (
                  <div
                    key={`${acc.label}-${i}`}
                    className="bg-surface-container-lowest rounded-lg p-2.5 shadow-xs flex flex-col gap-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label-md text-label-md text-on-surface font-bold">
                        {acc.label}
                      </span>
                      <span className="font-label-sm text-label-sm text-secondary font-bold shrink-0">
                        {acc.color}
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">{acc.details}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

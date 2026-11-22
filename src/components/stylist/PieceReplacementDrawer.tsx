import React from 'react';
import { X, Store, ArrowRight, Sparkles } from 'lucide-react';
import { formatFCFA } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { CURATED_STYLIST_POOL, type CandidateItem } from '@/services/stylistService';

interface PieceReplacementDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentItem: {
    product: {
      id: string;
      name: string;
      images: string[];
      base_price_xof: number;
      seller?: { shop_name: string; commune: string };
    };
    role: 'top' | 'bottom' | 'shoes' | 'accessory';
    selected_size: string;
    selected_color: string;
  };
  gender: 'homme' | 'femme' | 'mixte';
  maxAllowedPrice: number;
  onSelectSubstitute: (substitute: CandidateItem) => void;
}

export const PieceReplacementDrawer: React.FC<PieceReplacementDrawerProps> = ({
  isOpen,
  onClose,
  currentItem,
  gender,
  maxAllowedPrice,
  onSelectSubstitute,
}) => {
  if (!isOpen) return null;

  // Filtrer les pièces alternatives compatibles
  const alternatives = CURATED_STYLIST_POOL.filter((c) => {
    const roleMatch = c.role === currentItem.role;
    const notSelf = c.product.id !== currentItem.product.id;
    const genderMatch = gender === 'mixte' || c.product.gender === gender || c.product.gender === 'mixte';
    return roleMatch && notSelf && genderMatch;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Drawer Header */}
          <div className="p-4 sm:p-6 bg-gradient-to-r from-sapea-teal-dark to-sapea-green-primary text-white flex items-center justify-between">
            <div className="space-y-1">
              <Badge variant="teal" size="sm" className="bg-white/20 text-white border-none gap-1">
                <Sparkles className="w-3 h-3 text-sapea-orange" />
                Substitut Styliste IA
              </Badge>
              <h2 className="text-base sm:text-lg font-heading font-bold">
                Remplacer cette pièce
              </h2>
              <p className="text-xs text-sapea-cream-dim">
                Choisissez une alternative compatible avec votre budget.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 text-white transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Current Piece Being Replaced */}
          <div className="p-4 bg-sapea-cream/50 border-b border-sapea-charcoal-light/10">
            <span className="text-[10px] font-heading font-bold text-sapea-charcoal-muted uppercase tracking-wider block mb-2">
              Pièce actuelle du look :
            </span>
            <div className="flex items-center gap-3 bg-white p-2.5 rounded-sapea border border-sapea-charcoal-light/15">
              <img
                src={currentItem.product.images[0]}
                alt={currentItem.product.name}
                className="w-12 h-14 object-cover rounded bg-sapea-cream flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-heading font-bold text-sapea-charcoal truncate">
                  {currentItem.product.name}
                </h4>
                <p className="text-[11px] font-bold text-sapea-green-primary mt-0.5">
                  {formatFCFA(currentItem.product.base_price_xof)}
                </p>
              </div>
            </div>
          </div>

          {/* Alternatives List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs text-sapea-charcoal-muted">
              <span>{alternatives.length} alternative(s) trouvée(s)</span>
              <span>Plafond : {formatFCFA(maxAllowedPrice)}</span>
            </div>

            {alternatives.map((alt) => {
              const priceDiff = alt.priceXOF - currentItem.product.base_price_xof;
              const isOverBudget = alt.priceXOF > maxAllowedPrice;

              return (
                <div
                  key={alt.product.id}
                  className={`p-3.5 rounded-sapea border transition-all flex gap-3 items-center ${
                    isOverBudget
                      ? 'opacity-50 bg-slate-50 border-slate-200'
                      : 'bg-white hover:border-sapea-teal hover:shadow-sm border-sapea-charcoal-light/20'
                  }`}
                >
                  <img
                    src={alt.product.images[0]}
                    alt={alt.product.name}
                    className="w-16 h-20 object-cover rounded-sapea bg-sapea-cream flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-[10px] text-sapea-charcoal-muted flex items-center gap-1">
                      <Store className="w-3 h-3 text-sapea-orange" />
                      <span>{alt.product.seller?.shop_name}</span> ({alt.product.seller?.commune})
                    </p>
                    <h4 className="font-heading font-semibold text-xs text-sapea-charcoal truncate">
                      {alt.product.name}
                    </h4>
                    <div className="flex items-baseline gap-2">
                      <span className="font-heading font-bold text-xs text-sapea-charcoal">
                        {formatFCFA(alt.priceXOF)}
                      </span>
                      {priceDiff !== 0 && (
                        <span
                          className={`text-[10px] font-bold ${
                            priceDiff > 0 ? 'text-sapea-orange' : 'text-sapea-green-deep'
                          }`}
                        >
                          {priceDiff > 0 ? `+${formatFCFA(priceDiff)}` : `-${formatFCFA(Math.abs(priceDiff))}`}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <Button
                      variant={isOverBudget ? 'outline' : 'teal'}
                      size="sm"
                      disabled={isOverBudget}
                      onClick={() => {
                        onSelectSubstitute(alt);
                        onClose();
                      }}
                      className="text-xs px-2.5"
                    >
                      Choisir
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </div>
                </div>
              );
            })}

            {alternatives.length === 0 && (
              <div className="text-center py-12 text-xs text-sapea-charcoal-muted">
                Aucune autre pièce disponible dans cette catégorie pour le moment.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

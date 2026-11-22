import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShoppingBag, Lock, Unlock, RefreshCw, Check, Store } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatFCFA } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { stylistService, type CandidateItem } from '@/services/stylistService';
import { PieceReplacementDrawer } from '@/components/stylist/PieceReplacementDrawer';
import type { GeneratedLook } from '@/types/models';

export const StylistPage: React.FC = () => {
  const { addItem } = useCart();
  const [occasion, setOccasion] = useState('Travail & Bureau');
  const [budget, setBudget] = useState(30000);
  const [gender, setGender] = useState<'homme' | 'femme' | 'mixte'>('femme');
  const [isGenerating, setIsGenerating] = useState(false);
  const [looks, setLooks] = useState<GeneratedLook[]>([]);
  const [cartSuccessMessage, setCartSuccessMessage] = useState<string | null>(null);

  // State pour le tiroir de remplacement
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeLookId, setActiveLookId] = useState<string | null>(null);
  const [activeItemToReplace, setActiveItemToReplace] = useState<any>(null);

  const occasionsList = [
    'Travail & Bureau',
    'Mariage / Grande Cérémonie',
    'Sortie & Cocktail',
    'Casual Week-end',
    'Culte & Événement Familial',
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    setCartSuccessMessage(null);

    try {
      const generated = await stylistService.generateLooks({
        gender,
        occasion,
        budgetMaxXOF: budget,
      });
      setLooks(generated);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleItemLock = (lookId: string, productId: string) => {
    setLooks((prev) =>
      prev.map((look) => {
        if (look.id !== lookId) return look;
        return {
          ...look,
          items: look.items.map((item) => {
            if (item.product.id !== productId) return item;
            return { ...item, is_locked: !item.is_locked };
          }),
        };
      })
    );
  };

  const openReplaceDrawer = (lookId: string, item: any) => {
    setActiveLookId(lookId);
    setActiveItemToReplace(item);
    setDrawerOpen(true);
  };

  const handleSubstituteSelected = (substitute: CandidateItem) => {
    if (!activeLookId || !activeItemToReplace) return;

    setLooks((prev) =>
      prev.map((look) => {
        if (look.id !== activeLookId) return look;

        const updatedItems = look.items.map((item) => {
          if (item.product.id !== activeItemToReplace.product.id) return item;
          return {
            product: substitute.product,
            role: substitute.role,
            is_locked: false,
            selected_size: substitute.selectedSize,
            selected_color: substitute.selectedColor,
          };
        });

        const newTotalPrice = updatedItems.reduce((sum, i) => sum + i.product.base_price_xof, 0);

        return {
          ...look,
          items: updatedItems,
          total_price: newTotalPrice,
          budget_delta: budget - newTotalPrice,
        };
      })
    );
  };

  const handleAddLookToCart = (look: GeneratedLook) => {
    look.items.forEach((item) => {
      addItem({
        productId: item.product.id,
        sellerId: item.product.seller_id,
        sellerName: item.product.seller?.shop_name || 'Marchand SAPÉA',
        name: item.product.name,
        price: item.product.base_price_xof,
        size: item.selected_size,
        color: item.selected_color,
        image: item.product.images[0],
        quantity: 1,
        stockAvailable: 5,
      });
    });

    setCartSuccessMessage(`Les ${look.items.length} articles du palier ${look.tier} ont été ajoutés au panier !`);
    setTimeout(() => setCartSuccessMessage(null), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header ATELYA */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <Badge variant="teal" size="md" className="gap-1.5 py-1 px-3">
          <Sparkles className="w-3.5 h-3.5 text-sapea-teal" />
          Moteur Styliste IA ATELYA
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-sapea-charcoal">
          Ton Styliste Personnel à Abidjan
        </h1>
        <p className="text-sm sm:text-base text-sapea-charcoal-muted">
          Indiquez votre événement et votre budget en FCFA. ATELYA compose 3 tenues issues exclusivement des créateurs et marchands réels vérifiés.
        </p>
      </div>

      {/* Interactive Form */}
      <Card className="max-w-2xl mx-auto p-6 sm:p-8 bg-white border border-sapea-teal/30 shadow-sapea-float space-y-6">
        <div>
          <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-2">Pour qui ?</label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Femme', value: 'femme' },
              { label: 'Homme', value: 'homme' },
            ].map((g) => (
              <button
                key={g.value}
                onClick={() => setGender(g.value as any)}
                className={`py-2.5 px-4 rounded-sapea text-xs font-heading font-bold border transition-all ${
                  gender === g.value
                    ? 'bg-sapea-teal text-white border-sapea-teal shadow-sm'
                    : 'border-sapea-charcoal-light/25 text-sapea-charcoal hover:bg-sapea-cream'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-2">Quelle est l’occasion ?</label>
          <div className="flex flex-wrap gap-2">
            {occasionsList.map((occ) => (
              <button
                key={occ}
                onClick={() => setOccasion(occ)}
                className={`text-xs px-3 py-2 rounded-full border transition-all ${
                  occasion === occ
                    ? 'bg-sapea-green-primary text-white border-sapea-green-primary font-bold shadow-xs'
                    : 'border-sapea-charcoal-light/25 text-sapea-charcoal hover:bg-sapea-cream'
                }`}
              >
                {occ}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-heading font-bold text-sapea-charcoal">Budget maximum :</span>
            <span className="font-extrabold text-base text-sapea-green-primary">{formatFCFA(budget)}</span>
          </div>
          <input
            type="range"
            min="15000"
            max="100000"
            step="5000"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-sapea-teal"
          />
          <div className="flex justify-between text-[10px] text-sapea-charcoal-muted mt-1">
            <span>15 000 FCFA</span>
            <span>50 000 FCFA</span>
            <span>100 000 FCFA</span>
          </div>
        </div>

        <Button
          variant="teal"
          size="lg"
          onClick={handleGenerate}
          isLoading={isGenerating}
          className="w-full font-heading font-bold shadow-md"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Générer mes 3 Looks Personnalisés
        </Button>
      </Card>

      {/* Cart Feedback Toast */}
      {cartSuccessMessage && (
        <div className="max-w-2xl mx-auto p-4 bg-sapea-green-surface text-sapea-green-deep rounded-sapea text-xs font-heading font-bold flex items-center justify-between border border-sapea-green-light shadow-md animate-fade-in">
          <div className="flex items-center gap-2">
            <Check className="w-5 h-5 text-sapea-green-primary" />
            <span>{cartSuccessMessage}</span>
          </div>
          <Link to="/panier" className="underline ml-4">
            Voir le panier
          </Link>
        </div>
      )}

      {/* Generated Looks Results (Essentiel, Équilibré, Signature) */}
      {looks.length > 0 && (
        <section className="space-y-8 pt-4 animate-fade-in">
          <div className="text-center">
            <h2 className="text-2xl font-heading font-bold text-sapea-charcoal">
              Tenues Sélectionnées pour « {occasion} »
            </h2>
            <p className="text-xs text-sapea-charcoal-muted mt-1">
              Composition stricte sans invention : chaque pièce est en stock réel auprès des boutiques d'Abidjan.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {looks.map((look) => {
              const isEquilibre = look.tier === 'ÉQUILIBRÉ';
              return (
                <Card
                  key={look.id}
                  className={`p-6 bg-white space-y-5 transition-all ${
                    isEquilibre
                      ? 'border-2 border-sapea-teal shadow-sapea-float'
                      : 'border border-sapea-charcoal-light/15'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <Badge variant={isEquilibre ? 'teal' : look.tier === 'SIGNATURE' ? 'orange' : 'green'} size="sm">
                      PALIER {look.tier} {isEquilibre && '★'}
                    </Badge>
                    <span className="text-xs font-bold text-sapea-green-deep">
                      Économie : {formatFCFA(look.budget_delta)}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-heading font-bold text-base text-sapea-charcoal">
                      {look.title}
                    </h3>
                    <p className="text-xs text-sapea-charcoal-muted italic mt-1 leading-relaxed">
                      « {look.stylist_rationale} »
                    </p>
                  </div>

                  {/* Garment Items in this look */}
                  <div className="space-y-3 pt-2 border-t border-sapea-charcoal-light/10">
                    {look.items.map((item) => (
                      <div
                        key={item.product.id}
                        className="flex gap-3 items-center p-2.5 rounded-sapea bg-sapea-cream/40 border border-sapea-charcoal-light/10"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-14 h-16 object-cover rounded bg-white flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-bold text-xs text-sapea-charcoal truncate">
                            {item.product.name}
                          </p>
                          <p className="text-[10px] text-sapea-charcoal-muted flex items-center gap-1 mt-0.5">
                            <Store className="w-3 h-3 text-sapea-orange" />
                            <span>{item.product.seller?.shop_name}</span> ({item.product.seller?.commune})
                          </p>
                          <p className="font-heading font-bold text-xs text-sapea-green-primary mt-1">
                            {formatFCFA(item.product.base_price_xof)}
                          </p>
                        </div>

                        <div className="flex flex-col gap-1 items-end">
                          <button
                            onClick={() => toggleItemLock(look.id, item.product.id)}
                            className="p-1 text-sapea-charcoal-muted hover:text-sapea-charcoal"
                            title={item.is_locked ? 'Article verrouillé' : 'Verrouiller cet article'}
                          >
                            {item.is_locked ? (
                              <Lock className="w-3.5 h-3.5 text-sapea-green-primary" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {!item.is_locked && (
                            <button
                              onClick={() => openReplaceDrawer(look.id, item)}
                              className="text-[10px] font-heading font-semibold text-sapea-teal hover:underline flex items-center gap-0.5"
                            >
                              <RefreshCw className="w-2.5 h-2.5" /> Changer
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total & Action */}
                  <div className="pt-3 border-t border-sapea-charcoal-light/10 space-y-3">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-heading font-semibold text-sapea-charcoal-muted">
                        Total Tenue Complète :
                      </span>
                      <span className="font-heading font-extrabold text-lg text-sapea-charcoal">
                        {formatFCFA(look.total_price)}
                      </span>
                    </div>

                    <Button
                      variant={isEquilibre ? 'teal' : 'primary'}
                      size="md"
                      onClick={() => handleAddLookToCart(look)}
                      className="w-full text-xs font-heading font-bold shadow-sm"
                    >
                      <ShoppingBag className="w-4 h-4 mr-1.5" />
                      Ajouter les {look.items.length} pièces au panier
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Piece Replacement Drawer Slide-over */}
      {activeItemToReplace && (
        <PieceReplacementDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          currentItem={activeItemToReplace}
          gender={gender}
          maxAllowedPrice={budget}
          onSelectSubstitute={handleSubstituteSelected}
        />
      )}
    </div>
  );
};

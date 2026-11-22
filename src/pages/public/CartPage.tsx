import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Store, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatFCFA } from '@/lib/utils';

export const CartPage: React.FC = () => {
  const { items, itemsBySeller, removeItem, updateQuantity, totalAmountXOF, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-8 sm:p-12 rounded-sapea-card shadow-sm border border-sapea-charcoal-light/15 space-y-4">
          <div className="w-16 h-16 bg-sapea-cream rounded-full flex items-center justify-center mx-auto text-sapea-green-primary">
            🛍️
          </div>
          <h1 className="text-xl sm:text-2xl font-heading font-bold text-sapea-charcoal">
            Votre panier est vide
          </h1>
          <p className="text-xs sm:text-sm text-sapea-charcoal-muted max-w-sm mx-auto">
            Découvrez les sélections de nos marchands d'Abidjan et laissez-vous tenter par la mode ivoirienne.
          </p>
          <div className="pt-4">
            <Link to="/catalogue">
              <Button variant="primary">Explorer le Catalogue</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sellerIds = Object.keys(itemsBySeller);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-sapea-charcoal">
            Mon Panier ({items.length} article{items.length > 1 ? 's' : ''})
          </h1>
          <p className="text-xs sm:text-sm text-sapea-charcoal-muted mt-1">
            Les commandes contenant plusieurs marchands sont automatiquement séparées en sous-commandes indépendantes.
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-600 hover:underline font-heading font-semibold"
        >
          Vider le panier
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sub-Orders List by Seller */}
        <div className="lg:col-span-8 space-y-6">
          {sellerIds.map((sellerId) => {
            const sellerItems = itemsBySeller[sellerId];
            const sellerName = sellerItems[0]?.sellerName || 'Marchand SAPÉA';
            const sellerTotal = sellerItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

            return (
              <Card key={sellerId} className="p-4 sm:p-6 bg-white space-y-4">
                {/* Seller Header */}
                <div className="flex items-center justify-between pb-3 border-b border-sapea-charcoal-light/10">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-sapea-orange" />
                    <span className="font-heading font-bold text-sm text-sapea-charcoal">
                      Boutique : {sellerName}
                    </span>
                  </div>
                  <span className="text-xs font-heading font-semibold text-sapea-green-deep bg-sapea-green-surface px-2.5 py-0.5 rounded-full">
                    Sous-total : {formatFCFA(sellerTotal)}
                  </span>
                </div>

                {/* Items in this sub-order */}
                <div className="divide-y divide-sapea-charcoal-light/10">
                  {sellerItems.map((item) => (
                    <div key={`${item.productId}-${item.size}`} className="py-3 flex gap-4 items-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-20 object-cover rounded-sapea bg-sapea-cream"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-heading font-semibold text-xs sm:text-sm text-sapea-charcoal truncate">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-sapea-charcoal-muted mt-0.5">
                          Taille : <strong>{item.size}</strong> {item.color && `• Couleur : ${item.color}`}
                        </p>
                        <p className="font-heading font-bold text-xs sm:text-sm text-sapea-green-primary mt-1">
                          {formatFCFA(item.price)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center border border-sapea-charcoal-light/20 rounded-sapea text-xs">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                            className="px-2 py-1 hover:bg-sapea-cream"
                          >
                            -
                          </button>
                          <span className="px-2 font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                            className="px-2 py-1 hover:bg-sapea-cream"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId, item.variantId)}
                          className="p-1.5 text-red-500 hover:text-red-700"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Order Summary Checkout Card */}
        <div className="lg:col-span-4 bg-white p-6 rounded-sapea-card border border-sapea-charcoal-light/15 shadow-sapea-card space-y-5">
          <h2 className="font-heading font-bold text-base text-sapea-charcoal pb-3 border-b border-sapea-charcoal-light/10">
            Récapitulatif de Commande
          </h2>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-sapea-charcoal-muted">Sous-total articles :</span>
              <span className="font-bold text-sapea-charcoal">{formatFCFA(totalAmountXOF)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sapea-charcoal-muted">Nombre de sous-commandes :</span>
              <span className="font-bold text-sapea-orange">{sellerIds.length} vendeur(s)</span>
            </div>
            <div className="flex justify-between text-sapea-charcoal-muted">
              <span>Livraison estimée :</span>
              <span className="text-sapea-green-deep font-semibold">Calculée à la validation</span>
            </div>
          </div>

          <div className="pt-3 border-t border-sapea-charcoal-light/10 flex justify-between items-baseline">
            <span className="font-heading font-bold text-sm text-sapea-charcoal">Total Articles :</span>
            <span className="font-heading font-extrabold text-xl text-sapea-green-primary">
              {formatFCFA(totalAmountXOF)}
            </span>
          </div>

          <Link to="/checkout" className="block">
            <Button variant="primary" size="lg" className="w-full shadow-md">
              Passer la commande
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>

          <div className="pt-3 border-t border-sapea-charcoal-light/10 space-y-2 text-[11px] text-sapea-charcoal-muted">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sapea-green-primary flex-shrink-0" />
              <span>Règlement direct à chaque marchand (Wave ou Cash)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

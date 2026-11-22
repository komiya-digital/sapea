import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Truck, ArrowRight, Store, ArrowLeft } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatFCFA } from '@/lib/utils';
import { ABIDJAN_COMMUNES } from '@/lib/constants';
import { orderService } from '@/services/orderService';

export const CheckoutPage: React.FC = () => {
  const { items, itemsBySeller, totalAmountXOF, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [commune, setCommune] = useState('Cocody');
  const [addressDetails, setAddressDetails] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'wave' | 'orange_money' | 'cash_on_delivery'>('wave');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <Card className="p-8 bg-white space-y-4">
          <p className="font-heading font-bold text-base text-sapea-charcoal">Votre panier est vide.</p>
          <Link to="/catalogue">
            <Button variant="primary">Retourner au catalogue</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const sellerIds = Object.keys(itemsBySeller);
  const deliveryFeePerSeller = 1500;
  const totalDeliveryFees = sellerIds.length * deliveryFeePerSeller;
  const grandTotalXOF = totalAmountXOF + totalDeliveryFees;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const { order, error } = await orderService.createOrder({
        buyerId: user?.id,
        delivery: {
          fullName,
          phone,
          commune,
          addressDetails,
          notes: deliveryNotes,
        },
        paymentMethod,
        items,
      });

      if (error || !order) {
        setErrorMsg(error?.message || 'Erreur lors de la validation de commande.');
        setIsSubmitting(false);
        return;
      }

      clearCart();
      navigate(`/commande/${order.id}/confirmation`);
    } catch {
      setErrorMsg('Une erreur inattendue est survenue.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <Link
        to="/panier"
        className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-sapea-charcoal-muted hover:text-sapea-green-primary transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Modifier le panier
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-sapea-charcoal">
            Finalisation de Commande
          </h1>
          <p className="text-xs sm:text-sm text-sapea-charcoal-muted mt-1">
            Vos articles seront préparés et expédiés directement par chaque atelier d'Abidjan.
          </p>
        </div>
        <Badge variant="green" size="md">
          Paiement direct sécurisé
        </Badge>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 text-red-700 rounded-sapea text-xs font-heading font-bold border border-red-200">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Delivery & Payment Details */}
        <div className="lg:col-span-7 space-y-6">
          {/* Section 1 : Adresse de Livraison Abidjan */}
          <Card className="p-6 bg-white border border-sapea-charcoal-light/15 shadow-sapea-card space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-sapea-charcoal-light/10">
              <Truck className="w-5 h-5 text-sapea-green-primary" />
              <h2 className="font-heading font-bold text-sm text-sapea-charcoal">
                1. Coordonnées de Livraison (Abidjan)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                  Nom et Prénoms du destinataire *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex : Koffi Amenan Marie"
                  className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
                />
              </div>

              <div>
                <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                  Numéro WhatsApp / Téléphone de contact *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+225 07 00 00 00 00"
                  className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                  Commune d'Abidjan *
                </label>
                <select
                  value={commune}
                  onChange={(e) => setCommune(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
                >
                  {ABIDJAN_COMMUNES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                  Quartier & Précisions géographiques *
                </label>
                <input
                  type="text"
                  required
                  value={addressDetails}
                  onChange={(e) => setAddressDetails(e.target.value)}
                  placeholder="Ex : Angré 8e Tranche, Carrefour Duncan"
                  className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-1">
                Instructions pour le coursier (Optionnel)
              </label>
              <input
                type="text"
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Ex : Immeuble beige 2e étage, portail bleu, appeler à l'arrivée"
                className="w-full text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/40 focus:bg-white focus:outline-none focus:border-sapea-green-primary"
              />
            </div>
          </Card>

          {/* Section 2 : Mode de Règlement Direct */}
          <Card className="p-6 bg-white border border-sapea-charcoal-light/15 shadow-sapea-card space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-sapea-charcoal-light/10">
              <ShieldCheck className="w-5 h-5 text-sapea-green-primary" />
              <h2 className="font-heading font-bold text-sm text-sapea-charcoal">
                2. Mode de Règlement Direct au Vendeur
              </h2>
            </div>

            <div className="space-y-3">
              {/* Option 1: Wave */}
              <label
                className={`flex items-start gap-3 p-4 rounded-sapea border cursor-pointer transition-all ${
                  paymentMethod === 'wave'
                    ? 'border-sapea-wave-blue bg-sapea-wave-bg/30 ring-1 ring-sapea-wave-blue'
                    : 'border-sapea-charcoal-light/20 hover:bg-sapea-cream/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="wave"
                  checked={paymentMethod === 'wave'}
                  onChange={() => setPaymentMethod('wave')}
                  className="mt-1 accent-sapea-wave-blue"
                />
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-sm text-sapea-charcoal">
                      Wave Direct (Recommandé)
                    </span>
                    <span className="bg-sapea-wave-blue text-white font-bold text-[10px] px-2 py-0.5 rounded">
                      0 FCFA de frais
                    </span>
                  </div>
                  <p className="text-sapea-charcoal-muted mt-1 leading-relaxed">
                    Règlement instantané via votre application Wave. Vous recevrez le lien de paiement direct ou le QR code du commerçant à l'étape suivante.
                  </p>
                </div>
              </label>

              {/* Option 2: Orange Money / MTN Moov */}
              <label
                className={`flex items-start gap-3 p-4 rounded-sapea border cursor-pointer transition-all ${
                  paymentMethod === 'orange_money'
                    ? 'border-sapea-orange bg-sapea-orange-light/30 ring-1 ring-sapea-orange'
                    : 'border-sapea-charcoal-light/20 hover:bg-sapea-cream/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="orange_money"
                  checked={paymentMethod === 'orange_money'}
                  onChange={() => setPaymentMethod('orange_money')}
                  className="mt-1 accent-sapea-orange"
                />
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-sm text-sapea-charcoal">
                      Orange Money / MTN Moov
                    </span>
                  </div>
                  <p className="text-sapea-charcoal-muted mt-1 leading-relaxed">
                    Transfert direct vers le numéro marchand certifié avec confirmation instantanée par SMS.
                  </p>
                </div>
              </label>

              {/* Option 3: Cash à la livraison */}
              <label
                className={`flex items-start gap-3 p-4 rounded-sapea border cursor-pointer transition-all ${
                  paymentMethod === 'cash_on_delivery'
                    ? 'border-sapea-green-primary bg-sapea-green-surface/40 ring-1 ring-sapea-green-primary'
                    : 'border-sapea-charcoal-light/20 hover:bg-sapea-cream/40'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cash_on_delivery"
                  checked={paymentMethod === 'cash_on_delivery'}
                  onChange={() => setPaymentMethod('cash_on_delivery')}
                  className="mt-1 accent-sapea-green-primary"
                />
                <div className="flex-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-heading font-bold text-sm text-sapea-charcoal">
                      Paiement en Espèces à la Livraison
                    </span>
                  </div>
                  <p className="text-sapea-charcoal-muted mt-1 leading-relaxed">
                    Réglez directement le coursier en espèces lors de la remise en main propre de votre commande.
                  </p>
                </div>
              </label>
            </div>
          </Card>
        </div>

        {/* Right Column: Order Summary & Multi-Vendor Split */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-6 bg-white border border-sapea-charcoal-light/15 shadow-sapea-card space-y-4">
            <h2 className="font-heading font-bold text-base text-sapea-charcoal pb-3 border-b border-sapea-charcoal-light/10">
              Détail des Sous-Commandes ({sellerIds.length} Marchand{sellerIds.length > 1 ? 's' : ''})
            </h2>

            {/* List by seller */}
            <div className="space-y-3">
              {sellerIds.map((sellerId) => {
                const sellerItems = itemsBySeller[sellerId];
                const sellerName = sellerItems[0]?.sellerName || 'Marchand';
                const subTotal = sellerItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

                return (
                  <div key={sellerId} className="p-3 bg-sapea-cream/50 rounded-sapea border border-sapea-charcoal-light/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-bold text-xs text-sapea-charcoal flex items-center gap-1.5">
                        <Store className="w-3.5 h-3.5 text-sapea-orange" />
                        {sellerName}
                      </span>
                      <span className="font-heading font-bold text-xs text-sapea-green-primary">
                        {formatFCFA(subTotal + deliveryFeePerSeller)}
                      </span>
                    </div>

                    <div className="text-[11px] text-sapea-charcoal-muted space-y-0.5">
                      <div className="flex justify-between">
                        <span>Articles ({sellerItems.length}) :</span>
                        <span>{formatFCFA(subTotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Livraison coursier Abidjan :</span>
                        <span>{formatFCFA(deliveryFeePerSeller)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total Recap */}
            <div className="pt-3 border-t border-sapea-charcoal-light/10 space-y-1.5 text-xs">
              <div className="flex justify-between text-sapea-charcoal-muted">
                <span>Total articles :</span>
                <span className="font-bold text-sapea-charcoal">{formatFCFA(totalAmountXOF)}</span>
              </div>
              <div className="flex justify-between text-sapea-charcoal-muted">
                <span>Total livraisons ({sellerIds.length} course{sellerIds.length > 1 ? 's' : ''}) :</span>
                <span className="font-bold text-sapea-charcoal">{formatFCFA(totalDeliveryFees)}</span>
              </div>
              <div className="pt-2 border-t border-sapea-charcoal-light/10 flex justify-between items-baseline">
                <span className="font-heading font-bold text-sm text-sapea-charcoal">Montant Global à Régler :</span>
                <span className="font-heading font-extrabold text-xl text-sapea-green-primary">
                  {formatFCFA(grandTotalXOF)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full font-heading font-bold text-sm shadow-md mt-4"
            >
              Confirmer ma Commande
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <p className="text-[10px] text-sapea-charcoal-muted text-center pt-1">
              En confirmant, vos sous-commandes sont transmises aux marchands pour préparation immédiate.
            </p>
          </Card>
        </div>
      </form>
    </div>
  );
};

import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Store,
  Phone,
  ShoppingBag,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { formatFCFA } from '@/lib/utils';
import { orderService } from '@/services/orderService';

export const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const order = id ? orderService.getOrderById(id) : null;

  const orderData = order || {
    id: id || 'ord-sample',
    total_amount_xof: 31500,
    payment_method: 'wave',
    delivery_address: {
      fullName: 'Koffi Amenan Marie',
      phone: '+225 07 00 00 00 00',
      commune: 'Cocody',
      details: 'Angré 8e Tranche, Carrefour Duncan',
    },
    sub_orders: [
      {
        id: 'sub-1',
        seller: {
          shop_name: 'Atelier Kaba Créations',
          phone_business: '+225 07 48 00 11 22',
          commune: 'Cocody',
        },
        eligible_amount_xof: 14500,
        delivery_fee_xof: 1500,
        total_amount_xof: 16000,
        items: [
          {
            product_name: 'Chemise en Lin Épurée — Coupe Abidjanaise',
            variant_size: 'M',
            variant_color: 'Blanc Cassé',
            quantity: 1,
            unit_price_xof: 14500,
          },
        ],
      },
      {
        id: 'sub-2',
        seller: {
          shop_name: 'Boutique Le Dandy',
          phone_business: '+225 05 12 34 56 78',
          commune: 'Treichville',
        },
        eligible_amount_xof: 14000,
        delivery_fee_xof: 1500,
        total_amount_xof: 15500,
        items: [
          {
            product_name: 'Pantalon Tailleur Cargo Sable',
            variant_size: '40',
            variant_color: 'Sable',
            quantity: 1,
            unit_price_xof: 14000,
          },
        ],
      },
    ],
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">

      {/* Bannière de succès */}
      <div className="bg-white rounded-2xl border-2 border-[#0B5D3B]/25 shadow-md p-8 text-center space-y-3">
        <div className="w-16 h-16 bg-[#0B5D3B]/10 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10 text-[#0B5D3B]" />
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#0B5D3B]/10 text-[#0B5D3B] border border-[#0B5D3B]/20">
          Commande enregistrée avec succès
        </span>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1F1F] font-serif">
          Félicitations pour votre achat sur SAPÉA !
        </h1>

        <p className="text-xs sm:text-sm text-stone-500 max-w-lg mx-auto">
          Référence :{' '}
          <strong className="font-mono text-[#1F1F1F]">{orderData.id}</strong>.{' '}
          Vos {orderData.sub_orders?.length || 1} sous-commande(s) ont été transmises aux ateliers partenaires.
        </p>
      </div>

      {/* Sous-commandes par marchand */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg text-[#1F1F1F] font-serif">
            Vos sous-commandes par boutique
          </h2>
          <span className="text-xs text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
            Règlement direct chez chaque vendeur
          </span>
        </div>

        {orderData.sub_orders?.map((sub, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm"
          >
            {/* En-tête boutique */}
            <div className="bg-[#F8F6F1] px-5 py-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#F7931E]/10 text-[#F7931E]">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#1F1F1F]">
                    {sub.seller?.shop_name}
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Commune : <strong className="text-stone-700">{sub.seller?.commune}</strong> — WhatsApp :{' '}
                    <strong className="text-stone-700">{sub.seller?.phone_business}</strong>
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="block text-xs text-stone-500">Montant à payer à ce marchand</span>
                <span className="font-extrabold text-lg text-[#0B5D3B] font-serif">
                  {formatFCFA(sub.total_amount_xof)}
                </span>
              </div>
            </div>

            {/* Articles */}
            <div className="p-5 space-y-2 text-xs text-stone-700">
              {sub.items?.map((item: any, itemIdx: number) => (
                <div key={itemIdx} className="flex justify-between items-center py-1.5 border-b border-stone-100 last:border-0">
                  <span>
                    {item.quantity}× {item.product_name}{' '}
                    <span className="text-stone-400">({item.variant_size} · {item.variant_color})</span>
                  </span>
                  <span className="font-semibold">
                    {formatFCFA(item.unit_price_xof * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-stone-500 pt-1">
                <span>Frais de coursier Abidjan :</span>
                <span>{formatFCFA(sub.delivery_fee_xof)}</span>
              </div>
            </div>

            {/* Action paiement */}
            <div className="bg-stone-50 px-5 py-4 border-t border-stone-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-stone-600">
                <ShieldCheck className="w-4 h-4 text-[#0B5D3B]" />
                <span>
                  Payez via <strong>Wave</strong> ou <strong>Orange Money</strong>, ou à la remise
                </span>
              </div>
              <a
                href={`https://wa.me/${(sub.seller?.phone_business || '').replace(/[^\d]/g, '')}?text=Bonjour%20${encodeURIComponent(sub.seller?.shop_name || '')},%20je%20viens%20de%20passer%20la%20commande%20${orderData.id}%20sur%20SAP%C3%89A.`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 px-3 py-2 rounded-xl transition"
              >
                <Phone className="w-3.5 h-3.5" />
                Coordonner sur WhatsApp
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Adresse de livraison */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 space-y-2 text-xs shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <MapPin className="w-4 h-4 text-[#0B5D3B]" />
          <h4 className="font-bold text-sm text-[#1F1F1F]">Adresse de livraison</h4>
        </div>
        <p className="text-stone-600">
          Destinataire :{' '}
          <strong className="text-stone-900">{orderData.delivery_address.fullName}</strong>{' '}
          ({orderData.delivery_address.phone})
        </p>
        <p className="text-stone-600">
          Commune :{' '}
          <strong className="text-stone-900">{orderData.delivery_address.commune}</strong> —{' '}
          {orderData.delivery_address.details}
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
        <Link
          to="/mes-commandes"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0B5D3B] hover:bg-[#08482E] text-white font-semibold rounded-xl transition text-sm"
        >
          Suivi de mes commandes
        </Link>
        <Link
          to="/catalogue"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F8F6F1] hover:bg-[#EDE9E0] text-[#0B5D3B] font-semibold border border-[#0B5D3B]/20 rounded-xl transition text-sm"
        >
          Continuer mes achats
          <ShoppingBag className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle2, Clock, AlertCircle, Phone, ArrowRight, Store } from 'lucide-react';
import { formatFCFA } from '@/lib/utils';
import type { Order, SubOrderStatus } from '@/types/models';

export const OrderTrackingPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Récupérer les commandes enregistrées dans le localStorage du client
    const loaded: Order[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('sapea_order_')) {
        try {
          const val = localStorage.getItem(key);
          if (val) {
            loaded.push(JSON.parse(val));
          }
        } catch {
          // ignore parsing error
        }
      }
    }
    // Trier par date décroissante
    loaded.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setOrders(loaded);
    setLoading(false);
  }, []);

  const getStatusBadge = (status: SubOrderStatus) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" /> Livré
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            <Truck className="w-3.5 h-3.5" /> En cours de livraison
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" /> Confirmé par la boutique
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <AlertCircle className="w-3.5 h-3.5" /> Annulé
          </span>
        );
      case 'pending_confirmation':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
            <Clock className="w-3.5 h-3.5" /> En attente de confirmation
          </span>
        );
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1F1F] font-serif">
          Suivi de mes commandes
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Chaque boutique prépare et expédie ses créations directement à votre adresse à Abidjan.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0B5D3B] mx-auto mb-4"></div>
          <p className="text-stone-500 text-sm">Chargement de votre historique...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center shadow-sm">
          <Package className="w-16 h-16 text-stone-300 mx-auto mb-4" />
          <h2 className="text-lg font-bold text-stone-900 mb-2">Aucune commande enregistrée pour l'instant</h2>
          <p className="text-stone-500 text-sm max-w-md mx-auto mb-6">
            Découvrez nos créateurs ivoiriens ou demandez conseil à ATELYA, votre styliste IA personnelle.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/catalogue"
              className="inline-flex items-center justify-center px-6 py-3 bg-[#0B5D3B] hover:bg-[#08482E] text-white font-medium rounded-xl transition"
            >
              Découvrir le catalogue
            </Link>
            <Link
              to="/styliste-ia"
              className="inline-flex items-center justify-center px-6 py-3 bg-[#F8F6F1] hover:bg-[#F2EFE8] text-[#0B5D3B] font-semibold border border-[#0B5D3B]/20 rounded-xl transition"
            >
              Essayer le styliste IA
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:border-stone-300 transition"
            >
              {/* Entête de commande globale */}
              <div className="bg-[#F8F6F1] px-6 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold bg-white text-stone-800 px-2.5 py-1 rounded border border-stone-200">
                      Réf : {order.id}
                    </span>
                    <span className="text-xs text-stone-500">
                      {new Date(order.created_at).toLocaleDateString('fr-CI', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="text-xs text-stone-600 mt-1">
                    Livraison : <strong className="text-stone-900">{order.delivery_address?.commune}</strong> ({order.delivery_address?.fullName})
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-stone-500">Montant total (articles + livraisons)</div>
                  <div className="text-lg font-bold text-[#0B5D3B] font-serif">
                    {formatFCFA(order.total_amount_xof)}
                  </div>
                </div>
              </div>

              {/* Sous-commandes découpées par vendeur (Order Splitting) */}
              <div className="p-6 divide-y divide-stone-100">
                {order.sub_orders?.map((subOrder) => (
                  <div key={subOrder.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Store className="w-5 h-5 text-[#0B5D3B]" />
                        <h3 className="font-bold text-stone-900 text-sm">
                          Boutique : {subOrder.seller?.shop_name || 'Marchand Partenaire'}
                        </h3>
                        <span className="text-xs text-stone-400">({subOrder.seller?.commune || 'Abidjan'})</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {getStatusBadge(subOrder.status)}
                        <a
                          href={`https://wa.me/${(subOrder.seller?.phone_business || '2250700000000').replace(/[^0-9]/g, '')}?text=Bonjour%2C%20je%20suis%20le%20client%20de%20la%20commande%20SAPEA%20${subOrder.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold rounded-lg transition"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Contacter
                        </a>
                      </div>
                    </div>

                    {/* Liste des articles du vendeur */}
                    <div className="space-y-3 mb-3">
                      {subOrder.items?.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 bg-stone-50/70 p-3 rounded-xl">
                          <img
                            src={item.product_image || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200'}
                            alt={item.product_name}
                            className="w-14 h-14 rounded-lg object-cover border border-stone-200"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-stone-900 truncate">
                              {item.product_name}
                            </h4>
                            <div className="text-xs text-stone-500 mt-0.5">
                              Taille : <span className="font-medium text-stone-700">{item.variant_size}</span> • Couleur : <span className="font-medium text-stone-700">{item.variant_color}</span> • Qté : <span className="font-medium text-stone-700">{item.quantity}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-stone-900">
                              {formatFCFA(item.total_price_xof)}
                            </div>
                            <div className="text-[11px] text-stone-400">
                              {formatFCFA(item.unit_price_xof)} / unité
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Frais et expédition */}
                    <div className="flex justify-between items-center text-xs text-stone-600 bg-stone-100/60 px-4 py-2.5 rounded-lg">
                      <div>
                        Articles : <strong>{formatFCFA(subOrder.eligible_amount_xof)}</strong> + Livraison dédiée : <strong>{formatFCFA(subOrder.delivery_fee_xof)}</strong>
                      </div>
                      <div className="text-right font-medium text-stone-900">
                        Sous-total boutique : {formatFCFA(subOrder.total_amount_xof)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pied de carte avec lien de confirmation */}
              <div className="bg-stone-50 px-6 py-3 border-t border-stone-100 flex justify-between items-center text-xs text-stone-500">
                <span>Paiement direct au vendeur (Wave / Orange Money / Espèces)</span>
                <Link
                  to={`/commande/${order.id}/confirmation`}
                  className="font-medium text-[#0B5D3B] hover:underline inline-flex items-center gap-1"
                >
                  Voir les instructions de règlement <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

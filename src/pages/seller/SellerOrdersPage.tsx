import React, { useState } from 'react';
import { Package, Truck, CheckCircle2, Clock, Phone, AlertCircle } from 'lucide-react';
import { formatFCFA, calculateCommission } from '@/lib/utils';
import type { SubOrder, SubOrderStatus } from '@/types/models';

export const SellerOrdersPage: React.FC = () => {
  // Liste de sous-commandes de test/mock pour l'espace marchand
  const [subOrders, setSubOrders] = useState<SubOrder[]>([
    {
      id: 'sub-ord-2026-001',
      order_id: 'ord-100234',
      seller_id: 'seller-current',
      seller: {
        id: 'seller-current',
        user_id: 'u-1',
        shop_name: 'Atelier Kente & Soie',
        shop_slug: 'atelier-kente-soie',
        commune: 'Cocody',
        phone_business: '+225 07 48 90 12 34',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      eligible_amount_xof: 25000,
      delivery_fee_xof: 1500,
      total_amount_xof: 26500,
      commission_amount_xof: calculateCommission(25000), // 3000 FCFA (12%)
      status: 'pending_confirmation',
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      items: [
        {
          id: 'item-1',
          sub_order_id: 'sub-ord-2026-001',
          product_id: 'p-1',
          product_name: 'Chemise Lin Ivoire Brodée',
          variant_size: 'L',
          variant_color: 'Blanc Écru',
          unit_price_xof: 25000,
          quantity: 1,
          total_price_xof: 25000,
          product_image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400',
        },
      ],
    },
    {
      id: 'sub-ord-2026-002',
      order_id: 'ord-100189',
      seller_id: 'seller-current',
      eligible_amount_xof: 45000,
      delivery_fee_xof: 1500,
      total_amount_xof: 46500,
      commission_amount_xof: calculateCommission(45000), // 5400 FCFA (12%)
      status: 'confirmed',
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      items: [
        {
          id: 'item-2',
          sub_order_id: 'sub-ord-2026-002',
          product_id: 'p-2',
          product_name: 'Robe Wax Évasée Soleil',
          variant_size: 'M',
          variant_color: 'Ocre & Indigo',
          unit_price_xof: 45000,
          quantity: 1,
          total_price_xof: 45000,
          product_image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400',
        },
      ],
    },
    {
      id: 'sub-ord-2026-003',
      order_id: 'ord-100112',
      seller_id: 'seller-current',
      eligible_amount_xof: 18000,
      delivery_fee_xof: 1500,
      total_amount_xof: 19500,
      commission_amount_xof: calculateCommission(18000),
      status: 'delivered',
      created_at: new Date(Date.now() - 3600000 * 72).toISOString(),
      items: [
        {
          id: 'item-3',
          sub_order_id: 'sub-ord-2026-003',
          product_id: 'p-3',
          product_name: 'Pochette Cuir Artisanal Abidjan',
          variant_size: 'Unique',
          variant_color: 'Cognac',
          unit_price_xof: 18000,
          quantity: 1,
          total_price_xof: 18000,
          product_image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400',
        },
      ],
    },
  ]);

  const [filter, setFilter] = useState<'all' | SubOrderStatus>('all');
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleUpdateStatus = (subOrderId: string, newStatus: SubOrderStatus) => {
    setSubOrders((prev) =>
      prev.map((so) => (so.id === subOrderId ? { ...so, status: newStatus } : so))
    );

    if (newStatus === 'confirmed') {
      setActionSuccess(`Commande ${subOrderId} confirmée ! La commission de 12% a été réservée sur votre solde.`);
    } else if (newStatus === 'shipped') {
      setActionSuccess(`Commande ${subOrderId} déclarée expédiée auprès de votre coursier.`);
    } else if (newStatus === 'delivered') {
      setActionSuccess(`Commande ${subOrderId} finalisée avec succès.`);
    }
    setTimeout(() => setActionSuccess(null), 5000);
  };

  const filteredOrders = subOrders.filter((so) => {
    if (filter === 'all') return true;
    return so.status === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-stone-900 font-serif">Commandes de ma boutique</h1>
          <p className="text-sm text-stone-600 mt-1">
            Gérez vos expéditions, contactez vos clients et confirmez la remise aux coursiers.
          </p>
        </div>

        {/* Filtres de statut */}
        <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl text-xs font-semibold overflow-x-auto">
          {(['all', 'pending_confirmation', 'confirmed', 'shipped', 'delivered'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition ${
                filter === tab ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {tab === 'all' && 'Toutes'}
              {tab === 'pending_confirmation' && 'À confirmer'}
              {tab === 'confirmed' && 'En préparation'}
              {tab === 'shipped' && 'En cours de coursier'}
              {tab === 'delivered' && 'Livrées'}
            </button>
          ))}
        </div>
      </div>

      {actionSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2 text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Bannière rappel règle métier financière */}
      <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold">Rappel des règles de commissionnement SAPÉA :</strong>
          <p className="mt-0.5 text-amber-800">
            La commission de 12% est appliquée uniquement sur les articles hors frais de livraison.
            Lors de la confirmation de la commande, la commission correspondante est <strong>réservée</strong> sur votre portefeuille prépayé.
            Vous recevez l'intégralité du paiement directement du client via Wave, Orange Money ou à la livraison.
          </p>
        </div>
      </div>

      {/* Liste des commandes */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-stone-500">
            <Package className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <p className="font-medium text-stone-800">Aucune commande trouvée pour ce filtre.</p>
          </div>
        ) : (
          filteredOrders.map((so) => (
            <div
              key={so.id}
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-bold bg-[#F8F6F1] text-stone-800 px-2.5 py-1 rounded border border-stone-200">
                    Sous-commande : {so.id}
                  </span>
                  <span className="text-xs text-stone-500">
                    {new Date(so.created_at).toLocaleString('fr-CI', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-500">Statut :</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      so.status === 'delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : so.status === 'shipped'
                        ? 'bg-blue-100 text-blue-800'
                        : so.status === 'confirmed'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {so.status === 'pending_confirmation' && <Clock className="w-3.5 h-3.5" />}
                    {so.status === 'confirmed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {so.status === 'shipped' && <Truck className="w-3.5 h-3.5" />}
                    {so.status === 'delivered' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {so.status === 'pending_confirmation' && 'En attente de confirmation'}
                    {so.status === 'confirmed' && 'Confirmée (en préparation)'}
                    {so.status === 'shipped' && 'Expédiée avec coursier'}
                    {so.status === 'delivered' && 'Livrée au client'}
                  </span>
                </div>
              </div>

              {/* Articles inclus */}
              <div className="space-y-2">
                {so.items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 bg-[#F8F6F1]/50 p-3 rounded-xl">
                    <img
                      src={item.product_image || 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=100'}
                      alt={item.product_name}
                      className="w-12 h-12 object-cover rounded-lg border border-stone-200"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-stone-900 text-sm truncate">{item.product_name}</div>
                      <div className="text-xs text-stone-500">
                        Taille : <span className="font-medium text-stone-700">{item.variant_size}</span> • Couleur : <span className="font-medium text-stone-700">{item.variant_color}</span> • Quantité : <span className="font-medium text-stone-700">{item.quantity}</span>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-stone-900">
                      {formatFCFA(item.total_price_xof)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Récapitulatif financier et commission */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-3 rounded-xl text-xs">
                <div>
                  <span className="text-stone-500 block">Articles vendus</span>
                  <span className="font-bold text-stone-800 text-sm">{formatFCFA(so.eligible_amount_xof)}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Frais livraison coursier</span>
                  <span className="font-bold text-stone-800 text-sm">{formatFCFA(so.delivery_fee_xof)}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Total payé par le client</span>
                  <span className="font-bold text-[#0B5D3B] text-sm">{formatFCFA(so.total_amount_xof)}</span>
                </div>
                <div>
                  <span className="text-stone-500 block">Commission SAPÉA (12%)</span>
                  <span className="font-bold text-amber-700 text-sm">{formatFCFA(so.commission_amount_xof)}</span>
                </div>
              </div>

              {/* Actions de gestion vendeur */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href="tel:+2250700000000"
                  className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900 font-medium"
                >
                  <Phone className="w-4 h-4 text-stone-400" />
                  Appeler le client
                </a>

                <div className="flex items-center gap-2">
                  {so.status === 'pending_confirmation' && (
                    <button
                      onClick={() => handleUpdateStatus(so.id, 'confirmed')}
                      className="px-4 py-2 bg-[#0B5D3B] hover:bg-[#08482E] text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirmer la commande (réserver commission)
                    </button>
                  )}

                  {so.status === 'confirmed' && (
                    <button
                      onClick={() => handleUpdateStatus(so.id, 'shipped')}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
                    >
                      <Truck className="w-4 h-4" />
                      Remis au coursier (Expédier)
                    </button>
                  )}

                  {so.status === 'shipped' && (
                    <button
                      onClick={() => handleUpdateStatus(so.id, 'delivered')}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Marquer Livré
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

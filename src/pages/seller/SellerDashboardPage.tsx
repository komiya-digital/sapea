import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  STITCH_VENDOR_AVATAR,
  STITCH_VENDOR_CATALOG,
  STITCH_VENDOR_ORDERS,
} from '@/data/stitchMockData';

export const SellerDashboardPage: React.FC = () => {
  const [catalogFilter, setCatalogFilter] = useState<'all' | 'online' | 'review'>('all');
  const [readyOrders, setReadyOrders] = useState<Record<string, boolean>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const filteredCatalog = STITCH_VENDOR_CATALOG.filter((item) => {
    if (catalogFilter === 'online') return item.status === 'En ligne';
    if (catalogFilter === 'review') return item.status !== 'En ligne';
    return true;
  });

  return (
    <div className="flex flex-col w-full bg-surface min-h-screen">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-primary text-on-primary px-space-md py-3 rounded-xl shadow-xl flex items-center gap-space-sm">
          <span className="material-symbols-outlined text-tertiary-fixed text-[20px]">check_circle</span>
          <span className="font-label-md text-label-md font-bold">{toastMsg}</span>
        </div>
      )}

      {/* Vendor Header Hero Banner */}
      <div className="relative w-full bg-surface-container-low px-margin-mobile sm:px-margin py-space-lg overflow-hidden">
        <div className="absolute -right-20 -bottom-24 w-96 h-96 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="absolute -left-12 -top-12 w-64 h-64 rounded-full bg-secondary-container/10 blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-space-md relative z-10">
          <div className="flex items-center gap-space-md">
            <div className="relative">
              <img
                className="w-20 h-20 md:w-24 md:h-24 rounded-2xl object-cover shadow-md"
                alt="Artisan et créateur ivoirien à Cocody Abidjan"
                src={STITCH_VENDOR_AVATAR}
              />
              <div className="absolute -bottom-1 -right-1 bg-primary text-on-primary rounded-full p-1 shadow-sm flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[16px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-space-xs">
                <span className="font-headline-md text-headline-md text-primary font-bold">
                  Atelier Kente &amp; Soie
                </span>
                <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed-variant px-2.5 py-0.5 rounded-full font-label-sm text-label-sm">
                  <span
                    className="material-symbols-outlined text-[14px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                  Vendeur Certifié SAPÉA
                </span>
              </div>
              <span className="font-body-md text-body-md text-on-surface-variant flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[16px] text-outline">location_on</span>
                Cocody Angré, 8ème Tranche • ID Boutique: #CI-SAP-0842
              </span>
              <div className="flex items-center gap-space-sm mt-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-on-surface font-label-md text-label-md">
                  <span
                    className="material-symbols-outlined text-[16px] text-secondary-container"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    star
                  </span>
                  4.9/5
                </span>
                <span className="text-on-surface-variant font-body-sm text-body-sm">
                  (94 avis clients certifiés)
                </span>
                <span className="font-body-sm text-body-sm text-outline">•</span>
                <span className="inline-flex items-center gap-1 text-primary font-label-sm text-label-sm bg-surface-container px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
                  Boutique Ouverte
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm w-full md:w-auto">
            <Link
              to="/boutique/maison-wax-traditions"
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 bg-surface-container-lowest text-primary font-label-md text-label-md px-space-md py-2.5 rounded-lg shadow-sm hover:shadow transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              Aperçu public
            </Link>
            <Link
              to="/vendeur/produits/nouveau"
              className="flex-1 md:flex-initial inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-label-md text-label-md px-space-md py-2.5 rounded-lg shadow-sm hover:bg-primary-container transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              Nouveau produit
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-margin-mobile sm:px-margin py-space-lg w-full flex flex-col gap-space-xl">
        {/* Business Rules Strip */}
        <div className="w-full bg-surface-container-lowest rounded-2xl p-space-md shadow-sm">
          <div className="flex items-center justify-between pb-space-sm flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">policy</span>
              <span className="font-label-md text-label-md text-on-surface tracking-wide uppercase">
                Engagements &amp; Règles Commerciales SAPÉA
              </span>
            </div>
            <span className="font-body-sm text-body-sm text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded-md">
              Contrat Partenaire v3.2
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md pt-space-xs">
            <div className="flex items-start gap-space-sm p-space-sm rounded-xl bg-surface-container-low">
              <div className="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]">percent</span>
              </div>
              <div>
                <p className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  12% Commission Fixe
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Transparente, sans abonnement mensuel ni frais masqués sur vos ventes.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-space-sm p-space-sm rounded-xl bg-surface-container-low">
              <div className="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
              </div>
              <div>
                <p className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Paiement Wave Hebdomadaire
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Virement direct et automatique chaque lundi matin sur votre compte Wave Business.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-space-sm p-space-sm rounded-xl bg-surface-container-low">
              <div className="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm flex-shrink-0">
                <span className="material-symbols-outlined text-[20px]">timer</span>
              </div>
              <div>
                <p className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Validation SAPÉA en 24h
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Contrôle qualité de chaque article par notre équipe locale avant mise en ligne.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
          <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">Ventes du mois</span>
              <span className="w-8 h-8 rounded-lg bg-primary-fixed/50 text-on-primary-fixed-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">payments</span>
              </span>
            </div>
            <div className="my-space-sm">
              <span className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
                485 000 <span className="text-headline-sm font-normal text-on-surface-variant">XOF</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-label-sm text-label-sm text-surface-tint">
              <span className="material-symbols-outlined text-[16px]">trending_up</span>
              <span>+18% par rapport au mois dernier</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Commandes à expédier
              </span>
              <span className="w-8 h-8 rounded-lg bg-secondary-container/20 text-on-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">local_shipping</span>
              </span>
            </div>
            <div className="my-space-sm flex items-baseline gap-2">
              <span className="font-headline-lg text-headline-lg text-secondary font-bold">6</span>
              <span className="font-body-md text-body-md text-on-surface-variant">en attente de coursier</span>
            </div>
            <div className="flex items-center gap-1.5 font-label-sm text-label-sm text-secondary">
              <span className="material-symbols-outlined text-[16px]">schedule</span>
              <span>Abidjan Express (délai &lt; 4h)</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">Catalogue actif</span>
              <span className="w-8 h-8 rounded-lg bg-surface-container-high text-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">checkroom</span>
              </span>
            </div>
            <div className="my-space-sm flex items-baseline gap-2">
              <span className="font-headline-lg text-headline-lg text-on-surface font-bold">24</span>
              <span className="font-body-md text-body-md text-on-surface-variant">articles créés</span>
            </div>
            <div className="flex items-center gap-2 font-label-sm text-label-sm">
              <span className="text-surface-tint font-bold">22 validés</span>
              <span className="text-outline">•</span>
              <span className="text-secondary font-bold">2 en revue</span>
            </div>
          </div>

          <div className="bg-surface-container-lowest p-space-md rounded-2xl shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Satisfaction clients
              </span>
              <span className="w-8 h-8 rounded-lg bg-tertiary-fixed/50 text-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">thumb_up</span>
              </span>
            </div>
            <div className="my-space-sm flex items-baseline gap-2">
              <span className="font-headline-lg text-headline-lg text-on-surface font-bold">
                4.9<span className="text-headline-sm font-normal text-on-surface-variant">/5</span>
              </span>
              <span className="font-body-md text-body-md text-on-surface-variant">Score qualité</span>
            </div>
            <div className="flex items-center gap-1.5 font-label-sm text-label-sm text-surface-tint">
              <span className="material-symbols-outlined text-[16px]">verified</span>
              <span>94 avis vérifiés ivoiriens</span>
            </div>
          </div>
        </div>

        {/* AI Stylist Spotlight Banner */}
        <div className="relative w-full rounded-2xl bg-gradient-to-r from-primary via-primary-container to-tertiary p-space-lg text-on-primary shadow-md overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md">
            <div className="flex items-start gap-space-md">
              <div className="w-12 h-12 rounded-xl bg-on-primary/15 backdrop-blur flex items-center justify-center flex-shrink-0">
                <span
                  className="material-symbols-outlined text-[28px] text-tertiary-fixed"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  auto_awesome
                </span>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Recommandation Styliste IA
                  </span>
                  <span className="text-on-primary-container font-body-sm text-body-sm">Cette semaine</span>
                </div>
                <p className="font-headline-md text-headline-md font-bold mt-1 text-on-primary">
                  L&apos;IA SAPÉA a suggéré vos chemises en lin dans 142 tenues complètes !
                </p>
                <p className="font-body-md text-body-md text-on-primary/80 mt-1 max-w-2xl">
                  Forte demande pour les ensembles masculins chics à Abidjan pour les cérémonies du week-end. L&apos;IA conseille d&apos;associer vos tuniques Kente avec des pantalons blancs en lin pour maximiser vos ventes croisées.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-space-sm w-full sm:w-auto">
              <Link
                to="/styliste-ia/tenues"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-on-primary text-primary font-label-md text-label-md px-space-md py-2.5 rounded-lg shadow hover:bg-surface-container-lowest transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">psychology</span>
                Voir les analyses de style
              </Link>
            </div>
          </div>
        </div>

        {/* Main Section: Orders & Quick Delivery */}
        <div className="flex flex-col gap-space-md">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-space-xs">
              <span className="w-2.5 h-6 bg-secondary-container rounded-full" />
              <span className="font-headline-md text-headline-md text-on-surface font-bold">
                Dernières commandes à traiter
              </span>
              <span className="font-label-sm text-label-sm bg-secondary-container/20 text-on-secondary-container px-2 py-0.5 rounded-full font-bold">
                6 urgentes
              </span>
            </div>
            <Link
              to="/vendeur/commandes"
              className="font-label-md text-label-md text-primary hover:underline flex items-center gap-1"
            >
              Voir tout l&apos;historique
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-space-sm">
            {STITCH_VENDOR_ORDERS.map((order) => {
              const isMarkedReady = !!readyOrders[order.id];
              return (
                <div
                  key={order.id}
                  className="bg-surface-container-lowest rounded-2xl p-space-md shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-space-md"
                >
                  <div className="flex items-center gap-space-md min-w-0">
                    <img
                      className="w-16 h-20 rounded-xl object-cover flex-shrink-0"
                      alt={order.title}
                      src={order.image}
                    />
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-headline-sm text-headline-sm font-bold text-on-surface truncate">
                          Commande #{order.id}
                        </span>
                        <span
                          className={`font-label-sm text-label-sm px-2 py-0.5 rounded-full font-bold ${
                            isMarkedReady || order.statusStyle === 'primary'
                              ? 'bg-primary-fixed text-on-primary-fixed-variant'
                              : 'bg-secondary-container/20 text-on-secondary-container'
                          }`}
                        >
                          {isMarkedReady ? 'Prête pour enlèvement' : order.status}
                        </span>
                      </div>
                      <p className="font-body-md text-body-md text-on-surface-variant truncate">
                        {order.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-y-1 gap-x-space-md text-on-surface-variant font-body-sm text-body-sm mt-1">
                        <span className="flex items-center gap-1 text-primary font-medium">
                          <span className="material-symbols-outlined text-[16px]">check_circle</span>
                          {order.paymentNote}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-outline">
                            {order.timeIcon}
                          </span>
                          {order.timeNote}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-space-md w-full lg:w-auto border-t lg:border-t-0 pt-space-sm lg:pt-0 border-surface-container">
                    <div className="bg-surface-container-low p-space-sm rounded-xl flex items-center gap-space-sm">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          order.courierIcon === 'hourglass_empty'
                            ? 'bg-surface-variant text-on-surface-variant'
                            : 'bg-primary-container text-on-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px]">{order.courierIcon}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-label-sm text-label-sm text-on-surface font-bold">
                          {order.courierTitle}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {order.courierDetail}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-space-xs w-full sm:w-auto">
                      {order.actionable ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setReadyOrders((prev) => ({ ...prev, [order.id]: true }));
                              showToast(`Commande #${order.id} marquée prête pour le coursier SAPÉA.`);
                            }}
                            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 font-label-md text-label-md px-space-md py-2 rounded-lg transition-all ${
                              isMarkedReady
                                ? 'bg-primary-fixed text-on-primary-fixed-variant font-bold'
                                : 'bg-primary text-on-primary hover:bg-primary-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">task_alt</span>
                            {isMarkedReady ? 'Prêt ✓' : 'Colis Prêt'}
                          </button>
                          {order.id === 'SAP-9402' && (
                            <button
                              type="button"
                              onClick={() => showToast(`Bordereau #${order.id} prêt pour impression.`)}
                              className="p-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                              title="Imprimer le bordereau"
                            >
                              <span className="material-symbols-outlined text-[20px]">print</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-3 py-2 rounded-lg">
                            {order.pickupBadge}
                          </span>
                          <button
                            type="button"
                            onClick={() => showToast(`Suivi en direct du coursier pour #${order.id}`)}
                            className="p-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface-variant"
                            title="Détails du suivi"
                          >
                            <span className="material-symbols-outlined text-[20px]">share_location</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section: Mes Articles / Product Management */}
        <div className="flex flex-col gap-space-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
            <div className="flex items-center gap-space-xs">
              <span className="w-2.5 h-6 bg-primary rounded-full" />
              <span className="font-headline-md text-headline-md text-on-surface font-bold">
                Mes Articles au Catalogue
              </span>
              <span className="font-body-md text-body-md text-on-surface-variant">(24 articles au total)</span>
            </div>
            <div className="flex items-center gap-space-sm flex-wrap">
              <div className="flex items-center bg-surface-container-low rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setCatalogFilter('all')}
                  className={
                    catalogFilter === 'all'
                      ? 'px-3 py-1 text-label-sm font-label-sm bg-surface-container-lowest text-primary rounded-md shadow-sm font-bold'
                      : 'px-3 py-1 text-label-sm font-label-sm text-on-surface-variant hover:text-on-surface'
                  }
                >
                  Tous (24)
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogFilter('online')}
                  className={
                    catalogFilter === 'online'
                      ? 'px-3 py-1 text-label-sm font-label-sm bg-surface-container-lowest text-primary rounded-md shadow-sm font-bold'
                      : 'px-3 py-1 text-label-sm font-label-sm text-on-surface-variant hover:text-on-surface'
                  }
                >
                  En ligne (22)
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogFilter('review')}
                  className={
                    catalogFilter === 'review'
                      ? 'px-3 py-1 text-label-sm font-label-sm bg-surface-container-lowest text-primary rounded-md shadow-sm font-bold flex items-center gap-1'
                      : 'px-3 py-1 text-label-sm font-label-sm text-on-surface-variant hover:text-on-surface flex items-center gap-1'
                  }
                >
                  En revue
                  <span className="w-2 h-2 rounded-full bg-secondary-container" />
                </button>
              </div>
              <Link
                to="/vendeur/produits/nouveau"
                className="inline-flex items-center gap-1.5 bg-primary text-on-primary font-label-md text-label-md px-space-md py-2 rounded-lg shadow-sm hover:bg-primary-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                Ajouter un nouveau produit
              </Link>
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
            {filteredCatalog.map((item) => {
              const isOnline = item.status === 'En ligne';
              return (
                <div
                  key={item.id}
                  className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm flex flex-col group hover:shadow-md transition-all"
                >
                  <div className="relative w-full aspect-[4/5] overflow-hidden bg-surface-container">
                    <img
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        !isOnline ? 'opacity-90' : ''
                      }`}
                      alt={item.name}
                      src={item.image}
                    />
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
                      {isOnline ? (
                        <>
                          <span className="inline-flex items-center gap-1 font-label-sm text-label-sm bg-primary text-on-primary px-2 py-0.5 rounded-full font-bold shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed" />
                            En ligne
                          </span>
                          {item.aiBadge && (
                            <span className="inline-flex items-center gap-1 font-label-sm text-label-sm bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-bold shadow-sm">
                              <span className="material-symbols-outlined text-[12px]">auto_awesome</span>
                              {item.aiBadge}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full font-bold shadow-sm">
                          <span className="material-symbols-outlined text-[12px]">hourglass_top</span>
                          {item.status}
                        </span>
                      )}
                    </div>

                    {typeof item.stock === 'number' && (
                      <div className="absolute top-2.5 right-2.5">
                        <span className="bg-surface-container-lowest/90 backdrop-blur text-on-surface font-label-sm text-label-sm px-2 py-0.5 rounded-md font-bold">
                          Stock : {item.stock}
                        </span>
                      </div>
                    )}

                    {item.reviewNote && (
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-surface-container-lowest/95 backdrop-blur p-2 rounded-xl text-center shadow-sm">
                        <p className="font-label-sm text-label-sm text-secondary font-bold">{item.reviewNote}</p>
                      </div>
                    )}
                  </div>

                  <div className="p-space-sm flex flex-col justify-between flex-1">
                    <div>
                      <p className="font-headline-sm text-headline-sm text-on-surface font-semibold truncate">
                        {item.name}
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">{item.meta}</p>
                    </div>
                    <div className="mt-space-sm pt-space-xs border-t border-surface-container flex items-center justify-between">
                      <div>
                        <span
                          className={`font-headline-sm text-headline-sm font-bold ${
                            isOnline ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {item.priceXOF.toLocaleString('fr-FR')} XOF
                        </span>
                        <span className="block font-label-sm text-label-sm text-on-surface-variant">
                          {isOnline ? 'Net vendeur' : 'Net estimé'} : {item.netXOF.toLocaleString('fr-FR')} XOF
                        </span>
                      </div>
                      <Link
                        to="/vendeur/produits"
                        className="p-1.5 text-on-surface-variant hover:text-primary rounded-lg hover:bg-surface-container transition-colors"
                        title="Modifier"
                      >
                        <span className="material-symbols-outlined text-[20px]">edit</span>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Two-column Bottom Section: Wave Payout Schedule & WhatsApp Seller Support */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-lg">
          {/* Wave Payout Summary */}
          <div className="lg:col-span-2 bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-space-sm border-b border-surface-container flex-wrap gap-2">
                <div className="flex items-center gap-space-xs">
                  <span className="material-symbols-outlined text-primary text-[22px]">payments</span>
                  <span className="font-headline-sm text-headline-sm font-bold text-on-surface">
                    Prochain Versement Wave Hebdomadaire
                  </span>
                </div>
                <span className="font-label-sm text-label-sm bg-primary-fixed text-on-primary-fixed-variant px-2.5 py-1 rounded-full font-bold">
                  Lundi 27 Octobre • 08h00
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md my-space-md">
                <div className="p-space-sm rounded-xl bg-surface-container-low">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Total brut semaine</span>
                  <p className="font-headline-md text-headline-md text-on-surface font-bold mt-1">
                    210 000 XOF
                  </p>
                  <span className="font-label-sm text-label-sm text-outline">7 commandes livrées</span>
                </div>
                <div className="p-space-sm rounded-xl bg-surface-container-low">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Commission SAPÉA (12%)
                  </span>
                  <p className="font-headline-md text-headline-md text-secondary font-bold mt-1">
                    - 25 200 XOF
                  </p>
                  <span className="font-label-sm text-label-sm text-outline">Frais techniques inclus</span>
                </div>
                <div className="p-space-sm rounded-xl bg-primary-container text-on-primary">
                  <span className="font-body-sm text-body-sm text-on-primary/80">Net à recevoir Wave</span>
                  <p className="font-headline-md text-headline-md text-on-primary font-bold mt-1">
                    184 800 XOF
                  </p>
                  <span className="font-label-sm text-label-sm text-tertiary-fixed font-bold">
                    Sans frais de retrait
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-on-surface-variant font-body-sm text-body-sm bg-surface-container-low p-space-sm rounded-xl">
                <span className="material-symbols-outlined text-primary text-[20px]">phone_iphone</span>
                <span>
                  Numéro Wave enregistré pour le virement :{' '}
                  <strong className="text-on-surface">+225 07 59 14 XX XX (Atelier Kente &amp; Soie)</strong>
                </span>
              </div>
            </div>

            <div className="mt-space-md pt-space-sm border-t border-surface-container flex items-center justify-between flex-wrap gap-2">
              <Link
                to="/vendeur/portefeuille"
                className="font-label-md text-label-md text-primary hover:underline"
              >
                Télécharger le récapitulatif comptable (PDF)
              </Link>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Calculé automatiquement par SAPÉA Finance
              </span>
            </div>
          </div>

          {/* Support & Helpdesk WhatsApp CI */}
          <div className="bg-surface-container-lowest rounded-2xl p-space-lg shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-space-sm">
                <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center flex-shrink-0">
                  <span className="material-symbols-outlined text-[22px]">support_agent</span>
                </div>
                <div>
                  <p className="font-headline-sm text-headline-sm font-bold text-on-surface">
                    Aide &amp; Accompagnement
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">Équipe Vendeurs Abidjan</p>
                </div>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant my-space-sm">
                Besoin d&apos;aide pour le shooting photo de vos nouvelles créations, un problème de coursier ou une question sur vos reversements Wave ?
              </p>
              <div className="flex flex-col gap-space-xs mt-space-sm">
                <div className="flex items-center gap-2 text-on-surface font-body-sm text-body-sm">
                  <span className="material-symbols-outlined text-[18px] text-primary">schedule</span>
                  <span>Disponibles du Lundi au Samedi, 8h - 19h</span>
                </div>
                <div className="flex items-center gap-2 text-on-surface font-body-sm text-body-sm">
                  <span className="material-symbols-outlined text-[18px] text-primary">location_city</span>
                  <span>Hub Vendeurs SAPÉA : Cocody Danga</span>
                </div>
              </div>
            </div>

            <div className="pt-space-md mt-space-md border-t border-surface-container flex flex-col gap-space-xs">
              <a
                className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-label-md text-label-md py-3 rounded-xl shadow-sm hover:bg-primary-container transition-all"
                href="https://wa.me/2250700000000"
                rel="noopener noreferrer"
                target="_blank"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
                Contacter le Support WhatsApp (+225)
              </a>
              <Link
                to="/vendeur/portefeuille"
                className="w-full inline-flex items-center justify-center gap-2 bg-surface-container-low text-on-surface font-label-md text-label-md py-2.5 rounded-xl hover:bg-surface-container transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">menu_book</span>
                Guide du Vendeur SAPÉA
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

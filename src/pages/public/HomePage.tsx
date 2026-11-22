import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck, Truck, Zap, Store } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatFCFA } from '@/lib/utils';

export const HomePage: React.FC = () => {
  // Exemple de catégories en vedette
  const categories = [
    { name: 'Mode Femme', link: '/catalogue?gender=femme', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80', count: '140+ articles' },
    { name: 'Mode Homme', link: '/catalogue?gender=homme', image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80', count: '95+ articles' },
    { name: 'Créateurs Locaux', link: '/catalogue?category=createurs', image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=600&auto=format&fit=crop&q=80', count: 'Boutiques certifiées' },
    { name: 'Marché d’Adjamé & Treichville', link: '/boutiques', image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80', count: 'Prix directs marché' },
  ];

  // Articles populaires avec vrais prix FCFA
  const featuredProducts = [
    {
      id: 'prod-1',
      name: 'Chemise en Lin Épurée — Coupe Abidjanaise',
      price: 14500,
      oldPrice: 18000,
      sellerName: 'Atelier Kaba Créations',
      commune: 'Cocody',
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
      tag: 'Créateur Local',
      isNew: true,
    },
    {
      id: 'prod-2',
      name: 'Ensemble Wax Contemporain Baoulé',
      price: 24000,
      oldPrice: 28000,
      sellerName: 'Élégance Ivoirienne',
      commune: 'Adjamé',
      image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&auto=format&fit=crop&q=80',
      tag: '-15% Promo',
      isNew: false,
    },
    {
      id: 'prod-3',
      name: 'Pantalon Tailleur Cargo Sable',
      price: 12500,
      oldPrice: null,
      sellerName: 'Boutique Le Dandy',
      commune: 'Treichville',
      image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80',
      tag: 'Tendance',
      isNew: true,
    },
    {
      id: 'prod-4',
      name: 'Robe Fluide Soleil Soirée Riviera',
      price: 19500,
      oldPrice: 25000,
      sellerName: 'Maison Sika',
      commune: 'Marcory',
      image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80',
      tag: 'Coup de Cœur',
      isNew: false,
    },
  ];

  const budgetPills = [
    { label: 'Moins de 10 000 FCFA', max: 10000 },
    { label: '10 000 à 25 000 FCFA', max: 25000 },
    { label: '25 000 à 50 000 FCFA', max: 50000 },
    { label: 'Pièces Signature', max: 100000 },
  ];

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-sapea-green-deep via-sapea-green-primary to-sapea-teal-dark text-white py-12 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="orange" className="font-heading uppercase tracking-wider text-[11px] py-1 px-3">
              Marketplace Ivoirienne Authentique
            </Badge>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-heading font-extrabold leading-tight tracking-tight">
              La mode à ton budget, <br />
              <span className="text-sapea-orange">l'élégance de chez nous.</span>
            </h1>

            <p className="text-base sm:text-lg text-sapea-cream/90 max-w-xl font-body leading-relaxed">
              Achète directement auprès des meilleurs créateurs et boutiques d'Abidjan. 
              Paiement instantané par <strong>Wave</strong>, livraisons fiables et conseils de style sur mesure.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/catalogue">
                <Button variant="secondary" size="lg" className="shadow-lg">
                  Explorer la Collection
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/styliste-ia">
                <Button variant="teal" size="lg" className="shadow-lg border border-sapea-teal-light/40">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Styliste IA ATELYA
                </Button>
              </Link>
            </div>

            {/* Quick Filter by Budget */}
            <div className="pt-4">
              <p className="text-xs font-heading font-semibold text-sapea-cream/80 mb-2">Filtrer par budget :</p>
              <div className="flex flex-wrap gap-2">
                {budgetPills.map((b) => (
                  <Link
                    key={b.label}
                    to={`/catalogue?maxPrice=${b.max}`}
                    className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-full border border-white/20 transition-all font-heading"
                  >
                    {b.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none rounded-sapea-card overflow-hidden shadow-2xl border-4 border-white/20">
              <img
                src="https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&auto=format&fit=crop&q=80"
                alt="Mode ivoirienne SAPÉA"
                className="w-full h-80 sm:h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
                <div className="text-white space-y-1">
                  <Badge variant="teal" size="sm">Conseil Styliste ATELYA</Badge>
                  <p className="text-sm font-heading font-bold">Look du week-end : Lin léger & Wax sobre</p>
                  <p className="text-xs text-sapea-cream-dim">Disponible chez les marchands de Treichville</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reassurance Bar */}
        <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/15 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-heading">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-full bg-white/10"><Zap className="w-4 h-4 text-sapea-orange" /></div>
            <div><p className="font-bold">Paiement Direct</p><p className="text-white/70 text-[11px]">Wave & Mobile Money</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-full bg-white/10"><ShieldCheck className="w-4 h-4 text-sapea-green-light" /></div>
            <div><p className="font-bold">Vendeurs Vérifiés</p><p className="text-white/70 text-[11px]">KYC & pièces d'identité</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-full bg-white/10"><Truck className="w-4 h-4 text-sapea-teal" /></div>
            <div><p className="font-bold">Livraison Rapide</p><p className="text-white/70 text-[11px]">Partout à Abidjan</p></div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-full bg-white/10"><Store className="w-4 h-4 text-sapea-orange" /></div>
            <div><p className="font-bold">Boutiques Locales</p><p className="text-white/70 text-[11px]">Adjamé, Treichville, Cocody</p></div>
          </div>
        </div>
      </section>

      {/* Main Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-sapea-charcoal">
              Explorer par Univers
            </h2>
            <p className="text-sm text-sapea-charcoal-muted mt-1">
              Des collections pensées pour tous les styles et budgets ivoiriens.
            </p>
          </div>
          <Link to="/catalogue" className="text-xs font-heading font-semibold text-sapea-green-primary hover:underline flex items-center gap-1">
            Voir tout <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link key={cat.name} to={cat.link} className="group">
              <Card hoverable className="h-48 sm:h-64 relative overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                  <h3 className="font-heading font-bold text-base sm:text-lg">{cat.name}</h3>
                  <p className="text-xs text-sapea-cream-dim mt-0.5">{cat.count}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Stylist IA Promo Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-sapea-teal-dark to-sapea-green-primary rounded-sapea-card p-6 sm:p-10 text-white relative overflow-hidden shadow-sapea-float">
          <div className="relative z-10 max-w-2xl space-y-4">
            <Badge variant="teal" className="bg-white/20 text-white border-none">
              <Sparkles className="w-3 h-3 mr-1 text-sapea-orange" />
              Moteur Styliste IA ATELYA
            </Badge>
            <h2 className="text-2xl sm:text-4xl font-heading font-bold leading-tight">
              Une occasion spéciale ? <br />
              Laisse l'IA composer ton look selon ton budget.
            </h2>
            <p className="text-sm sm:text-base text-white/90">
              Dis-nous ton événement (mariage, travail, cocktail du dimanche), ton budget max en FCFA, et ATELYA te sélectionne 3 tenues réelles disponibles chez nos marchands.
            </p>
            <div className="pt-2">
              <Link to="/styliste-ia">
                <Button variant="secondary" size="md">
                  Démarrer mon Styliste Personnel
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-sapea-charcoal">
              Sélection de la Semaine
            </h2>
            <p className="text-sm text-sapea-charcoal-muted mt-1">
              Les articles les plus demandés à Abidjan en ce moment.
            </p>
          </div>
          <Link to="/catalogue" className="text-xs font-heading font-semibold text-sapea-green-primary hover:underline flex items-center gap-1">
            Catalogue complet <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {featuredProducts.map((p) => (
            <Link key={p.id} to={`/produit/${p.id}`} className="group">
              <Card hoverable className="h-full flex flex-col bg-white">
                <div className="relative aspect-[4/5] overflow-hidden bg-sapea-cream-dim">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <Badge variant={p.tag.includes('%') ? 'orange' : 'green'} size="sm">
                      {p.tag}
                    </Badge>
                  </div>
                </div>

                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[11px] text-sapea-charcoal-muted flex items-center gap-1">
                      <Store className="w-3 h-3 text-sapea-orange" />
                      <span>{p.sellerName}</span> • <span className="text-sapea-green-deep font-semibold">{p.commune}</span>
                    </p>
                    <h3 className="font-heading font-semibold text-xs sm:text-sm text-sapea-charcoal mt-1 line-clamp-2 group-hover:text-sapea-green-primary transition-colors">
                      {p.name}
                    </h3>
                  </div>

                  <div className="mt-3 pt-2 border-t border-sapea-charcoal-light/10 flex items-baseline justify-between">
                    <div>
                      <span className="font-heading font-bold text-sm sm:text-base text-sapea-charcoal">
                        {formatFCFA(p.price)}
                      </span>
                      {p.oldPrice && (
                        <span className="text-[11px] text-sapea-charcoal-muted line-through ml-2">
                          {formatFCFA(p.oldPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

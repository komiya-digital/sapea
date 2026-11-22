import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Filter, Store } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatFCFA } from '@/lib/utils';
import { ABIDJAN_COMMUNES } from '@/lib/constants';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const genderFilter = searchParams.get('gender') || 'all';
  const [selectedCommune, setSelectedCommune] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(50000);

  // Exemple d'articles catalogue pour la structure initiale
  const sampleProducts = [
    {
      id: 'prod-1',
      name: 'Chemise en Lin Épurée — Coupe Abidjanaise',
      price: 14500,
      sellerName: 'Atelier Kaba Créations',
      commune: 'Cocody',
      gender: 'homme',
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
      tag: 'Créateur Local',
    },
    {
      id: 'prod-2',
      name: 'Ensemble Wax Contemporain Baoulé',
      price: 24000,
      sellerName: 'Élégance Ivoirienne',
      commune: 'Adjamé',
      gender: 'femme',
      image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&auto=format&fit=crop&q=80',
      tag: 'Coup de Cœur',
    },
    {
      id: 'prod-3',
      name: 'Pantalon Tailleur Cargo Sable',
      price: 12500,
      sellerName: 'Boutique Le Dandy',
      commune: 'Treichville',
      gender: 'homme',
      image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80',
      tag: 'Tendance',
    },
    {
      id: 'prod-4',
      name: 'Robe Fluide Soleil Soirée Riviera',
      price: 19500,
      sellerName: 'Maison Sika',
      commune: 'Marcory',
      gender: 'femme',
      image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80',
      tag: 'Promo',
    },
  ];

  const filteredProducts = sampleProducts.filter((p) => {
    if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
    if (selectedCommune !== 'all' && p.commune !== selectedCommune) return false;
    if (p.price > maxPrice) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title & Filters header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-heading font-extrabold text-sapea-charcoal">
          Catalogue Mode SAPÉA
        </h1>
        <p className="text-xs sm:text-sm text-sapea-charcoal-muted mt-1">
          Explore les créations et articles disponibles chez les marchands certifiés d'Abidjan.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <aside className="bg-white p-5 rounded-sapea-card border border-sapea-charcoal-light/15 shadow-sm space-y-6 h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-sapea-charcoal-light/10">
            <h2 className="font-heading font-bold text-sm flex items-center gap-2">
              <Filter className="w-4 h-4 text-sapea-green-primary" />
              Filtres
            </h2>
            <button
              onClick={() => {
                setSearchParams({});
                setSelectedCommune('all');
                setMaxPrice(50000);
              }}
              className="text-[11px] text-sapea-orange hover:underline font-heading font-semibold"
            >
              Réinitialiser
            </button>
          </div>

          {/* Genre */}
          <div>
            <h3 className="text-xs font-heading font-semibold text-sapea-charcoal mb-2">Univers</h3>
            <div className="flex flex-col gap-1.5 text-xs">
              {[
                { label: 'Tous', value: 'all' },
                { label: 'Femme', value: 'femme' },
                { label: 'Homme', value: 'homme' },
                { label: 'Enfant', value: 'enfant' },
              ].map((g) => (
                <button
                  key={g.value}
                  onClick={() => setSearchParams({ gender: g.value })}
                  className={`text-left px-2.5 py-1.5 rounded-sapea transition-colors ${
                    genderFilter === g.value
                      ? 'bg-sapea-green-primary text-white font-semibold'
                      : 'hover:bg-sapea-cream text-sapea-charcoal'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Commune d'Abidjan */}
          <div>
            <h3 className="text-xs font-heading font-semibold text-sapea-charcoal mb-2">Commune / Marché</h3>
            <select
              value={selectedCommune}
              onChange={(e) => setSelectedCommune(e.target.value)}
              className="w-full text-xs p-2 rounded-sapea border border-sapea-charcoal-light/20 bg-sapea-cream/50 focus:outline-none focus:border-sapea-green-primary"
            >
              <option value="all">Toutes les communes</option>
              {ABIDJAN_COMMUNES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Budget Max */}
          <div>
            <div className="flex justify-between items-center text-xs mb-1">
              <span className="font-heading font-semibold">Budget max</span>
              <span className="font-bold text-sapea-green-primary">{formatFCFA(maxPrice)}</span>
            </div>
            <input
              type="range"
              min="5000"
              max="100000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-sapea-green-primary"
            />
          </div>
        </aside>

        {/* Product Grid */}
        <section className="lg:col-span-3">
          <div className="flex items-center justify-between mb-4 text-xs text-sapea-charcoal-muted">
            <span>{filteredProducts.length} article(s) trouvé(s)</span>
            <span>Tri : Plus récents</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {filteredProducts.map((p) => (
              <Link key={p.id} to={`/produit/${p.id}`} className="group">
                <Card hoverable className="h-full flex flex-col bg-white">
                  <div className="relative aspect-[4/5] overflow-hidden bg-sapea-cream-dim">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 left-2">
                      <Badge variant="green" size="sm">{p.tag}</Badge>
                    </div>
                  </div>

                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] sm:text-[11px] text-sapea-charcoal-muted flex items-center gap-1">
                        <Store className="w-3 h-3 text-sapea-orange" />
                        <span>{p.sellerName}</span> • <span className="font-semibold text-sapea-green-deep">{p.commune}</span>
                      </p>
                      <h3 className="font-heading font-semibold text-xs sm:text-sm text-sapea-charcoal mt-1 line-clamp-2">
                        {p.name}
                      </h3>
                    </div>

                    <div className="mt-3 pt-2 border-t border-sapea-charcoal-light/10">
                      <span className="font-heading font-bold text-sm sm:text-base text-sapea-charcoal">
                        {formatFCFA(p.price)}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-16 bg-white rounded-sapea-card p-6 border border-sapea-charcoal-light/15">
              <p className="text-base font-heading font-bold text-sapea-charcoal">Aucun article ne correspond à ces critères</p>
              <p className="text-xs text-sapea-charcoal-muted mt-1">Essaie d'augmenter le budget max ou de choisir une autre commune.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchParams({});
                  setSelectedCommune('all');
                  setMaxPrice(50000);
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

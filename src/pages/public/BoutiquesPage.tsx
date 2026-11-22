import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, MapPin, ShieldCheck, ArrowRight, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ABIDJAN_COMMUNES } from '@/lib/constants';

interface BoutiqueItem {
  id: string;
  name: string;
  slug: string;
  commune: string;
  address: string;
  phone: string;
  specialty: string;
  itemCount: number;
  image: string;
  logo: string;
}

export const BoutiquesPage: React.FC = () => {
  const [selectedCommune, setSelectedCommune] = useState<string>('all');
  const [search, setSearch] = useState('');

  const boutiques: BoutiqueItem[] = [
    {
      id: 'b-1',
      name: 'Atelier Kaba Créations',
      slug: 'atelier-kaba',
      commune: 'Cocody',
      address: 'Deux-Plateaux Vallon, Rue des Jardins',
      phone: '+225 07 48 00 11 22',
      specialty: 'Pur Lin & Confection Contemporaine',
      itemCount: 24,
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'b-2',
      name: 'Élégance Ivoirienne',
      slug: 'elegance-ivoirienne',
      commune: 'Adjamé',
      address: 'Grand Marché d’Adjamé, Allée des Tissus',
      phone: '+225 07 99 88 77 66',
      specialty: 'Authentique Wax Baoulé & Pagnes d’Exception',
      itemCount: 38,
      image: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'b-3',
      name: 'Boutique Le Dandy',
      slug: 'le-dandy',
      commune: 'Treichville',
      address: 'Avenue 12, Rue du Commerce',
      phone: '+225 05 12 34 56 78',
      specialty: 'Mode Masculine & Costumes Abidjanais',
      itemCount: 19,
      image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    },
    {
      id: 'b-4',
      name: 'Maison Sika',
      slug: 'maison-sika',
      commune: 'Marcory',
      address: 'Zone 4, Boulevard de Marseille',
      phone: '+225 05 66 77 88 99',
      specialty: 'Robes de Soirée & Mode Festive Féminine',
      itemCount: 31,
      image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&auto=format&fit=crop&q=80',
      logo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    },
  ];

  const filtered = boutiques.filter((b) => {
    if (selectedCommune !== 'all' && b.commune !== selectedCommune) return false;
    if (search.trim() && !b.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div>
        <Badge variant="green" size="md" className="gap-1 mb-2">
          <Store className="w-3.5 h-3.5 text-sapea-orange" />
          Réseau Commerçants Abidjan
        </Badge>
        <h1 className="text-2xl sm:text-4xl font-heading font-extrabold text-sapea-charcoal">
          Boutiques Locales & Marchands d’Abidjan
        </h1>
        <p className="text-xs sm:text-sm text-sapea-charcoal-muted mt-1">
          Découvrez directement les ateliers et commerçants d'Adjamé, Treichville, Cocody et Marcory vérifiés par SAPÉA.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Rechercher une boutique par nom..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-white focus:outline-none focus:border-sapea-green-primary"
          />
          <Search className="absolute left-3 top-3 h-4 w-4 text-sapea-charcoal-muted" />
        </div>

        <select
          value={selectedCommune}
          onChange={(e) => setSelectedCommune(e.target.value)}
          className="text-xs p-2.5 rounded-sapea border border-sapea-charcoal-light/20 bg-white focus:outline-none focus:border-sapea-green-primary"
        >
          <option value="all">Toutes les communes</option>
          {ABIDJAN_COMMUNES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Boutiques Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((b) => (
          <Link key={b.id} to={`/boutique/${b.slug}`} className="group">
            <Card hoverable className="h-full flex flex-col bg-white">
              {/* Cover Image */}
              <div className="relative h-44 sm:h-52 overflow-hidden bg-slate-100">
                <img
                  src={b.image}
                  alt={b.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-2">
                  <Badge variant="green" size="sm" className="gap-1 shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5 text-sapea-green-primary" />
                    Marchand Vérifié
                  </Badge>
                  <span className="bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 backdrop-blur-xs">
                    <MapPin className="w-3 h-3 text-sapea-orange" />
                    {b.commune}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <h3 className="font-heading font-bold text-base sm:text-lg text-sapea-charcoal group-hover:text-sapea-green-primary transition-colors">
                    {b.name}
                  </h3>
                  <p className="text-xs text-sapea-green-deep font-semibold">
                    {b.specialty}
                  </p>
                  <p className="text-xs text-sapea-charcoal-muted line-clamp-1">
                    {b.address}
                  </p>
                </div>

                <div className="pt-3 border-t border-sapea-charcoal-light/10 flex items-center justify-between text-xs">
                  <span className="font-heading font-semibold text-sapea-charcoal-muted">
                    {b.itemCount} articles en ligne
                  </span>
                  <span className="text-sapea-green-primary font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    Visiter la boutique <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

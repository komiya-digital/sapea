import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Store, MapPin, ShieldCheck, ArrowLeft, MessageCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatFCFA } from '@/lib/utils';

export const ShopDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  // Exemple marchand détaillé
  const boutique = {
    name: slug === 'atelier-kaba' ? 'Atelier Kaba Créations' : 'Élégance Ivoirienne',
    commune: slug === 'atelier-kaba' ? 'Cocody' : 'Adjamé',
    address: 'Deux-Plateaux Vallon, Abidjan',
    phone: '+225 07 48 00 11 22',
    waveId: 'WAVE-KABA-225',
    description:
      'Créations sur mesure et prêt-à-porter inspiré de la tradition ivoirienne. Nos tissus en pur lin et nos broderies soignées habillent les abidjanais depuis plus de 6 ans.',
    coverImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=80',
    products: [
      {
        id: 'prod-1',
        name: 'Chemise en Lin Épurée — Coupe Abidjanaise',
        price: 14500,
        image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80',
      },
      {
        id: 'prod-3',
        name: 'Pantalon Tailleur Cargo Sable',
        price: 12500,
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80',
      },
      {
        id: 'prod-f3',
        name: 'Sac Cabas en Raphia & Cuir d’Adjamé',
        price: 11000,
        image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&auto=format&fit=crop&q=80',
      },
    ],
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Banner */}
      <div className="relative h-48 sm:h-64 bg-slate-900 overflow-hidden">
        <img
          src={boutique.coverImage}
          alt={boutique.name}
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute top-4 left-4 sm:left-8">
          <Link
            to="/boutiques"
            className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-white bg-black/40 hover:bg-black/60 px-3 py-1.5 rounded-full backdrop-blur-xs transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Toutes les boutiques
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 sm:-mt-20 relative z-10 space-y-8">
        {/* Merchant Profile Header Card */}
        <Card className="p-6 sm:p-8 bg-white border border-sapea-charcoal-light/15 shadow-sapea-card flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-sapea-card bg-sapea-green-primary text-white flex items-center justify-center font-heading font-extrabold text-2xl shadow-md flex-shrink-0">
              <Store className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-heading font-bold text-sapea-charcoal">
                  {boutique.name}
                </h1>
                <Badge variant="green" size="sm" className="gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-sapea-green-primary" />
                  Vérifié KYC
                </Badge>
              </div>
              <p className="text-xs text-sapea-charcoal-muted flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sapea-orange" />
                <span>{boutique.commune} — {boutique.address}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/${boutique.phone.replace(/[^\d]/g, '')}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="outline" size="sm" className="text-xs">
                <MessageCircle className="w-3.5 h-3.5 mr-1.5 text-green-600" />
                WhatsApp Pro
              </Button>
            </a>
            <span className="bg-sapea-wave-bg text-sapea-wave-blue text-xs font-heading font-bold px-3 py-2 rounded-sapea border border-sapea-wave-blue/30">
              Wave Direct Actif
            </span>
          </div>
        </Card>

        {/* Merchant Products */}
        <div>
          <h2 className="text-xl font-heading font-bold text-sapea-charcoal mb-4">
            Articles de la Boutique ({boutique.products.length})
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {boutique.products.map((p) => (
              <Link key={p.id} to={`/produit/${p.id}`} className="group">
                <Card hoverable className="h-full flex flex-col bg-white">
                  <div className="aspect-[4/5] bg-sapea-cream-dim overflow-hidden">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                    <h3 className="font-heading font-semibold text-xs sm:text-sm text-sapea-charcoal line-clamp-2">
                      {p.name}
                    </h3>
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
        </div>
      </div>
    </div>
  );
};

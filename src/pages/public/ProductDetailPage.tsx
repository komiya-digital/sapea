import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, Sparkles, ShieldCheck, Truck, Store, ArrowLeft, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatFCFA } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Blanc Cassé');
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  // Exemple produit riche basé sur le mockup 03_product_detail_desktop.html
  const product = {
    id: id || 'prod-1',
    name: 'Chemise en Lin Épurée — Coupe Abidjanaise',
    price: 14500,
    oldPrice: 18000,
    sellerId: 'seller-atelier-kaba',
    sellerName: 'Atelier Kaba Créations',
    commune: 'Cocody',
    stockAvailable: 8,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Blanc Cassé', 'Bleu Indigo', 'Vert Sauge'],
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80',
    description:
      'Confectionnée artisanalement dans les ateliers de Cocody, cette chemise en pur lin combine fraîcheur indispensable au climat abidjanais et tenue impeccable pour les vendredis décontractés ou les sorties du week-end.',
    stylistAdvice:
      '« Idéal à combiner avec un pantalon en lin beige ou un bermuda chino et des mocassins en cuir pour une élégance solaire sans effort. »',
  };

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      name: product.name,
      price: product.price,
      size: selectedSize,
      color: selectedColor,
      image: product.image,
      quantity,
      stockAvailable: product.stockAvailable,
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Back button */}
      <Link to="/catalogue" className="inline-flex items-center gap-1.5 text-xs font-heading font-semibold text-sapea-charcoal-muted hover:text-sapea-green-primary mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Retour au catalogue
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Photo Gallery (Left) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/5] bg-white rounded-sapea-card overflow-hidden shadow-sapea-card border border-sapea-charcoal-light/10">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Product Details & Purchase Form (Right) */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-sapea-card shadow-sapea-card border border-sapea-charcoal-light/10 space-y-6">
          {/* Seller & Tags */}
          <div className="flex items-center justify-between">
            <Badge variant="green" size="sm">Créateur Certifié</Badge>
            <span className="text-xs text-sapea-charcoal-muted flex items-center gap-1">
              <Store className="w-3.5 h-3.5 text-sapea-orange" />
              <span>{product.sellerName}</span> ({product.commune})
            </span>
          </div>

          {/* Title & Price */}
          <div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-sapea-charcoal">
              {product.name}
            </h1>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-heading font-extrabold text-sapea-green-primary">
                {formatFCFA(product.price)}
              </span>
              {product.oldPrice && (
                <span className="text-sm text-sapea-charcoal-muted line-through font-body">
                  {formatFCFA(product.oldPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Stylist IA Advice Box */}
          <div className="bg-sapea-teal/10 border border-sapea-teal/30 p-3.5 rounded-sapea space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-heading font-bold text-sapea-teal-dark">
              <Sparkles className="w-3.5 h-3.5 text-sapea-teal" />
              <span>Conseil Styliste ATELYA :</span>
            </div>
            <p className="text-xs text-sapea-charcoal italic leading-relaxed">
              {product.stylistAdvice}
            </p>
          </div>

          {/* Size Selector */}
          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-2">
              Taille :
            </label>
            <div className="flex gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={`min-w-[44px] h-10 px-3 rounded-sapea text-xs font-heading font-bold border transition-all ${
                    selectedSize === s
                      ? 'bg-sapea-green-primary text-white border-sapea-green-primary shadow-sm'
                      : 'border-sapea-charcoal-light/30 text-sapea-charcoal hover:border-sapea-green-primary'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selector */}
          <div>
            <label className="text-xs font-heading font-bold text-sapea-charcoal block mb-2">
              Couleur : <span className="font-normal text-sapea-charcoal-muted">{selectedColor}</span>
            </label>
            <div className="flex gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelectedColor(c)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                    selectedColor === c
                      ? 'border-sapea-green-primary bg-sapea-green-surface text-sapea-green-deep font-bold'
                      : 'border-sapea-charcoal-light/25 text-sapea-charcoal hover:bg-sapea-cream'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Add to Cart Action */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-sapea-charcoal-light/30 rounded-sapea overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 text-sapea-charcoal hover:bg-sapea-cream font-bold"
                >
                  -
                </button>
                <span className="px-3 py-2 text-xs font-heading font-bold">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stockAvailable, quantity + 1))}
                  className="px-3 py-2 text-sapea-charcoal hover:bg-sapea-cream font-bold"
                >
                  +
                </button>
              </div>

              <Button
                variant="primary"
                size="lg"
                onClick={handleAddToCart}
                className="flex-1 text-sm shadow-md"
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                Ajouter au Panier
              </Button>
            </div>

            {addedToast && (
              <div className="p-2.5 bg-sapea-green-surface text-sapea-green-deep rounded-sapea text-xs font-heading font-semibold flex items-center gap-2 animate-fade-in border border-sapea-green-light">
                <Check className="w-4 h-4 text-sapea-green-primary" />
                <span>Article ajouté au panier avec succès !</span>
                <Link to="/panier" className="ml-auto underline font-bold">Voir panier</Link>
              </div>
            )}
          </div>

          {/* Guarantees & Payment */}
          <div className="pt-4 border-t border-sapea-charcoal-light/10 space-y-2 text-xs text-sapea-charcoal-muted">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sapea-green-primary" />
              <span>Règlement direct garanti par <strong>Wave & Mobile Money</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-sapea-orange" />
              <span>Expédié sous 24h à 48h sur Abidjan</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

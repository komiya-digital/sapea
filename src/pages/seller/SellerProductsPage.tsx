import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, CheckCircle, Clock, XCircle, Edit } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatFCFA } from '@/lib/utils';
import type { Product } from '@/types/models';

export const SellerProductsPage: React.FC = () => {
  // Données de démonstration typées en attendant le chargement Supabase
  const [products, setProducts] = useState<Product[]>([
    {
      id: 'prod-1',
      seller_id: 'seller-1',
      category_id: 'cat-1',
      name: 'Chemise en Lin Épurée — Coupe Abidjanaise',
      slug: 'chemise-lin-epuree',
      description: 'Pur lin ivoirien, confection artisanale de Cocody.',
      base_price_xof: 14500,
      discount_price_xof: 18000,
      images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'homme',
      occasion: ['Travail', 'Casual'],
      is_featured: true,
      variants: [
        { id: 'v1', product_id: 'prod-1', size: 'M', color: 'Blanc', price_xof: 14500, stock_quantity: 4, is_active: true },
        { id: 'v2', product_id: 'prod-1', size: 'L', color: 'Blanc', price_xof: 14500, stock_quantity: 2, is_active: true },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'prod-2',
      seller_id: 'seller-1',
      category_id: 'cat-2',
      name: 'Robe Baoulé Moderne Soirée',
      slug: 'robe-baoule-moderne',
      description: 'Tissage traditionnel et coupe ajustée.',
      base_price_xof: 26000,
      images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80'],
      status: 'pending_approval',
      gender: 'femme',
      occasion: ['Soirée', 'Cérémonie'],
      is_featured: false,
      variants: [
        { id: 'v3', product_id: 'prod-2', size: 'S', color: 'Bleu', price_xof: 26000, stock_quantity: 3, is_active: true },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);

  const getStatusBadge = (status: Product['status']) => {
    switch (status) {
      case 'approved':
        return <Badge variant="green" size="sm" className="gap-1"><CheckCircle className="w-3 h-3" /> En ligne</Badge>;
      case 'pending_approval':
        return <Badge variant="orange" size="sm" className="gap-1"><Clock className="w-3 h-3" /> En modération</Badge>;
      case 'rejected':
        return <Badge variant="outline" size="sm" className="gap-1 text-red-600 border-red-300"><XCircle className="w-3 h-3" /> Rejeté</Badge>;
      default:
        return <Badge variant="charcoal" size="sm">Brouillon</Badge>;
    }
  };

  const handleQuickStockUpdate = (productId: string, variantId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          variants: p.variants?.map((v) => {
            if (v.id !== variantId) return v;
            return { ...v, stock_quantity: Math.max(0, v.stock_quantity + delta) };
          }),
        };
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-extrabold text-sapea-charcoal">
            Gestion de mes Produits ({products.length})
          </h1>
          <p className="text-xs text-sapea-charcoal-muted mt-1">
            Chaque article soumis est modéré par l'équipe SAPÉA avant mise en ligne.
          </p>
        </div>
        <Link to="/vendeur/produits/nouveau">
          <Button variant="primary" size="md" className="shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" />
            Ajouter un Produit
          </Button>
        </Link>
      </div>

      {/* Products Table */}
      <Card className="bg-white overflow-hidden shadow-sm border border-sapea-charcoal-light/15">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sapea-cream/60 border-b border-sapea-charcoal-light/15 text-sapea-charcoal font-heading font-semibold uppercase text-[11px] tracking-wider">
              <tr>
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4">Prix</th>
                <th className="py-3 px-4">Statut Modération</th>
                <th className="py-3 px-4">Variantes & Stocks</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sapea-charcoal-light/10">
              {products.map((p) => {
                const totalStock = p.variants?.reduce((sum, v) => sum + v.stock_quantity, 0) ?? 0;
                return (
                  <tr key={p.id} className="hover:bg-sapea-cream/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0] || '/logo.svg'}
                          alt={p.name}
                          className="w-12 h-14 object-cover rounded-sapea bg-sapea-cream flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-heading font-bold text-sapea-charcoal truncate max-w-[220px]">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-sapea-charcoal-muted capitalize">
                            Univers : {p.gender}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-heading font-bold text-sapea-green-primary">
                      {formatFCFA(p.base_price_xof)}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <span className={`font-semibold ${totalStock === 0 ? 'text-red-600' : 'text-sapea-charcoal'}`}>
                          Total stock : {totalStock} pièce{totalStock > 1 ? 's' : ''}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {p.variants?.map((v) => (
                            <div
                              key={v.id}
                              className="inline-flex items-center gap-1 bg-sapea-cream px-2 py-0.5 rounded text-[10px] font-mono border border-sapea-charcoal-light/20"
                            >
                              <span>{v.size} ({v.stock_quantity})</span>
                              <button
                                onClick={() => handleQuickStockUpdate(p.id, v.id, -1)}
                                className="text-red-500 hover:text-red-700 px-0.5"
                                title="Diminuer stock"
                              >
                                -
                              </button>
                              <button
                                onClick={() => handleQuickStockUpdate(p.id, v.id, 1)}
                                className="text-green-600 hover:text-green-800 px-0.5"
                                title="Augmenter stock"
                              >
                                +
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button className="text-sapea-green-primary hover:underline font-heading font-semibold text-xs flex items-center gap-1 ml-auto">
                        <Edit className="w-3.5 h-3.5" /> Modifier
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

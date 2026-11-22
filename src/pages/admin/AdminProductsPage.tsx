import React, { useState } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatFCFA } from '@/lib/utils';
import { adminService } from '@/services/adminService';
import type { Product } from '@/types/models';

export const AdminProductsPage: React.FC = () => {
  const [pendingProducts, setPendingProducts] = useState<Product[]>([
    {
      id: 'prod-mod-1',
      seller_id: 'seller-1',
      category_id: 'cat-2',
      name: 'Robe Baoulé Moderne Soirée',
      slug: 'robe-baoule-moderne',
      description: 'Tissage traditionnel et coupe ajustée réalisée par les couturiers d’Adjamé.',
      base_price_xof: 26000,
      images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80'],
      status: 'pending_approval',
      gender: 'femme',
      occasion: ['Soirée', 'Cérémonie'],
      is_featured: false,
      variants: [
        { id: 'v-1', product_id: 'prod-mod-1', size: 'M', color: 'Bleu Baoulé', price_xof: 26000, stock_quantity: 4, is_active: true },
        { id: 'v-2', product_id: 'prod-mod-1', size: 'L', color: 'Bleu Baoulé', price_xof: 26000, stock_quantity: 2, is_active: true },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);

  const [actionMessage, setActionMessage] = useState('');
  const [rejectReasonId, setRejectReasonId] = useState<string | null>(null);
  const [reasonText, setReasonText] = useState('');

  const handleApprove = async (productId: string) => {
    await adminService.approveProduct(productId);
    setPendingProducts((prev) => prev.filter((p) => p.id !== productId));
    setActionMessage('Produit approuvé ! Il est désormais visible sur la marketplace.');
    setTimeout(() => setActionMessage(''), 3000);
  };

  const handleReject = async (productId: string) => {
    if (!reasonText.trim()) return;
    await adminService.rejectProduct(productId, reasonText);
    setPendingProducts((prev) => prev.filter((p) => p.id !== productId));
    setRejectReasonId(null);
    setReasonText('');
    setActionMessage('Produit rejeté avec motif envoyé au vendeur.');
    setTimeout(() => setActionMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-slate-900">
          Modération des Produits ({pendingProducts.length})
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Chaque article doit respecter les standards de qualité visuelle et de conformité tarifaire SAPÉA.
        </p>
      </div>

      {actionMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-heading font-semibold border border-emerald-200">
          {actionMessage}
        </div>
      )}

      {pendingProducts.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle className="w-6 h-6" />
          </div>
          <p className="font-heading font-bold text-slate-900">File de modération vide</p>
          <p className="text-xs text-slate-500 mt-1">Tous les articles soumis ont été examinés.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pendingProducts.map((p) => (
            <Card key={p.id} className="p-5 bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex gap-4">
                <img
                  src={p.images[0] || '/logo.svg'}
                  alt={p.name}
                  className="w-24 h-32 object-cover rounded-lg bg-slate-100 flex-shrink-0"
                />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <Badge variant="orange" size="sm">À modérer</Badge>
                  <h3 className="font-heading font-bold text-sm text-slate-900 line-clamp-2">
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {p.description}
                  </p>
                  <p className="text-sm font-heading font-bold text-emerald-700">
                    {formatFCFA(p.base_price_xof)}
                  </p>
                </div>
              </div>

              {/* Variants summary */}
              <div className="p-3 bg-slate-50 rounded-lg text-xs space-y-1">
                <span className="font-semibold text-slate-700 block">Variantes déclarées :</span>
                <div className="flex flex-wrap gap-1.5">
                  {p.variants?.map((v) => (
                    <span key={v.id} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-[11px]">
                      Taille <strong>{v.size}</strong> ({v.stock_quantity} ex.)
                    </span>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleApprove(p.id)}
                  className="flex-1 text-xs"
                >
                  <CheckCircle className="w-3.5 h-3.5 mr-1" />
                  Approuver & Publier
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRejectReasonId(p.id)}
                  className="text-xs text-red-600 hover:bg-red-50"
                >
                  <XCircle className="w-3.5 h-3.5 mr-1" />
                  Rejeter
                </Button>
              </div>

              {/* Reject reason input */}
              {rejectReasonId === p.id && (
                <div className="p-3 bg-red-50 rounded-lg border border-red-200 space-y-2 text-xs">
                  <label className="font-bold text-red-900 block">Motif du refus :</label>
                  <input
                    type="text"
                    placeholder="Ex : Photos floues ou description insuffisante..."
                    value={reasonText}
                    onChange={(e) => setReasonText(e.target.value)}
                    className="w-full p-2 rounded border border-red-300 text-xs bg-white"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setRejectReasonId(null)}
                      className="px-2 py-1 text-slate-600 hover:underline"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => handleReject(p.id)}
                      className="px-3 py-1 bg-red-600 text-white rounded font-bold hover:bg-red-700"
                    >
                      Confirmer le refus
                    </button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

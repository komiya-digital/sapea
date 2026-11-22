import React, { useState } from 'react';
import { Store, CheckCircle, XCircle, FileText, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminService } from '@/services/adminService';
import type { Seller } from '@/types/models';

export const AdminSellersPage: React.FC = () => {
  const [pendingSellers, setPendingSellers] = useState<Seller[]>([
    {
      id: 'seller-1',
      user_id: 'user-1',
      shop_name: 'Boutique Wax Ivoire Élégance',
      shop_slug: 'wax-ivoire-elegance',
      description: 'Atelier de création de tenues traditionnelles modernisées.',
      commune: 'Adjamé',
      phone_business: '+225 07 48 00 11 22',
      id_card_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
      status: 'pending_approval',
      is_active: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'seller-2',
      user_id: 'user-2',
      shop_name: 'Le Dandy Abidjanais',
      shop_slug: 'le-dandy-abidjanais',
      description: 'Prêt-à-porter masculin et chemises en lin.',
      commune: 'Treichville',
      phone_business: '+225 05 12 34 56 78',
      id_card_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
      status: 'pending_approval',
      is_active: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);

  const [rejectModalId, setRejectModalId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const handleApprove = async (sellerId: string) => {
    await adminService.approveSeller(sellerId);
    setPendingSellers((prev) => prev.filter((s) => s.id !== sellerId));
    setActionMessage('Boutique marchand approuvée avec succès ! Elle est désormais active.');
    setTimeout(() => setActionMessage(''), 3000);
  };

  const handleReject = async (sellerId: string) => {
    if (!rejectReason.trim()) return;
    await adminService.rejectSeller(sellerId, rejectReason);
    setPendingSellers((prev) => prev.filter((s) => s.id !== sellerId));
    setRejectModalId(null);
    setRejectReason('');
    setActionMessage('Boutique rejetée avec motif notifié au vendeur.');
    setTimeout(() => setActionMessage(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-slate-900">
          Validation des Vendeurs & KYC ({pendingSellers.length})
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Vérifiez les pièces d'identité et coordonnées professionnelles avant d'autoriser la mise en ligne.
        </p>
      </div>

      {actionMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-heading font-semibold border border-emerald-200">
          {actionMessage}
        </div>
      )}

      {pendingSellers.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
            <CheckCircle className="w-6 h-6" />
          </div>
          <p className="font-heading font-bold text-slate-900">Aucun dossier vendeur en attente</p>
          <p className="text-xs text-slate-500 mt-1">Tous les commerçants inscrits ont été vérifiés.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pendingSellers.map((seller) => (
            <Card key={seller.id} className="p-5 bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-100 text-amber-800 rounded-lg">
                    <Store className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-sm text-slate-900">
                      {seller.shop_name}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-emerald-600" />
                      Commune : <strong>{seller.commune}</strong>
                    </p>
                  </div>
                </div>
                <Badge variant="orange" size="sm">KYC en attente</Badge>
              </div>

              <div className="space-y-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-3.5 h-3.5 text-amber-600" />
                  <span>WhatsApp Pro : <strong>{seller.phone_business}</strong></span>
                </div>
                {seller.description && (
                  <p className="text-slate-600 italic">« {seller.description} »</p>
                )}
                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Pièce d'identité (CNI / Passeport) :</span>
                  <a
                    href={seller.id_card_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 font-semibold hover:underline flex items-center gap-1"
                  >
                    <FileText className="w-3.5 h-3.5" /> Voir le document
                  </a>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleApprove(seller.id)}
                  className="flex-1 text-xs"
                >
                  <CheckCircle className="w-3.5 h-3.5 mr-1" />
                  Valider la boutique
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRejectModalId(seller.id)}
                  className="text-xs text-red-600 hover:bg-red-50"
                >
                  <XCircle className="w-3.5 h-3.5 mr-1" />
                  Rejeter
                </Button>
              </div>

              {/* Reject Reason Modal inside card */}
              {rejectModalId === seller.id && (
                <div className="p-3 bg-red-50 rounded-lg border border-red-200 space-y-2 text-xs">
                  <label className="font-bold text-red-900 block">Motif du refus KYC :</label>
                  <input
                    type="text"
                    placeholder="Ex : Document CNI illisible ou expiré..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full p-2 rounded border border-red-300 text-xs bg-white"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setRejectModalId(null)}
                      className="px-2 py-1 text-slate-600 hover:underline"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={() => handleReject(seller.id)}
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

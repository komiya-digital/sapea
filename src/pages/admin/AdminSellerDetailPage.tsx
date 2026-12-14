import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Store } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminDetailService, type SellerDetail } from '@/services/adminDetailService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

export const AdminSellerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<SellerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const { detail: data, error: err } = await adminDetailService.getSellerDetail(id);
    if (err) setError(err.message); else { setError(null); setDetail(data || null); }
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Card className="p-12 text-center bg-white">Chargement de la fiche vendeur...</Card>;
  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link to="/admin/vendeurs" className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#0B5D3B]"><ArrowLeft className="w-4 h-4" /> Retour aux vendeurs</Link>
        <Card className="p-12 text-center bg-white text-red-700 text-xs">{error || 'Vendeur introuvable.'}</Card>
      </div>
    );
  }

  const { seller, products, subOrders, wallet, topups, verificationLogs, transactions, refunds } = detail;
  const salesTotal = subOrders.reduce((s, so) => s + Number(so.total_amount_xof || 0), 0);
  const commissionTotal = subOrders.reduce((s, so) => s + Number(so.commission_amount_xof || 0), 0);

  return (
    <div className="space-y-6">
      <Link to="/admin/vendeurs" className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#0B5D3B]"><ArrowLeft className="w-4 h-4" /> Retour aux vendeurs</Link>

      <Card className="p-6 bg-white space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            {seller.logo_url ? (
              <img src={seller.logo_url} alt={seller.shop_name} className="w-12 h-12 rounded-full object-cover" />
            ) : (
              <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center"><Store className="w-6 h-6" /></div>
            )}
            <div>
              <h1 className="text-xl font-heading font-extrabold text-[#1F1F1F]">{seller.shop_name}</h1>
              <p className="text-xs text-[#1F1F1F]/60">/{seller.shop_slug} · {detail.userName || '—'} {detail.userEmail ? `· ${detail.userEmail}` : ''}</p>
            </div>
          </div>
          <Badge variant={seller.status === 'active' && seller.is_active ? 'green' : 'charcoal'} size="sm">{seller.status}</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-[#F8F6F1] rounded-xl p-3">Commune<div className="font-heading font-bold text-sm">{seller.commune}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Téléphone pro<div className="font-heading font-bold text-sm">{seller.phone_business}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Inscrit le<div className="font-heading font-bold text-sm">{formatDateFR(seller.created_at)}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Produits<div className="font-heading font-bold text-sm">{products.length}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Sous-commandes<div className="font-heading font-bold text-sm">{subOrders.length}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Valeur des ventes<div className="font-heading font-bold text-sm">{formatFCFA(salesTotal)}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Commissions (12 %)<div className="font-heading font-bold text-sm">{formatFCFA(commissionTotal)}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Portefeuille<div className="font-heading font-bold text-sm">{wallet ? formatFCFA(wallet.total) : '—'}</div>{wallet?.restricted && <div className="text-amber-600">Restreint</div>}</div>
        </div>
        {seller.description && <p className="text-xs text-[#1F1F1F]/70">{seller.description}</p>}
        {seller.rejection_reason && <p className="text-xs text-red-700">Motif de refus : {seller.rejection_reason}</p>}
        {seller.id_card_url && (
          <p className="text-xs"><span className="font-heading font-semibold">Pièce KYC : </span><a href={seller.id_card_url} target="_blank" rel="noreferrer" className="text-[#0B5D3B] underline break-all">{seller.id_card_url}</a></p>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Produits ({products.length})</h2>
          {products.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucun produit.</p> : products.slice(0, 20).map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <span className="font-heading font-bold">{p.name}</span>
              <span>{formatFCFA(p.base_price_xof)}</span>
              <Badge variant="green" size="sm">{p.status}</Badge>
            </div>
          ))}
        </Card>

        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Historique de vérification ({verificationLogs.length})</h2>
          {verificationLogs.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucun événement journalisé.</p> : verificationLogs.map((l: any) => (
            <div key={l.id} className="border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <div className="font-heading font-bold">{l.action}</div>
              <div className="text-[#1F1F1F]/60">{formatDateFR(l.created_at)}{l.reason ? ` · ${l.reason}` : ''}</div>
            </div>
          ))}
        </Card>

        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Recharges de portefeuille ({topups.length})</h2>
          {topups.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucune demande de recharge.</p> : topups.map((t: any) => (
            <div key={t.id} className="flex items-center justify-between gap-2 border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <span>{formatFCFA(Number(t.amount_xof || 0))} · {t.payment_method}</span>
              <Badge variant="green" size="sm">{t.status}</Badge>
            </div>
          ))}
        </Card>

        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Transactions portefeuille ({transactions.length})</h2>
          {transactions.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucune transaction.</p> : transactions.slice(0, 20).map((t: any) => (
            <div key={t.id} className="flex items-center justify-between gap-2 border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <span>{t.transaction_type}</span><span>{formatFCFA(Number(t.amount || 0))}</span>
            </div>
          ))}
        </Card>

        <Card className="p-5 bg-white space-y-3 lg:col-span-2">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Sous-commandes récentes ({subOrders.length})</h2>
          {subOrders.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucune sous-commande.</p> : (
            <div className="space-y-2">
              {subOrders.slice(0, 15).map((so) => (
                <div key={so.id} className="flex flex-wrap items-center justify-between gap-2 border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
                  <Link to={`/admin/commandes/${so.order_id}`} className="font-mono font-bold text-[#0B5D3B] hover:underline">{String(so.order_id).slice(0, 8)}</Link>
                  <span>{formatDateFR(so.created_at)}</span>
                  <span>Total {formatFCFA(so.total_amount_xof)} · Commission {formatFCFA(so.commission_amount_xof)}</span>
                  <Badge variant="green" size="sm">{so.status}</Badge>
                </div>
              ))}
            </div>
          )}
          {refunds.length > 0 && <p className="text-xs text-[#1F1F1F]/60">Remboursements associés : {refunds.length} (voir page Remboursements).</p>}
        </Card>
      </div>
    </div>
  );
};

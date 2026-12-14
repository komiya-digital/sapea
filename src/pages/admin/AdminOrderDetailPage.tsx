import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminDetailService, type OrderDetail } from '@/services/adminDetailService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

export const AdminOrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const { detail: data, error: err } = await adminDetailService.getOrderDetail(id);
    if (err) setError(err.message); else { setError(null); setDetail(data || null); }
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Card className="p-12 text-center bg-white">Chargement de la fiche commande...</Card>;
  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link to="/admin/commandes" className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#0B5D3B]"><ArrowLeft className="w-4 h-4" /> Retour aux commandes</Link>
        <Card className="p-12 text-center bg-white text-red-700 text-xs">{error || 'Commande introuvable.'}</Card>
      </div>
    );
  }

  const { order, buyerName, buyerPhone, delivery, subOrders, refunds, disputes, transactions } = detail;
  const commissionTotal = subOrders.reduce((s, so) => s + Number(so.subOrder.commission_amount_xof || 0), 0);

  return (
    <div className="space-y-6">
      <Link to="/admin/commandes" className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#0B5D3B]"><ArrowLeft className="w-4 h-4" /> Retour aux commandes</Link>

      <Card className="p-6 bg-white space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center"><ShoppingCart className="w-6 h-6" /></div>
            <div>
              <h1 className="text-xl font-heading font-extrabold text-[#1F1F1F]">Commande {order.id.slice(0, 8)}</h1>
              <p className="text-xs text-[#1F1F1F]/60">{formatDateFR(order.created_at)} · {order.payment_method}</p>
            </div>
          </div>
          <Badge variant="green" size="sm">{order.status}</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-[#F8F6F1] rounded-xl p-3">Acheteur<div className="font-heading font-bold text-sm">{buyerName || '—'}</div><div>{buyerPhone || ''}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Total<div className="font-heading font-bold text-sm">{formatFCFA(order.total_amount_xof)}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Commissions 12 %<div className="font-heading font-bold text-sm">{formatFCFA(commissionTotal)}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Sous-commandes<div className="font-heading font-bold text-sm">{subOrders.length}</div></div>
        </div>
        <div className="text-xs text-[#1F1F1F]/70">
          <span className="font-heading font-semibold">Livraison : </span>
          {delivery.fullName} · {delivery.phone} · {delivery.commune} — {delivery.address}
          {delivery.notes ? ` · ${delivery.notes}` : ''}
        </div>
      </Card>

      <Card className="p-5 bg-white space-y-4">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Sous-commandes ({subOrders.length})</h2>
        {subOrders.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucune sous-commande.</p> : subOrders.map(({ subOrder, sellerName, items, reservation }) => (
          <div key={subOrder.id} className="border border-[#1F1F1F]/10 rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-heading font-bold text-sm">{sellerName || 'Vendeur'}</span>
              <span>Éligible {formatFCFA(subOrder.eligible_amount_xof)} · Livraison {formatFCFA(subOrder.delivery_fee_xof)} · Total {formatFCFA(subOrder.total_amount_xof)}</span>
              <Badge variant="green" size="sm">{subOrder.status}</Badge>
            </div>
            <p className="text-[11px] text-[#1F1F1F]/60">
              Commission {formatFCFA(subOrder.commission_amount_xof)} · Réservation : {reservation ? `${reservation.status} (${formatFCFA(Number(reservation.reserved_amount || 0))})` : 'aucune'}
            </p>
            <table className="w-full text-[11px]">
              <thead className="text-[#1F1F1F]/50 uppercase"><tr><th className="text-left py-1">Produit</th><th className="text-left py-1">Variante</th><th className="text-left py-1">Qté</th><th className="text-right py-1">Total</th></tr></thead>
              <tbody>
                {items.map((item: any) => (
                  <tr key={item.id} className="border-t border-[#1F1F1F]/5">
                    <td className="py-1">{item.product_name}</td>
                    <td className="py-1">{item.variant_size}{item.variant_color ? ` / ${item.variant_color}` : ''}</td>
                    <td className="py-1">{item.quantity}</td>
                    <td className="text-right py-1">{formatFCFA(Number(item.total_price_xof || 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Remboursements ({refunds.length})</h2>
          {refunds.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucun remboursement sur cette commande.</p> : refunds.map((r: any) => (
            <div key={r.id} className="border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <div className="font-heading font-bold">{formatFCFA(Number(r.amount_xof || 0))} · {r.status}</div>
              <div className="text-[#1F1F1F]/60">{r.reason}{r.commission_reversed ? ' · commission contre-passée' : ''}</div>
            </div>
          ))}
        </Card>
        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Litiges ({disputes.length})</h2>
          {disputes.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucun litige.</p> : disputes.map((d: any) => (
            <div key={d.id} className="border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <div className="font-heading font-bold">{d.reason} · {d.status}</div>
              <div className="text-[#1F1F1F]/60">{d.details}</div>
            </div>
          ))}
        </Card>
        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Transactions portefeuille ({transactions.length})</h2>
          {transactions.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucune transaction.</p> : transactions.map((t: any) => (
            <div key={t.id} className="border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <div className="font-heading font-bold">{t.transaction_type} · {formatFCFA(Number(t.amount || 0))}</div>
              <div className="text-[#1F1F1F]/60">{formatDateFR(t.created_at)}{t.payment_reference ? ` · ${t.payment_reference}` : ''}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

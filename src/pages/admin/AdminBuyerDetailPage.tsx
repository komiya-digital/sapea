import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, User } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminBuyerService, type BuyerDetail } from '@/services/adminBuyerService';
import { formatFCFA, formatDateFR } from '@/lib/utils';

export const AdminBuyerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<BuyerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const { detail: data, error: err } = await adminBuyerService.getBuyerDetail(id);
    if (err) setError(err.message); else { setError(null); setDetail(data || null); }
    setLoading(false);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Card className="p-12 text-center bg-white">Chargement de la fiche acheteur...</Card>;
  if (error || !detail) {
    return (
      <div className="space-y-4">
        <Link to="/admin/acheteurs" className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#0B5D3B]"><ArrowLeft className="w-4 h-4" /> Retour aux acheteurs</Link>
        <Card className="p-12 text-center bg-white text-red-700 text-xs">{error || 'Acheteur introuvable.'}</Card>
      </div>
    );
  }

  const { buyer, orders, tickets, reviews, refunds } = detail;

  return (
    <div className="space-y-6">
      <Link to="/admin/acheteurs" className="inline-flex items-center gap-1 text-xs font-heading font-bold text-[#0B5D3B]"><ArrowLeft className="w-4 h-4" /> Retour aux acheteurs</Link>

      <Card className="p-6 bg-white space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center"><User className="w-6 h-6" /></div>
            <div>
              <h1 className="text-xl font-heading font-extrabold text-[#1F1F1F]">{buyer.fullName}</h1>
              <p className="text-xs text-[#1F1F1F]/60">{buyer.email} · {buyer.phone || 'Téléphone non renseigné'}</p>
            </div>
          </div>
          <Badge variant={buyer.isActive ? 'green' : 'charcoal'} size="sm">{buyer.isActive ? 'Compte actif' : 'Compte désactivé'}</Badge>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-[#F8F6F1] rounded-xl p-3">Inscrit le<div className="font-heading font-bold text-sm">{formatDateFR(buyer.createdAt)}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Commandes<div className="font-heading font-bold text-sm">{buyer.orderCount}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Total dépensé<div className="font-heading font-bold text-sm">{formatFCFA(buyer.totalSpentXOF)}</div></div>
          <div className="bg-[#F8F6F1] rounded-xl p-3">Tickets support<div className="font-heading font-bold text-sm">{tickets.length}</div></div>
        </div>
        {!buyer.isActive && buyer.suspendedReason && (
          <p className="text-xs text-red-700">Motif de désactivation : {buyer.suspendedReason}</p>
        )}
      </Card>

      <Card className="p-5 bg-white space-y-3">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Commandes ({orders.length})</h2>
        {orders.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucune commande.</p> : (
          <div className="space-y-2">
            {orders.map((o: any) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
                <Link to={`/admin/commandes/${o.id}`} className="font-mono font-bold text-[#0B5D3B] hover:underline">{String(o.id).slice(0, 8)}</Link>
                <span>{formatDateFR(o.created_at)}</span>
                <span>{formatFCFA(Number(o.total_amount_xof || 0))}</span>
                <Badge variant="green" size="sm">{o.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Tickets support ({tickets.length})</h2>
          {tickets.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucun ticket.</p> : tickets.map((t: any) => (
            <div key={t.id} className="border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <div className="font-heading font-bold">{t.subject}</div>
              <div className="text-[#1F1F1F]/60">{t.status} · {formatDateFR(t.created_at)}</div>
            </div>
          ))}
        </Card>

        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Avis publiés ({reviews.length})</h2>
          {reviews.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucun avis.</p> : reviews.map((r: any) => (
            <div key={r.id} className="border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <div className="font-heading font-bold">{r.rating} / 5 {r.is_hidden ? '· masqué' : ''}</div>
              <div className="text-[#1F1F1F]/60">{r.comment || '—'}</div>
            </div>
          ))}
        </Card>

        <Card className="p-5 bg-white space-y-3">
          <h2 className="text-sm font-heading font-bold text-[#1F1F1F]">Remboursements ({refunds.length})</h2>
          {refunds.length === 0 ? <p className="text-xs text-[#1F1F1F]/60">Aucun remboursement.</p> : refunds.map((r: any) => (
            <div key={r.id} className="border border-[#1F1F1F]/10 rounded-xl px-3 py-2 text-xs">
              <div className="font-heading font-bold">{formatFCFA(Number(r.amount_xof || 0))} · {r.status}</div>
              <div className="text-[#1F1F1F]/60">{r.reason}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

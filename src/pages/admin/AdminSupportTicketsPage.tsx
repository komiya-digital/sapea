import React, { useCallback, useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { adminModerationService, type SupportTicketView } from '@/services/adminModerationService';
import { formatDateFR } from '@/lib/utils';

const STATUS_LABELS: Record<string, string> = {
  open: 'Ouverte',
  under_review: 'Sous révision',
  waiting_customer: 'En attente du client',
  waiting_seller: 'En attente du vendeur',
  resolved: 'Résolue',
  rejected: 'Rejetée',
  escalated: 'Escalée',
};

export const AdminSupportTicketsPage: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicketView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { tickets: data, error: err } = await adminModerationService.getSupportTickets();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setTickets(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = tickets.filter((t) => {
    const q = search.trim().toLowerCase();
    return !q || t.subject.toLowerCase().includes(q) || (t.buyer_name || '').toLowerCase().includes(q) || (t.category || '').toLowerCase().includes(q);
  });

  const handleStatus = async (id: string, status: string) => {
    const { error: err } = await adminModerationService.setSupportTicketStatus(id, status);
    if (err) {
      setError(err.message);
      return;
    }
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Réclamations et Tickets Support</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Suivi des demandes d'assistance des acheteurs (statuts : open, under_review, waiting_customer, waiting_seller, resolved, rejected, escalated).
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher sujet, acheteur ou catégorie..."
          className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
        />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des tickets...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun ticket trouvé</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Sujet</th>
                <th className="px-4 py-3 text-left">Auteur</th>
                <th className="px-4 py-3 text-left">Catégorie</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-left">Date</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 max-w-[220px] truncate">{t.subject}</td>
                  <td className="px-4 py-3">{t.buyer_name || '—'}</td>
                  <td className="px-4 py-3">{t.category || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={t.status === 'resolved' ? 'green' : t.status === 'rejected' ? 'charcoal' : t.status === 'escalated' ? 'orange' : 'outline'} size="sm">
                      {STATUS_LABELS[t.status] || t.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{formatDateFR(t.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {t.status === 'open' && (
                        <button type="button" onClick={() => handleStatus(t.id, 'under_review')} className="text-xs font-heading font-bold text-[#0B5D3B] hover:underline">
                          Sous-revue
                        </button>
                      )}
                      {['under_review', 'waiting_customer', 'waiting_seller'].includes(t.status) && (
                        <button type="button" onClick={() => handleStatus(t.id, 'resolved')} className="text-xs font-heading font-bold text-[#0B5D3B] hover:underline">
                          Résoudre
                        </button>
                      )}
                      {['open', 'under_review'].includes(t.status) && (
                        <button type="button" onClick={() => handleStatus(t.id, 'rejected')} className="text-xs font-heading font-bold text-red-600 hover:underline">
                          Rejeter
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminModerationService } from '@/services/adminModerationService';
import { formatDateFR } from '@/lib/utils';

interface NotificationRow {
  id: string;
  audience: string;
  title: string;
  body: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export const AdminNotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [newAudience, setNewAudience] = useState<'buyer' | 'seller' | 'admin'>('buyer');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newType, setNewType] = useState('info');

  const load = useCallback(async () => {
    setLoading(true);
    const { notifications: data, error: err } = await adminModerationService.getAdminNotifications();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setNotifications(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    const { error: err } = await adminModerationService.createPlatformNotification({
      audience: newAudience,
      title: newTitle.trim(),
      body: newBody.trim(),
      type: newType,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setNewTitle('');
    setNewBody('');
    setFeedback('Notification créée.');
    setTimeout(() => setFeedback(null), 3000);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Centre de Notifications Administratives</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Notifications internes créées pour les acheteurs, vendeurs ou administrateurs.
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">
          {feedback}
        </div>
      )}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      {/* Formulaire */}
      <Card className="p-5 bg-white">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2">
          <Send className="w-4 h-4" /> Créer une notification
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Audience
            <select
              value={newAudience}
              onChange={(e) => setNewAudience(e.target.value as 'buyer' | 'seller' | 'admin')}
              className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs"
            >
              <option value="buyer">Acheteurs</option>
              <option value="seller">Vendeurs</option>
              <option value="admin">Administrateurs</option>
            </select>
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Titre
            <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs" />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Type
            <input type="text" value={newType} onChange={(e) => setNewType(e.target.value)} className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs" />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Message
            <input type="text" value={newBody} onChange={(e) => setNewBody(e.target.value)} required className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs" />
          </label>
          <div>
            <button type="submit" className="w-full text-xs font-heading font-bold px-4 py-2 rounded-lg bg-[#0B5D3B] text-white">Envoyer</button>
          </div>
        </form>
      </Card>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des notifications...</Card>
      ) : notifications.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune notification admin</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Titre</th>
                <th className="px-4 py-3 text-left">Audience</th>
                <th className="px-4 py-3 text-left">Type</th>
                <th className="px-4 py-3 text-left">Message</th>
                <th className="px-4 py-3 text-left">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {notifications.map((n) => (
                <tr key={n.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 font-heading font-bold text-[#1F1F1F]">{n.title}</td>
                  <td className="px-4 py-3">{n.audience}</td>
                  <td className="px-4 py-3">{n.type}</td>
                  <td className="px-4 py-3 text-[#1F1F1F]/70 max-w-[240px] truncate">{n.body}</td>
                  <td className="px-4 py-3">{formatDateFR(n.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

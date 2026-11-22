import React, { useState } from 'react';
import { Bell, Package, Wallet, AlertTriangle, CheckCircle2, X } from 'lucide-react';

export type NotificationType = 'order_new' | 'order_shipped' | 'order_delivered' | 'wallet_low' | 'wallet_credited' | 'product_approved' | 'product_rejected';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  action_url?: string;
}

const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    type: 'order_new',
    title: 'Nouvelle commande reçue',
    message: 'La commande sub-ord-2026-001 (25 000 FCFA) vous a été transmise. Confirmez-la rapidement.',
    read: false,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    action_url: '/vendeur/commandes',
  },
  {
    id: 'notif-2',
    type: 'wallet_low',
    title: 'Solde de portefeuille faible',
    message: 'Votre solde disponible est tombé à 2 400 FCFA. Rechargez avant de nouvelles commandes.',
    read: false,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    action_url: '/vendeur/portefeuille',
  },
  {
    id: 'notif-3',
    type: 'product_approved',
    title: 'Produit approuvé',
    message: 'Votre article « Chemise Lin Ivoire Brodée » est désormais visible dans le catalogue SAPÉA.',
    read: true,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 'notif-4',
    type: 'wallet_credited',
    title: 'Recharge validée',
    message: 'Votre demande de recharge de 50 000 FCFA via Wave a été approuvée et créditée.',
    read: true,
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    action_url: '/vendeur/portefeuille',
  },
];

const notifIcon = (type: NotificationType) => {
  switch (type) {
    case 'order_new':
    case 'order_shipped':
    case 'order_delivered':
      return <Package className="w-5 h-5 text-blue-600" />;
    case 'wallet_low':
      return <AlertTriangle className="w-5 h-5 text-amber-600" />;
    case 'wallet_credited':
      return <Wallet className="w-5 h-5 text-[#0B5D3B]" />;
    case 'product_approved':
      return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
    case 'product_rejected':
      return <X className="w-5 h-5 text-red-600" />;
    default:
      return <Bell className="w-5 h-5 text-stone-400" />;
  }
};

/** Centre de notifications SAPÉA — utilisable dans n'importe quel layout */
export const NotificationCenter: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  const markRead = (id: string) =>
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xl overflow-hidden w-full max-w-sm">
      <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#0B5D3B]" />
          <h3 className="font-bold text-stone-900 text-sm">Notifications</h3>
          {unreadCount > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#F7931E] text-white text-[10px] font-bold">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs text-[#0B5D3B] font-semibold hover:underline"
            >
              Tout lire
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-stone-100 rounded-lg text-stone-400 hover:text-stone-700 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[400px] overflow-y-auto divide-y divide-stone-100">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-stone-400 text-sm">
            <Bell className="w-10 h-10 text-stone-200 mx-auto mb-2" />
            Aucune notification
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markRead(notif.id)}
              className={`flex items-start gap-3 px-5 py-4 cursor-pointer transition ${
                !notif.read ? 'bg-[#0B5D3B]/5 hover:bg-[#0B5D3B]/8' : 'hover:bg-stone-50'
              }`}
            >
              <div className="mt-0.5 shrink-0">{notifIcon(notif.type)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-semibold truncate ${!notif.read ? 'text-stone-900' : 'text-stone-700'}`}>
                    {notif.title}
                  </p>
                  {!notif.read && (
                    <span className="shrink-0 w-2 h-2 rounded-full bg-[#F7931E]"></span>
                  )}
                </div>
                <p className="text-xs text-stone-500 mt-0.5 line-clamp-2">{notif.message}</p>
                <p className="text-[10px] text-stone-400 mt-1">
                  {new Date(notif.created_at).toLocaleString('fr-CI', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="px-5 py-3 border-t border-stone-100 text-center">
        <button className="text-xs text-stone-500 hover:text-stone-900 font-medium transition">
          Voir toutes les notifications
        </button>
      </div>
    </div>
  );
};

/** Bouton cloche avec badge (à intégrer dans les headers) */
export const NotificationBell: React.FC = () => {
  const [open, setOpen] = useState(false);
  const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 rounded-xl hover:bg-stone-100 text-stone-600 hover:text-stone-900 transition"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#F7931E] text-white text-[9px] font-bold flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-50">
            <NotificationCenter onClose={() => setOpen(false)} />
          </div>
        </>
      )}
    </div>
  );
};

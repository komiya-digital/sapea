import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, LogOut, Shield } from 'lucide-react';
import type { AdminAccessContext } from '@/services/adminRbacService';
import { useAuth } from '@/context/AuthContext';

interface AdminTopbarProps {
  adminContext: AdminAccessContext;
  onOpenMobileMenu: () => void;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({ adminContext, onOpenMobileMenu }) => {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    if (q.includes('vend')) navigate('/admin/vendeurs');
    else if (q.includes('prod')) navigate('/admin/produits');
    else if (q.includes('comm') || q.includes('ord')) navigate('/admin/commandes');
    else if (q.includes('wall') || q.includes('rech')) navigate('/admin/wallets');
    else if (q.includes('litig')) navigate('/admin/litiges');
    else navigate(`/admin/produits?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#1F1F1F]/10 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 max-w-xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Ouvrir le menu administrateur"
          className="lg:hidden p-2 rounded-lg text-[#1F1F1F] hover:bg-[#F8F6F1] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <form onSubmit={handleGlobalSearch} className="relative flex-1">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un vendeur, produit, commande, recharge..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#F8F6F1] text-xs sm:text-sm text-[#1F1F1F] placeholder:text-[#1F1F1F]/45 focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </form>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications administrateur"
            className="relative p-2 rounded-lg text-[#1F1F1F]/75 hover:bg-[#F8F6F1] hover:text-[#0B5D3B] transition-colors"
          >
            <Bell className="w-5 h-5" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-[#1F1F1F]/10 p-3 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-[#1F1F1F]/10">
                <span className="text-xs font-heading font-bold text-[#1F1F1F]">Notifications</span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/admin/notifications');
                  }}
                  className="text-[11px] font-semibold text-[#0B5D3B] hover:underline"
                >
                  Centre complet
                </button>
              </div>
              <p className="text-xs text-[#1F1F1F]/65 py-4 text-center">
                Les alertes en temps réel s’affichent ici dès la connexion aux flux Supabase.
              </p>
            </div>
          )}
        </div>

        {/* Admin Profile Badge */}
        <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-[#1F1F1F]/10">
          <div className="w-8 h-8 rounded-full bg-[#0B5D3B] text-white flex items-center justify-center font-heading font-bold text-xs">
            <Shield className="w-4 h-4 text-[#F7931E]" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-heading font-bold text-[#1F1F1F]">
              {profile?.full_name || 'Administrateur SAPÉA'}
            </span>
            <span className="text-[10px] font-semibold text-[#16A085]">{adminContext.roleLabel}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            await signOut();
            navigate('/connexion');
          }}
          title="Déconnexion"
          className="p-2 rounded-lg text-[#1F1F1F]/65 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

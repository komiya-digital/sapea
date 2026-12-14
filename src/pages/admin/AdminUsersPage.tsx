import React, { useCallback, useEffect, useState } from 'react';
import { Search, Power, PowerOff, UserCog, ShieldAlert } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  adminRbacService,
  ADMIN_ROLE_LABELS,
  ALL_ADMIN_ROLE_CODES,
  type AdminRoleCode,
} from '@/services/adminRbacService';
import { formatDateFR } from '@/lib/utils';

interface AdminUserRow {
  userId: string;
  email: string | null;
  fullName: string | null;
  roleCode: AdminRoleCode | null;
  roleLabel: string | null;
  isActive: boolean;
  hasProfile: boolean;
  createdAt?: string;
}

type RoleCode = AdminRoleCode;

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { users: data, error: err } = await adminRbacService.getAdminUsers();
    if (err) setError(err.message);
    else {
      setError(null);
      setUsers(
        (data || []).map((u: any) => ({
          userId: u.userId,
          email: u.email ?? null,
          fullName: u.fullName ?? null,
          roleCode: (u.roleCode as RoleCode) ?? null,
          roleLabel: u.roleLabel ?? null,
          isActive: Boolean(u.isActive),
          hasProfile: Boolean(u.hasProfile),
          createdAt: u.createdAt,
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  const notify = (m: string) => { setFeedback(m); setTimeout(() => setFeedback(null), 3500); };

  const toggleActive = async (u: AdminUserRow) => {
    setBusyId(u.userId);
    const { error: err } = await adminRbacService.setAdminProfileActive(u.userId, !u.isActive);
    setBusyId(null);
    if (err) { setError(err.message); return; }
    notify(`Profil « ${u.fullName || u.email} » ${!u.isActive ? 'activé' : 'désactivé'}.`);
    await load();
  };

  const changeRole = async (u: AdminUserRow, code: RoleCode) => {
    setBusyId(u.userId);
    const { error: err } = await adminRbacService.assignAdminRole(u.userId, code);
    setBusyId(null);
    if (err) { setError(err.message); return; }
    notify(`Rôle de « ${u.fullName || u.email} » mis à jour : ${ADMIN_ROLE_LABELS[code]}.`);
    await load();
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    return !q || (u.fullName || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Utilisateurs Administrateurs</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Comptes disposant du rôle « admin » et attribution de leur sous-rôle parmi les 6 rôles SAPÉA.</p>
      </div>

      <div className="p-4 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex gap-2">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          L’attribution du rôle <strong>Super Administrateur</strong> n’est possible que par un super_admin (contrôle serveur/RLS via
          la permission <span className="font-mono">admin.users.manage</span>). Les autres rôles suivent la matrice de permissions
          visible dans la page « Rôles et permissions ». Sans profil granulaire, un compte admin initial conserve un accès complet
          de compatibilité.
        </span>
      </div>

      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un administrateur..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des administrateurs...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><UserCog className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucun administrateur trouvé</p>
          <p className="text-xs text-[#1F1F1F]/65 mt-1">Les comptes avec <span className="font-mono">profiles.role = &apos;admin&apos;</span> apparaîtront ici.</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Administrateur</th>
              <th className="px-4 py-3 text-left">Sous-rôle actuel</th>
              <th className="px-4 py-3 text-left">Attribuer un rôle</th>
              <th className="px-4 py-3 text-left">Statut profil</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((u) => (
                <tr key={u.userId} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3">
                    <div className="font-heading font-bold text-[#1F1F1F]">{u.fullName || '—'}</div>
                    <div className="text-[#1F1F1F]/50">{u.email || u.userId.slice(0, 8)}</div>
                    {u.createdAt && <div className="text-[#1F1F1F]/40">{formatDateFR(u.createdAt)}</div>}
                  </td>
                  <td className="px-4 py-3">
                    {u.roleLabel || (u.roleCode ? ADMIN_ROLE_LABELS[u.roleCode] : 'Non attribué (accès complet de compatibilité)')}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-[#1F1F1F]/20 p-1.5 text-xs bg-white max-w-[220px]"
                      value={u.roleCode || ''}
                      disabled={busyId === u.userId}
                      onChange={(e) => { if (e.target.value) void changeRole(u, e.target.value as RoleCode); }}
                    >
                      <option value="">Choisir un rôle…</option>
                      {ALL_ADMIN_ROLE_CODES.map((code) => (
                        <option key={code} value={code}>{ADMIN_ROLE_LABELS[code]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.hasProfile && !u.isActive ? 'charcoal' : 'green'} size="sm">
                      {!u.hasProfile ? 'Sans profil granulaire' : u.isActive ? 'Actif' : 'Désactivé'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.hasProfile ? (
                      <Button variant={u.isActive ? 'outline' : 'primary'} size="sm" disabled={busyId === u.userId} onClick={() => void toggleActive(u)}>
                        {u.isActive ? <><PowerOff className="w-3.5 h-3.5 mr-1" /> Désactiver</> : <><Power className="w-3.5 h-3.5 mr-1" /> Activer</>}
                      </Button>
                    ) : (
                      <span className="text-[#1F1F1F]/50">—</span>
                    )}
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

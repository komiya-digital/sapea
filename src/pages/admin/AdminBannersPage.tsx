import React, { useCallback, useEffect, useState } from 'react';
import { Search, Plus, Power, PowerOff, Trash2, Image as ImageIcon } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminMarketingService, type MarketingBanner } from '@/services/adminMarketingService';
import { formatDateFR } from '@/lib/utils';

const PLACEMENTS = ['home_hero', 'home_mid', 'catalog_top', 'seller_banner'] as const;

export const AdminBannersPage: React.FC = () => {
  const [banners, setBanners] = useState<MarketingBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ title: '', subtitle: '', image_url: '', link_url: '', placement: 'home_hero', sort_order: '0', starts_at: '', ends_at: '' });

  const load = useCallback(async () => {
    setLoading(true);
    const { banners: data, error: err } = await adminMarketingService.getBanners();
    if (err) setError(err.message); else { setError(null); setBanners(data || []); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const notify = (msg: string) => { setFeedback(msg); setTimeout(() => setFeedback(null), 3000); };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error: err } = await adminMarketingService.createBanner({
      title: form.title.trim(), subtitle: form.subtitle.trim() || undefined, image_url: form.image_url.trim() || undefined,
      link_url: form.link_url.trim() || undefined, placement: form.placement, sort_order: parseInt(form.sort_order || '0', 10) || 0,
      starts_at: form.starts_at || undefined, ends_at: form.ends_at || undefined,
    });
    if (err) { setError(err.message); return; }
    setForm({ title: '', subtitle: '', image_url: '', link_url: '', placement: 'home_hero', sort_order: '0', starts_at: '', ends_at: '' });
    notify('Bannière créée.'); await load();
  };

  const toggle = async (b: MarketingBanner) => {
    const { error: err } = await adminMarketingService.setBannerActive(b.id, !b.is_active);
    if (err) { setError(err.message); return; }
    notify(`Bannière « ${b.title} » ${!b.is_active ? 'activée' : 'désactivée'}.`); await load();
  };

  const remove = async (b: MarketingBanner) => {
    const { error: err } = await adminMarketingService.deleteBanner(b.id);
    if (err) { setError(err.message); return; }
    notify(`Bannière « ${b.title} » supprimée.`); await load();
  };

  const filtered = banners.filter((b) => !search.trim() || b.title.toLowerCase().includes(search.trim().toLowerCase()));
  const inputCls = 'mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Gestion des Bannières</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Bannières d’accueil et programmation des emplacements marketing SAPÉA.</p>
      </div>
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <Card className="p-5 bg-white border border-[#1F1F1F]/10">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2"><Plus className="w-4 h-4" /> Ajouter une bannière</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Titre<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Sous-titre<input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Emplacement
            <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} className={inputCls}>
              {PLACEMENTS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">URL de l’image<input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Lien de destination<input value={form.link_url} onChange={(e) => setForm({ ...form, link_url: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Ordre d’affichage<input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Début<input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Fin<input type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} className={inputCls} /></label>
          <Button type="submit" size="sm">Créer la bannière</Button>
        </form>
      </Card>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher une bannière..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des bannières...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><ImageIcon className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune bannière trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Bannière</th><th className="px-4 py-3 text-left">Emplacement</th><th className="px-4 py-3 text-left">Ordre</th><th className="px-4 py-3 text-left">Créée le</th><th className="px-4 py-3 text-left">Statut</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3"><div className="font-heading font-bold text-[#1F1F1F]">{b.title}</div><div className="text-[#1F1F1F]/50">{b.subtitle || b.link_url || '—'}</div></td>
                  <td className="px-4 py-3">{b.placement}</td><td className="px-4 py-3">{b.sort_order}</td>
                  <td className="px-4 py-3">{formatDateFR(b.created_at)}</td>
                  <td className="px-4 py-3"><Badge variant={b.is_active ? 'green' : 'charcoal'} size="sm">{b.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center justify-end gap-1.5">
                    <Button variant={b.is_active ? 'outline' : 'primary'} size="sm" onClick={() => toggle(b)}>{b.is_active ? <><PowerOff className="w-3.5 h-3.5 mr-1" /> Désactiver</> : <><Power className="w-3.5 h-3.5 mr-1" /> Activer</>}</Button>
                    <Button variant="danger" size="sm" onClick={() => remove(b)}><Trash2 className="w-3.5 h-3.5 mr-1" /> Supprimer</Button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

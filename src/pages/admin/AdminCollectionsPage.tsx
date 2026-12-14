import React, { useCallback, useEffect, useState } from 'react';
import { Search, Plus, Power, PowerOff, Trash2, Layers } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminMarketingService, type MarketingCollection } from '@/services/adminMarketingService';
import { categoryService, type Category } from '@/services/categoryService';
import { formatDateFR } from '@/lib/utils';

export const AdminCollectionsPage: React.FC = () => {
  const [collections, setCollections] = useState<MarketingCollection[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ title: '', slug: '', description: '', image_url: '', category_id: '', sort_order: '0' });

  const load = useCallback(async () => {
    setLoading(true);
    const [{ collections: data, error: err }, cats] = await Promise.all([
      adminMarketingService.getCollections(),
      categoryService.getCategories(),
    ]);
    if (err) setError(err.message); else { setError(null); setCollections(data || []); }
    setCategories(cats);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  const notify = (m: string) => { setFeedback(m); setTimeout(() => setFeedback(null), 3000); };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error: err } = await adminMarketingService.createCollection({
      title: form.title.trim(), slug: form.slug.trim(), description: form.description.trim() || undefined,
      image_url: form.image_url.trim() || undefined, category_id: form.category_id || undefined,
      sort_order: parseInt(form.sort_order || '0', 10) || 0,
    });
    if (err) { setError(err.message); return; }
    setForm({ title: '', slug: '', description: '', image_url: '', category_id: '', sort_order: '0' });
    notify('Collection créée.'); await load();
  };

  const toggle = async (c: MarketingCollection) => {
    const { error: err } = await adminMarketingService.setCollectionActive(c.id, !c.is_active);
    if (err) { setError(err.message); return; }
    notify(`Collection « ${c.title} » ${!c.is_active ? 'activée' : 'désactivée'}.`); await load();
  };

  const remove = async (c: MarketingCollection) => {
    const { error: err } = await adminMarketingService.deleteCollection(c.id);
    if (err) { setError(err.message); return; }
    notify(`Collection « ${c.title} » supprimée.`); await load();
  };

  const filtered = collections.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.title.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q);
  });
  const inputCls = 'mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Collections Mises en Avant</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Sélections éditoriales et rayons vedettes de la marketplace.</p>
      </div>
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <Card className="p-5 bg-white border border-[#1F1F1F]/10">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2"><Plus className="w-4 h-4" /> Ajouter une collection</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Titre<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Slug<input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">URL de l’image<input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Catégorie (optionnel)
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className={inputCls}>
              <option value="">Aucune</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Ordre<input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className={inputCls} /></label>
          <Button type="submit" size="sm">Créer la collection</Button>
        </form>
      </Card>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par titre ou slug..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des collections...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><Layers className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune collection trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Collection</th><th className="px-4 py-3 text-left">Slug</th><th className="px-4 py-3 text-left">Ordre</th><th className="px-4 py-3 text-left">Créée le</th><th className="px-4 py-3 text-left">Statut</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3"><div className="font-heading font-bold text-[#1F1F1F]">{c.title}</div><div className="text-[#1F1F1F]/50">{c.description || '—'}</div></td>
                  <td className="px-4 py-3">{c.slug}</td><td className="px-4 py-3">{c.sort_order}</td>
                  <td className="px-4 py-3">{formatDateFR(c.created_at)}</td>
                  <td className="px-4 py-3"><Badge variant={c.is_active ? 'green' : 'charcoal'} size="sm">{c.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center justify-end gap-1.5">
                    <Button variant={c.is_active ? 'outline' : 'primary'} size="sm" onClick={() => toggle(c)}>{c.is_active ? <><PowerOff className="w-3.5 h-3.5 mr-1" /> Désactiver</> : <><Power className="w-3.5 h-3.5 mr-1" /> Activer</>}</Button>
                    <Button variant="danger" size="sm" onClick={() => remove(c)}><Trash2 className="w-3.5 h-3.5 mr-1" /> Supprimer</Button>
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

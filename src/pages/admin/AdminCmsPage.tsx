import React, { useCallback, useEffect, useState } from 'react';
import { Search, Plus, Power, PowerOff, Trash2, FileText, Pencil } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminMarketingService, type CmsPage, type CmsPageKind } from '@/services/adminMarketingService';
import { formatDateFR } from '@/lib/utils';

const KIND_LABELS: Record<CmsPageKind, string> = {
  faq: 'FAQ',
  cgu: 'CGU',
  privacy: 'Confidentialité',
  returns: 'Retours & remboursements',
  about: 'À propos',
  other: 'Autre',
};

const emptyForm = { slug: '', title: '', kind: 'other' as CmsPageKind, content: '', is_published: false, sort_order: '0' };

export const AdminCmsPage: React.FC = () => {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { pages: data, error: err } = await adminMarketingService.getCmsPages();
    if (err) setError(err.message); else { setError(null); setPages(data || []); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  const notify = (m: string) => { setFeedback(m); setTimeout(() => setFeedback(null), 3000); };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error: err } = await adminMarketingService.saveCmsPage(
      {
        slug: form.slug.trim(), title: form.title.trim(), kind: form.kind, content: form.content,
        is_published: form.is_published, sort_order: parseInt(form.sort_order || '0', 10) || 0,
      },
      editingId || undefined
    );
    if (err) { setError(err.message); return; }
    setForm(emptyForm); setEditingId(null);
    notify(editingId ? 'Page CMS mise à jour.' : 'Page CMS créée.'); await load();
  };

  const startEdit = (p: CmsPage) => {
    setEditingId(p.id);
    setForm({ slug: p.slug, title: p.title, kind: p.kind, content: p.content, is_published: p.is_published, sort_order: String(p.sort_order) });
  };

  const toggle = async (p: CmsPage) => {
    const { error: err } = await adminMarketingService.setCmsPublished(p.id, !p.is_published);
    if (err) { setError(err.message); return; }
    notify(`Page « ${p.title} » ${!p.is_published ? 'publiée' : 'dépubliée'}.`); await load();
  };

  const remove = async (p: CmsPage) => {
    const { error: err } = await adminMarketingService.deleteCmsPage(p.id);
    if (err) { setError(err.message); return; }
    notify(`Page « ${p.title} » supprimée.`); await load();
  };

  const filtered = pages.filter((p) => {
    const q = search.trim().toLowerCase();
    return !q || p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
  });
  const inputCls = 'mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Contenus CMS</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">FAQ, CGU, politique de confidentialité, retours et pages éditoriales publiées sur SAPÉA.</p>
      </div>
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <Card className="p-5 bg-white border border-[#1F1F1F]/10">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2">
          {editingId ? <Pencil className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {editingId ? 'Modifier la page' : 'Ajouter une page'}
          {editingId && (
            <button type="button" className="ml-2 text-xs text-[#0B5D3B] underline" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Annuler l’édition
            </button>
          )}
        </h2>
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Titre<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></label>
            <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Slug<input required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inputCls} /></label>
            <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Type
              <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as CmsPageKind })} className={inputCls}>
                {Object.entries(KIND_LABELS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
              </select>
            </label>
            <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Ordre<input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} className={inputCls} /></label>
          </div>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Contenu (texte, sauts de ligne conservés)
            <textarea required rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className={inputCls} />
          </label>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs font-heading font-semibold text-[#1F1F1F]">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
              Publier immédiatement
            </label>
            <Button type="submit" size="sm">{editingId ? 'Enregistrer les modifications' : 'Créer la page'}</Button>
          </div>
        </form>
      </Card>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par titre ou slug..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des pages CMS...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><FileText className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune page CMS trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Page</th><th className="px-4 py-3 text-left">Slug</th><th className="px-4 py-3 text-left">Type</th><th className="px-4 py-3 text-left">Mise à jour</th><th className="px-4 py-3 text-left">Statut</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 font-heading font-bold text-[#1F1F1F]">{p.title}</td>
                  <td className="px-4 py-3">{p.slug}</td>
                  <td className="px-4 py-3">{KIND_LABELS[p.kind] || p.kind}</td>
                  <td className="px-4 py-3">{formatDateFR(p.updated_at)}</td>
                  <td className="px-4 py-3"><Badge variant={p.is_published ? 'green' : 'charcoal'} size="sm">{p.is_published ? 'Publiée' : 'Brouillon'}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center justify-end gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => startEdit(p)}><Pencil className="w-3.5 h-3.5 mr-1" /> Modifier</Button>
                    <Button variant={p.is_published ? 'outline' : 'primary'} size="sm" onClick={() => toggle(p)}>{p.is_published ? <><PowerOff className="w-3.5 h-3.5 mr-1" /> Dépublier</> : <><Power className="w-3.5 h-3.5 mr-1" /> Publier</>}</Button>
                    <Button variant="danger" size="sm" onClick={() => remove(p)}><Trash2 className="w-3.5 h-3.5 mr-1" /> Supprimer</Button>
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

import React, { useCallback, useEffect, useState } from 'react';
import { FolderTree, Plus, Search, Power, PowerOff } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { categoryService, type Category } from '@/services/categoryService';

type Filter = 'all' | 'active' | 'inactive';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newIcon, setNewIcon] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const data = await categoryService.getCategories();
    setCategories(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = categories.filter((c) => {
    const matchFilter = filter === 'all' || (filter === 'active' ? c.is_active : !c.is_active);
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q || c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newSlug.trim()) return;
    const { error: err } = await categoryService.createCategory({
      name: newName.trim(),
      slug: newSlug.trim(),
      icon: newIcon.trim() || undefined,
      description: newDescription.trim() || undefined,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setNewName('');
    setNewSlug('');
    setNewIcon('');
    setNewDescription('');
    setFeedback('Catégorie créée.');
    setTimeout(() => setFeedback(null), 3000);
    await load();
  };

  const handleToggle = async (c: Category) => {
    const { error: err } = await categoryService.setActive(c.id, !c.is_active);
    if (err) {
      setError(err.message);
      return;
    }
    setFeedback(`Statut de « ${c.name} » mis à jour.`);
    setTimeout(() => setFeedback(null), 3000);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Catégories & Sous-catégories</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Configuration des rayons du catalogue SAPÉA (Homme, Femme, Enfant, Chaussures, Accessoires, Sacs, Bijoux, Beauté).
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">
          {feedback}
        </div>
      )}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      {/* Recherche + filtres */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom ou slug..."
            className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-[#F8F6F1] p-1 rounded-xl border border-[#1F1F1F]/10 text-xs font-heading font-semibold">
          {(['all', 'active', 'inactive'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg transition ${
                filter === f ? 'bg-[#0B5D3B] text-white shadow-sm' : 'text-[#1F1F1F]/70 hover:bg-[#1F1F1F]/5'
              }`}
            >
              {f === 'all' ? 'Toutes' : f === 'active' ? 'Actives' : 'Inactives'}
            </button>
          ))}
        </div>
      </div>

      {/* Formulaire d'ajout */}
      <Card className="p-5 bg-white border border-[#1F1F1F]/10">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Ajouter une catégorie
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Nom
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs"
            />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Slug
            <input
              type="text"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs"
            />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Icône
            <input
              type="text"
              value={newIcon}
              onChange={(e) => setNewIcon(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs"
            />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Description
            <input
              type="text"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs"
            />
          </label>
          <div className="sm:col-span-4">
            <Button type="submit" size="sm">Créer la catégorie</Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des catégories...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3">
            <FolderTree className="w-6 h-6" />
          </div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune catégorie trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Nom</th>
                <th className="px-4 py-3 text-left">Slug</th>
                <th className="px-4 py-3 text-left">Icône</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 font-heading font-bold text-[#1F1F1F]">{c.name}</td>
                  <td className="px-4 py-3">{c.slug}</td>
                  <td className="px-4 py-3">{c.icon || '—'}</td>
                  <td className="px-4 py-3 text-[#1F1F1F]/70">{c.description || '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={c.is_active ? 'green' : 'charcoal'} size="sm">
                      {c.is_active ? 'Active' : 'Inactif'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant={c.is_active ? 'outline' : 'primary'}
                      size="sm"
                      onClick={() => handleToggle(c)}
                    >
                      {c.is_active ? (
                        <>
                          <PowerOff className="w-3.5 h-3.5 mr-1" /> Désactiver
                        </>
                      ) : (
                        <>
                          <Power className="w-3.5 h-3.5 mr-1" /> Activer
                        </>
                      )}
                    </Button>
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

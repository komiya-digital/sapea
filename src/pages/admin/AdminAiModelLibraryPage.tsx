import React, { useCallback, useEffect, useState } from 'react';
import { Box, Search, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminAiService, type AiModelReference } from '@/services/adminAiService';

type Filter = 'all' | 'active' | 'inactive';

export const AdminAiModelLibraryPage: React.FC = () => {
  const [references, setReferences] = useState<AiModelReference[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { references: data, error: err } = await adminAiService.getAiModelReferences();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setReferences(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = references.filter((r) => {
    const matchFilter = filter === 'all' || (filter === 'active' ? r.is_active : !r.is_active);
    const q = search.trim().toLowerCase();
    const matchSearch = !q || r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) return;
    const { error: err } = await adminAiService.createAiModelReference({
      code: newCode.trim(),
      name: newName.trim(),
      description: newDescription.trim() || undefined,
      image_url: newImageUrl.trim() || undefined,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setNewCode('');
    setNewName('');
    setNewDescription('');
    setNewImageUrl('');
    setFeedback('Référence ajoutée.');
    setTimeout(() => setFeedback(null), 3000);
    await load();
  };

  const handleToggle = async (r: AiModelReference) => {
    const { error: err } = await adminAiService.setAiModelActive(r.id, !r.is_active);
    if (err) {
      setError(err.message);
      return;
    }
    setFeedback(`Référence « ${r.name} » mise à jour.`);
    setTimeout(() => setFeedback(null), 3000);
    await load();
  };

  const handleDelete = async (r: AiModelReference) => {
    if (!window.confirm(`Supprimer la référence « ${r.name} » ? Cette action est irréversible.`)) return;
    const { error: err } = await adminAiService.deleteAiModelReference(r.id);
    if (err) {
      setError(err.message);
      return;
    }
    setFeedback('Référence supprimée.');
    setTimeout(() => setFeedback(null), 3000);
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Bibliothèque de Mannequins IA</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Images de référence utilisées pour générer les photographies de produits. Ce ne sont pas des produits commerciaux.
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
            placeholder="Rechercher par code ou nom..."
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
          <Box className="w-4 h-4" /> Ajouter une référence de mannequin
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Code
            <input type="text" value={newCode} onChange={(e) => setNewCode(e.target.value)} required className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs" />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Nom
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} required className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs" />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            Description
            <input type="text" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs" />
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">
            URL image
            <input type="text" value={newImageUrl} onChange={(e) => setNewImageUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs" />
          </label>
          <div>
            <button type="submit" className="w-full text-xs font-heading font-bold px-4 py-2 rounded-lg bg-[#0B5D3B] text-white">Ajouter</button>
          </div>
        </form>
      </Card>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des références...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune référence trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide">
              <tr>
                <th className="px-4 py-3 text-left">Code</th>
                <th className="px-4 py-3 text-left">Nom</th>
                <th className="px-4 py-3 text-left">Description</th>
                <th className="px-4 py-3 text-left">Image</th>
                <th className="px-4 py-3 text-left">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3 font-mono">{r.code}</td>
                  <td className="px-4 py-3 font-heading font-bold">{r.name}</td>
                  <td className="px-4 py-3 text-[#1F1F1F]/70">{r.description || '—'}</td>
                  <td className="px-4 py-3">{r.image_url ? <a href={r.image_url} target="_blank" rel="noreferrer" className="text-[#0B5D3B]">Voir</a> : '—'}</td>
                  <td className="px-4 py-3">
                    <Badge variant={r.is_active ? 'green' : 'charcoal'} size="sm">{r.is_active ? 'Active' : 'Inactif'}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button variant={r.is_active ? 'outline' : 'primary'} size="sm" onClick={() => handleToggle(r)}>
                        {r.is_active ? 'Désactiver' : 'Activer'}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(r)}>
                        <Trash2 className="w-3.5 h-3.5 mr-1" /> Supprimer
                      </Button>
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

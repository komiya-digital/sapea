import React, { useCallback, useEffect, useState } from 'react';
import { Search, Plus, Power, PowerOff, Trash2, Tag } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminMarketingService, type MarketingPromotion } from '@/services/adminMarketingService';
import { formatDateFR, formatFCFA } from '@/lib/utils';

export const AdminPromotionsPage: React.FC = () => {
  const [promotions, setPromotions] = useState<MarketingPromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ title: '', code: '', description: '', discount_type: 'percent' as 'percent' | 'fixed', discount_value: '', min_amount_xof: '', starts_at: '', ends_at: '' });

  const load = useCallback(async () => {
    setLoading(true);
    const { promotions: data, error: err } = await adminMarketingService.getPromotions();
    if (err) setError(err.message); else { setError(null); setPromotions(data || []); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);
  const notify = (m: string) => { setFeedback(m); setTimeout(() => setFeedback(null), 3000); };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(form.discount_value);
    if (!form.title.trim() || !form.code.trim() || !(value > 0)) {
      setError('Titre, code et valeur de remise positive sont requis.'); return;
    }
    const { error: err } = await adminMarketingService.createPromotion({
      title: form.title.trim(), code: form.code.trim(), description: form.description.trim() || undefined,
      discount_type: form.discount_type, discount_value: value,
      min_amount_xof: form.min_amount_xof ? parseInt(form.min_amount_xof, 10) || undefined : undefined,
      starts_at: form.starts_at || undefined, ends_at: form.ends_at || undefined,
    });
    if (err) { setError(err.message); return; }
    setForm({ title: '', code: '', description: '', discount_type: 'percent', discount_value: '', min_amount_xof: '', starts_at: '', ends_at: '' });
    notify('Promotion créée (inactive par défaut — vérifiez avant activation).'); await load();
  };

  const toggle = async (p: MarketingPromotion) => {
    const { error: err } = await adminMarketingService.setPromotionActive(p.id, !p.is_active);
    if (err) { setError(err.message); return; }
    notify(`Promotion « ${p.code} » ${!p.is_active ? 'activée' : 'désactivée'}.`); await load();
  };

  const remove = async (p: MarketingPromotion) => {
    const { error: err } = await adminMarketingService.deletePromotion(p.id);
    if (err) { setError(err.message); return; }
    notify(`Promotion « ${p.code} » supprimée.`); await load();
  };

  const filtered = promotions.filter((p) => {
    const q = search.trim().toLowerCase();
    return !q || p.title.toLowerCase().includes(q) || p.code.toLowerCase().includes(q);
  });
  const inputCls = 'mt-1 w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Promotions & Campagnes</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Codes promotionnels encadrés. Les promotions sont créées inactives et n’affectent pas la commission SAPÉA de 12 %.</p>
      </div>
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      <Card className="p-5 bg-white border border-[#1F1F1F]/10">
        <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2"><Plus className="w-4 h-4" /> Ajouter une promotion</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Titre<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Code<input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Type de remise
            <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value as 'percent' | 'fixed' })} className={inputCls}>
              <option value="percent">Pourcentage (%)</option><option value="fixed">Montant fixe (FCFA)</option>
            </select>
          </label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Valeur<input required type="number" step="any" min="0" value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Panier minimum (FCFA)<input type="number" min="0" value={form.min_amount_xof} onChange={(e) => setForm({ ...form, min_amount_xof: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Début<input type="datetime-local" value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} className={inputCls} /></label>
          <label className="block text-xs font-heading font-semibold text-[#1F1F1F]">Fin<input type="datetime-local" value={form.ends_at} onChange={(e) => setForm({ ...form, ends_at: e.target.value })} className={inputCls} /></label>
          <Button type="submit" size="sm">Créer la promotion</Button>
        </form>
      </Card>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#1F1F1F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par titre ou code..." className="pl-9 pr-4 py-2 w-full rounded-xl border border-[#1F1F1F]/20 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]" />
      </div>

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des promotions...</Card>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <div className="w-12 h-12 bg-[#0B5D3B]/10 text-[#0B5D3B] rounded-full flex items-center justify-center mx-auto mb-3"><Tag className="w-6 h-6" /></div>
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune promotion trouvée</p>
        </Card>
      ) : (
        <div className="bg-white rounded-2xl border border-[#1F1F1F]/10 overflow-hidden shadow-sapea-card">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F6F1] text-[#1F1F1F]/60 uppercase tracking-wide"><tr>
              <th className="px-4 py-3 text-left">Promotion</th><th className="px-4 py-3 text-left">Code</th><th className="px-4 py-3 text-left">Remise</th><th className="px-4 py-3 text-left">Minimum</th><th className="px-4 py-3 text-left">Créée le</th><th className="px-4 py-3 text-left">Statut</th><th className="px-4 py-3 text-right">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-[#1F1F1F]/5">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#F8F6F1]/60 transition">
                  <td className="px-4 py-3"><div className="font-heading font-bold text-[#1F1F1F]">{p.title}</div><div className="text-[#1F1F1F]/50">{p.description || '—'}</div></td>
                  <td className="px-4 py-3 font-mono">{p.code}</td>
                  <td className="px-4 py-3">{p.discount_type === 'percent' ? `${p.discount_value} %` : formatFCFA(p.discount_value)}</td>
                  <td className="px-4 py-3">{p.min_amount_xof ? formatFCFA(p.min_amount_xof) : '—'}</td>
                  <td className="px-4 py-3">{formatDateFR(p.created_at)}</td>
                  <td className="px-4 py-3"><Badge variant={p.is_active ? 'green' : 'charcoal'} size="sm">{p.is_active ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="px-4 py-3"><div className="flex items-center justify-end gap-1.5">
                    <Button variant={p.is_active ? 'outline' : 'primary'} size="sm" onClick={() => toggle(p)}>{p.is_active ? <><PowerOff className="w-3.5 h-3.5 mr-1" /> Désactiver</> : <><Power className="w-3.5 h-3.5 mr-1" /> Activer</>}</Button>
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

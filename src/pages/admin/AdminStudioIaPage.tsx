import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, UserSquare2, ImagePlus, Bot, History } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminAiService } from '@/services/adminAiService';
import { adminSettingsService } from '@/services/adminSettingsService';

export const AdminStudioIaPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modelCount, setModelCount] = useState(0);
  const [activeModelCount, setActiveModelCount] = useState(0);
  const [genCount, setGenCount] = useState(0);
  const [genSuccess, setGenSuccess] = useState(0);
  const [genFailed, setGenFailed] = useState(0);
  const [dailyLimit, setDailyLimit] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [modelsRes, gensRes, settingsRes] = await Promise.all([
      adminAiService.getAiModelReferences(),
      adminAiService.getAiProductGenerations(),
      adminSettingsService.getSettings(),
    ]);
    const err = modelsRes.error || gensRes.error || settingsRes.error;
    if (err) setError(err.message);
    const models = modelsRes.references || [];
    const gens = gensRes.generations || [];
    setModelCount(models.length);
    setActiveModelCount(models.filter((m) => m.is_active).length);
    setGenCount(gens.length);
    setGenSuccess(gens.filter((g) => g.status === 'success').length);
    setGenFailed(gens.filter((g) => g.status === 'failed').length);
    const limit = (settingsRes.settings || []).find((s) => s.key === 'ai_generation_daily_limit');
    setDailyLimit(limit ? String(limit.value) : null);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const cards = [
    { label: 'Mannequins de référence', value: String(modelCount), hint: `${activeModelCount} actif(s)`, icon: UserSquare2, to: '/admin/mannequins-ia' },
    { label: 'Générations Studio IA', value: String(genCount), hint: `${genSuccess} réussie(s) · ${genFailed} en échec`, icon: ImagePlus, to: '/admin/generations-ia' },
    { label: 'Limite quotidienne / vendeur', value: dailyLimit ?? '—', hint: 'Paramètre marketplace', icon: Sparkles, to: '/admin/parametres' },
    { label: 'Styliste IA (ATELYA)', value: 'Config.', hint: 'Prompts, budgets et recommandations', icon: Bot, to: '/admin/styliste-ia' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Studio IA SAPÉA</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">Administration des générations visuelles, des mannequins de référence et des quotas vendeurs.</p>
      </div>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}
      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement du Studio IA...</Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((c) => (
              <Link key={c.label} to={c.to}>
                <Card className="p-5 bg-white hover:border-[#0B5D3B]/40 transition h-full">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] uppercase tracking-wide text-[#1F1F1F]/55 font-heading font-bold">{c.label}</span>
                    <c.icon className="w-5 h-5 text-[#0B5D3B]" />
                  </div>
                  <div className="font-heading font-extrabold text-xl text-[#1F1F1F] mt-2">{c.value}</div>
                  <p className="text-[11px] text-[#1F1F1F]/60 mt-1">{c.hint}</p>
                </Card>
              </Link>
            ))}
          </div>
          <Card className="p-5 bg-white">
            <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-2 flex items-center gap-2"><History className="w-4 h-4" /> Traçabilité</h2>
            <p className="text-xs text-[#1F1F1F]/70">
              L’historique complet des générations est consultable dans la page dédiée. Les appels IA sont sensibles et doivent rester côté serveur (Edge Functions), jamais directement depuis le navigateur avec des clés privées.
            </p>
            <Link to="/admin/historique-ia" className="inline-block mt-3 text-xs font-heading font-bold text-[#0B5D3B] underline">Ouvrir l’historique IA</Link>
          </Card>
        </>
      )}
    </div>
  );
};

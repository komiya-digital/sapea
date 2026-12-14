import React, { useCallback, useEffect, useState } from 'react';
import { Settings } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminSettingsService, type MarketplaceSetting } from '@/services/adminSettingsService';

export const AdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<MarketplaceSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [draft, setDraft] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { settings: data, error: err } = await adminSettingsService.getSettings();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setSettings(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const selectKey = (key: string) => {
    setSelectedKey(key);
    const found = settings.find((s) => s.key === key);
    setDraft(found ? JSON.stringify(found.value, null, 2) : '');
  };

  const handleSave = async () => {
    if (!selectedKey) return;
    try {
      const parsed = JSON.parse(draft);
      const { error: err } = await adminSettingsService.updateSetting(selectedKey, parsed);
      if (err) {
        setError(err.message);
        return;
      }
      setError(null);
    } catch {
      setError('Format JSON invalide.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Paramètres Généraux</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Configuration centrale SAPÉA (nom, slogan, devise, taux de commission 12 %, délai de contestation, seuil d’alerte des portefeuilles…).
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement des paramètres...</Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-5 bg-white">
            <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3 flex items-center gap-2">
              <Settings className="w-4 h-4" /> Paramètres
            </h2>
            <select
              value={selectedKey}
              onChange={(e) => selectKey(e.target.value)}
              className="w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs mb-3"
            >
              {settings.map((s) => (
                <option key={s.key} value={s.key}>{s.key}</option>
              ))}
            </select>
            {selectedKey && (
              <>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={8}
                  className="w-full rounded-lg border border-[#1F1F1F]/20 p-3 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleSave}
                  className="mt-3 text-xs font-heading font-bold px-4 py-2 rounded-lg bg-[#0B5D3B] text-white"
                >
                  Sauvegarder
                </button>
              </>
            )}
            <div className="mt-4 space-y-2">
              {settings.map((s) => (
                <div key={s.key} className="border border-[#1F1F1F]/10 rounded-xl p-3">
                  <div className="font-mono text-xs font-bold text-[#1F1F1F]">{s.key}</div>
                  {s.description && <div className="text-[11px] text-[#1F1F1F]/60 mt-1">{s.description}</div>}
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-5 bg-white">
            <h2 className="text-sm font-heading font-bold text-[#1F1F1F] mb-3">Détail du paramètre sélectionné</h2>
            {selectedKey ? (
              <pre className="text-xs bg-[#F8F6F1] rounded-xl p-3 overflow-x-auto">
                {draft ? draft : '—'}
              </pre>
            ) : (
              <p className="text-xs text-[#1F1F1F]/60">Sélectionnez une clé.</p>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

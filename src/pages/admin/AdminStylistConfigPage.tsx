import React, { useCallback, useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { adminAiService } from '@/services/adminAiService';

export const AdminStylistConfigPage: React.FC = () => {
  const [config, setConfig] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [draft, setDraft] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const { config: data, error: err } = await adminAiService.getStylistConfig();
    if (err) {
      setError(err.message);
    } else {
      setError(null);
      setConfig(data || {});
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const keys = Object.keys(config);

  const selectKey = (key: string) => {
    setSelectedKey(key);
    setDraft(typeof config[key] === 'string' ? config[key] : JSON.stringify(config[key], null, 2));
  };

  const handleSave = async () => {
    if (!selectedKey) return;
    try {
      const parsed = JSON.parse(draft);
      const { error: err } = await adminAiService.updateStylistConfig(selectedKey, parsed);
      if (err) {
        setError(err.message);
        return;
      }
      setConfig((prev) => ({ ...prev, [selectedKey]: parsed }));
      setFeedback('Configuration sauvegardée.');
    } catch {
      setError('Format JSON invalide.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-extrabold text-[#1F1F1F]">Configuration du Styliste IA</h1>
        <p className="text-xs sm:text-sm text-[#1F1F1F]/65 mt-1">
          Nom, personnalité, instructions, ton, catégories, règles et restrictions du styliste (clé stylist_config).
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs">{error}</div>}
      {feedback && <div className="p-3 bg-[#0B5D3B]/10 border border-[#0B5D3B]/25 text-[#0B5D3B] rounded-xl text-xs font-heading font-semibold">{feedback}</div>}

      {loading ? (
        <Card className="p-12 text-center bg-white">Chargement de la configuration...</Card>
      ) : keys.length === 0 ? (
        <Card className="p-12 text-center bg-white">
          <p className="font-heading font-bold text-[#1F1F1F]">Aucune configuration</p>
        </Card>
      ) : (
        <Card className="p-5 bg-white space-y-4">
          <div>
            <label className="block text-xs font-heading font-semibold text-[#1F1F1F] mb-1">Clé à modifier</label>
            <select
              value={selectedKey}
              onChange={(e) => selectKey(e.target.value)}
              className="w-full rounded-lg border border-[#1F1F1F]/20 p-2 text-xs"
            >
              {keys.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
          {selectedKey && (
            <>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={8}
                className="w-full rounded-lg border border-[#1F1F1F]/20 p-3 text-xs font-mono"
              />
              <div>
                <button
                  type="button"
                  onClick={handleSave}
                  className="text-xs font-heading font-bold px-4 py-2 rounded-lg bg-[#0B5D3B] text-white"
                >
                  Sauvegarder
                </button>
              </div>
            </>
          )}
          <div className="space-y-2">
            <h2 className="text-xs font-heading font-bold uppercase tracking-wider text-[#0B5D3B]">Clés de configuration</h2>
            {keys.map((k) => (
              <div key={k} className="border border-[#1F1F1F]/10 rounded-xl p-3">
                <div className="font-mono text-xs font-bold text-[#1F1F1F]">{k}</div>
                <pre className="text-[11px] text-[#1F1F1F]/70 mt-1 overflow-x-auto">{JSON.stringify(config[k], null, 2)}</pre>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

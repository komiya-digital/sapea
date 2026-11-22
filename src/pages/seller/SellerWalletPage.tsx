import React, { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  Lock,
  ArrowUpCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
  Upload,
  RefreshCw,
} from 'lucide-react';
import { formatFCFA } from '@/lib/utils';
import { walletService, type WalletBalance, type WalletTransaction } from '@/services/walletService';

const TOPUP_AMOUNTS = [5000, 10000, 25000, 50000, 100000];

export const SellerWalletPage: React.FC = () => {
  const [balance, setBalance] = useState<WalletBalance | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTopupModal, setShowTopupModal] = useState(false);

  // Formulaire recharge
  const [topupAmount, setTopupAmount] = useState<number>(10000);
  const [topupCustomAmount, setTopupCustomAmount] = useState('');
  const [topupMethod, setTopupMethod] = useState<'wave' | 'orange_money' | 'mtn_money'>('wave');
  const [topupRef, setTopupRef] = useState('');
  const [topupSubmitting, setTopupSubmitting] = useState(false);
  const [topupSuccess, setTopupSuccess] = useState(false);
  const [topupError, setTopupError] = useState<string | null>(null);

  // Mock seller ID pour démo
  const SELLER_ID = 'seller-current';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const [balResult, txResult] = await Promise.all([
        walletService.getBalance(SELLER_ID),
        walletService.getTransactionHistory(SELLER_ID),
      ]);
      if (balResult.balance) setBalance(balResult.balance);
      if (txResult.transactions) setTransactions(txResult.transactions);
      setLoading(false);
    };
    load();
  }, []);

  const handleTopupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTopupError(null);
    const amount = topupCustomAmount ? parseInt(topupCustomAmount, 10) : topupAmount;
    if (!amount || amount < 1000) {
      setTopupError('Le montant minimum de recharge est de 1 000 FCFA.');
      return;
    }
    if (!topupRef.trim()) {
      setTopupError('Le numéro de référence de paiement est obligatoire.');
      return;
    }

    setTopupSubmitting(true);
    const result = await walletService.submitTopupRequest({
      seller_id: SELLER_ID,
      amount_xof: amount,
      payment_method: topupMethod,
      reference: topupRef.trim(),
    });
    setTopupSubmitting(false);

    if (result.error) {
      setTopupError(result.error.message);
    } else {
      setTopupSuccess(true);
      setTimeout(() => {
        setTopupSuccess(false);
        setShowTopupModal(false);
        setTopupRef('');
        setTopupCustomAmount('');
      }, 3500);
    }
  };

  const getTransactionIcon = (tx: WalletTransaction) => {
    switch (tx.type) {
      case 'topup':
        return <ArrowUpCircle className={`w-5 h-5 ${tx.status === 'pending' ? 'text-amber-500' : 'text-[#0B5D3B]'}`} />;
      case 'commission_reserve':
        return <Lock className="w-5 h-5 text-amber-600" />;
      case 'commission_capture':
        return <CheckCircle2 className="w-5 h-5 text-blue-600" />;
      case 'commission_release':
        return <RefreshCw className="w-5 h-5 text-green-600" />;
      default:
        return <TrendingUp className="w-5 h-5 text-stone-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900 font-serif">Mon Portefeuille Prépayé SAPÉA</h1>
        <p className="text-sm text-stone-600 mt-1">
          Gérez vos recharges et consultez votre journal de commissions (12% sur articles hors livraison).
        </p>
      </div>

      {/* Alerte réglementaire */}
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-blue-900">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold">Règle SAPÉA :</strong> Le solde du portefeuille est exclusivement dédié au règlement des commissions SAPÉA.
          Il ne peut pas être retiré ni transféré. Aucun solde négatif n'est autorisé.
          Chaque recharge est vérifiée manuellement par l'administration avant d'être créditée.
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#0B5D3B] mx-auto mb-4"></div>
        </div>
      ) : (
        <>
          {/* Cartes solde */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Wallet className="w-5 h-5 text-[#0B5D3B]" />
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Disponible</span>
              </div>
              <p className="text-2xl font-extrabold text-[#0B5D3B] font-serif">
                {formatFCFA(balance?.available_xof || 0)}
              </p>
              <p className="text-xs text-stone-500 mt-1">Prêt à couvrir de nouvelles commissions</p>
            </div>

            <div className="bg-white rounded-2xl border border-amber-200 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <Lock className="w-5 h-5 text-amber-600" />
                <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">Réservé</span>
              </div>
              <p className="text-2xl font-extrabold text-amber-700 font-serif">
                {formatFCFA(balance?.reserved_xof || 0)}
              </p>
              <p className="text-xs text-stone-500 mt-1">Bloqué sur commandes en cours (libéré si annulation)</p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-stone-400" />
                <span className="text-xs font-semibold text-stone-500 uppercase tracking-wide">Total engagé</span>
              </div>
              <p className="text-2xl font-extrabold text-stone-800 font-serif">
                {formatFCFA(balance?.total_xof || 0)}
              </p>
              <p className="text-xs text-stone-500 mt-1">Disponible + Réservé</p>
            </div>
          </div>

          {/* Alerte si solde faible */}
          {(balance?.available_xof || 0) < 5000 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-red-900">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Solde faible !</strong> Votre solde disponible est inférieur à 5 000 FCFA.
                Rechargez votre portefeuille pour continuer à accepter de nouvelles commandes.
              </div>
            </div>
          )}

          {/* Bouton Recharger */}
          <div className="flex justify-end">
            <button
              onClick={() => setShowTopupModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#0B5D3B] hover:bg-[#08482E] text-white font-semibold rounded-xl transition text-sm"
            >
              <ArrowUpCircle className="w-5 h-5" />
              Recharger mon portefeuille
            </button>
          </div>

          {/* Journal de transactions */}
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-stone-100">
              <h2 className="font-bold text-stone-900">Journal financier</h2>
              <p className="text-xs text-stone-500 mt-0.5">Toutes les opérations sont enregistrées de façon immuable.</p>
            </div>

            {transactions.length === 0 ? (
              <div className="p-10 text-center text-stone-500 text-sm">Aucune transaction enregistrée.</div>
            ) : (
              <div className="divide-y divide-stone-100">
                {transactions.map((tx) => (
                  <div key={tx.id} className="px-6 py-4 flex items-start gap-4">
                    <div className="mt-0.5 shrink-0">{getTransactionIcon(tx)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-900">{tx.description}</p>
                      {tx.reference && (
                        <p className="text-xs text-stone-400 mt-0.5 font-mono">Réf : {tx.reference}</p>
                      )}
                      <p className="text-xs text-stone-400 mt-0.5">
                        {new Date(tx.created_at).toLocaleString('fr-CI', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-sm font-bold ${
                          tx.amount_xof > 0 ? 'text-[#0B5D3B]' : 'text-red-600'
                        }`}
                      >
                        {tx.amount_xof > 0 ? '+' : ''}{formatFCFA(tx.amount_xof)}
                      </span>
                      <span
                        className={`block text-[10px] font-semibold mt-0.5 ${
                          tx.status === 'completed'
                            ? 'text-emerald-600'
                            : tx.status === 'pending'
                            ? 'text-amber-600'
                            : 'text-red-600'
                        }`}
                      >
                        {tx.status === 'completed' && 'Validé'}
                        {tx.status === 'pending' && 'En attente'}
                        {tx.status === 'failed' && 'Échoué'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Modal Recharge */}
      {showTopupModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="p-6 border-b border-stone-100">
              <h3 className="font-bold text-lg text-stone-900 font-serif">Recharger mon portefeuille</h3>
              <p className="text-xs text-stone-500 mt-1">
                Effectuez d'abord le virement, puis saisissez la référence. L'administration validera sous 24h.
              </p>
            </div>

            {topupSuccess ? (
              <div className="p-8 text-center space-y-3">
                <CheckCircle2 className="w-14 h-14 text-[#0B5D3B] mx-auto" />
                <h4 className="font-bold text-lg text-stone-900">Demande envoyée !</h4>
                <p className="text-sm text-stone-500">
                  Votre demande de recharge est en cours de vérification par l'équipe SAPÉA. Votre solde sera mis à jour sous 24h ouvrées.
                </p>
              </div>
            ) : (
              <form onSubmit={handleTopupSubmit} className="p-6 space-y-5">
                {/* Montants prédéfinis */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-2">
                    Montant à recharger (FCFA)
                  </label>
                  <div className="grid grid-cols-5 gap-2 mb-3">
                    {TOPUP_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => { setTopupAmount(amt); setTopupCustomAmount(''); }}
                        className={`py-2 text-xs font-bold rounded-xl border transition ${
                          topupAmount === amt && !topupCustomAmount
                            ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-[#0B5D3B]/40'
                        }`}
                      >
                        {amt >= 1000 ? `${amt / 1000}k` : amt}
                      </button>
                    ))}
                  </div>
                  <input
                    type="number"
                    min="1000"
                    placeholder="Autre montant..."
                    value={topupCustomAmount}
                    onChange={(e) => setTopupCustomAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30"
                  />
                </div>

                {/* Méthode de paiement */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-2">
                    Mode de paiement utilisé
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['wave', 'orange_money', 'mtn_money'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setTopupMethod(method)}
                        className={`py-2.5 text-xs font-semibold rounded-xl border transition ${
                          topupMethod === method
                            ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:border-[#0B5D3B]/40'
                        }`}
                      >
                        {method === 'wave' && '📱 Wave'}
                        {method === 'orange_money' && '🟠 Orange'}
                        {method === 'mtn_money' && '🟡 MTN'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Numéro de référence */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Référence / N° de transaction <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex : WAVE-2026-11-22-XXXX"
                    value={topupRef}
                    onChange={(e) => setTopupRef(e.target.value)}
                    className="w-full px-3 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0B5D3B]/30"
                  />
                </div>

                {/* Preuve optionnelle */}
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Capture d'écran (optionnel, ne remplace pas la vérification)
                  </label>
                  <label className="flex items-center justify-center gap-2 border border-dashed border-stone-300 rounded-xl py-4 cursor-pointer hover:border-[#0B5D3B]/40 transition text-xs text-stone-500">
                    <Upload className="w-4 h-4" />
                    Choisir un fichier (JPG, PNG, PDF)
                    <input type="file" accept="image/*,.pdf" className="hidden" />
                  </label>
                </div>

                {topupError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-2.5 rounded-xl flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    {topupError}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowTopupModal(false); setTopupError(null); }}
                    className="flex-1 py-3 border border-stone-200 text-stone-700 font-semibold rounded-xl hover:bg-stone-50 transition text-sm"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={topupSubmitting}
                    className="flex-1 py-3 bg-[#0B5D3B] hover:bg-[#08482E] text-white font-bold rounded-xl transition text-sm disabled:opacity-60"
                  >
                    {topupSubmitting ? 'Envoi...' : 'Soumettre la demande'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

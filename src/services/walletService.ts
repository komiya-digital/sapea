import { supabase } from '@/lib/supabase';
import { calculateCommission } from '@/lib/utils';

export interface WalletBalance {
  available_xof: number;
  reserved_xof: number;
  total_xof: number;
}

export interface WalletTransaction {
  id: string;
  type: 'topup' | 'commission_reserve' | 'commission_capture' | 'commission_release' | 'adjustment';
  amount_xof: number;
  description: string;
  reference?: string;
  created_at: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface TopupRequest {
  seller_id: string;
  amount_xof: number;
  payment_method: 'wave' | 'orange_money' | 'mtn_money';
  proof_url?: string;
  reference: string;
}

/** Transactions de démonstration pour l'espace vendeur (mode offline / test) */
const MOCK_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx-001',
    type: 'topup',
    amount_xof: 50000,
    description: 'Recharge Wave CI — Validation administrative',
    reference: 'WAVE-2026-11-22-001',
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    status: 'completed',
  },
  {
    id: 'tx-002',
    type: 'commission_reserve',
    amount_xof: -3000,
    description: 'Réservation commission 12% — Commande sub-ord-2026-001 (25 000 FCFA × 12%)',
    reference: 'sub-ord-2026-001',
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: 'completed',
  },
  {
    id: 'tx-003',
    type: 'commission_capture',
    amount_xof: -5400,
    description: 'Capture commission 12% — Commande livrée sub-ord-2026-003 (45 000 FCFA × 12%)',
    reference: 'sub-ord-2026-003',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'completed',
  },
  {
    id: 'tx-004',
    type: 'topup',
    amount_xof: 25000,
    description: 'Recharge Orange Money — En attente de validation',
    reference: 'OM-2026-11-22-004',
    created_at: new Date(Date.now() - 3600000).toISOString(),
    status: 'pending',
  },
];

const MOCK_BALANCE: WalletBalance = {
  available_xof: 41600,  // 50000 - 3000 (réservé) - 5400 (capturé)
  reserved_xof: 3000,
  total_xof: 44600,
};

export const walletService = {
  /**
   * Récupère le solde du portefeuille du vendeur connecté
   */
  async getBalance(sellerId: string): Promise<{ balance?: WalletBalance; error?: Error }> {
    const isMockOrTest =
      !import.meta.env.VITE_SUPABASE_URL ||
      import.meta.env.VITE_SUPABASE_URL.includes('placeholder') ||
      import.meta.env.MODE === 'test';

    if (isMockOrTest) {
      return { balance: MOCK_BALANCE };
    }

    try {
      const { data, error } = await supabase
        .from('seller_wallets')
        .select('balance_available_xof, balance_reserved_xof')
        .eq('seller_id', sellerId)
        .single();

      if (error) return { error: new Error(error.message) };
      return {
        balance: {
          available_xof: data.balance_available_xof,
          reserved_xof: data.balance_reserved_xof,
          total_xof: data.balance_available_xof + data.balance_reserved_xof,
        },
      };
    } catch (err: any) {
      return { error: err };
    }
  },

  /**
   * Récupère l'historique complet des transactions du vendeur
   */
  async getTransactionHistory(
    sellerId: string,
    limit = 50
  ): Promise<{ transactions?: WalletTransaction[]; error?: Error }> {
    const isMockOrTest =
      !import.meta.env.VITE_SUPABASE_URL ||
      import.meta.env.VITE_SUPABASE_URL.includes('placeholder') ||
      import.meta.env.MODE === 'test';

    if (isMockOrTest) {
      return { transactions: MOCK_TRANSACTIONS };
    }

    try {
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('seller_id', sellerId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) return { error: new Error(error.message) };
      return { transactions: data as WalletTransaction[] };
    } catch (err: any) {
      return { error: err };
    }
  },

  /**
   * Soumet une demande de recharge (preuve de paiement)
   * Le solde n'est JAMAIS crédité automatiquement : validation administrative obligatoire
   */
  async submitTopupRequest(request: TopupRequest): Promise<{ success?: boolean; error?: Error }> {
    const isMockOrTest =
      !import.meta.env.VITE_SUPABASE_URL ||
      import.meta.env.VITE_SUPABASE_URL.includes('placeholder') ||
      import.meta.env.MODE === 'test';

    if (isMockOrTest) {
      // Mode démo : simule une soumission réussie
      return { success: true };
    }

    try {
      const { error } = await supabase.from('wallet_topup_requests').insert({
        seller_id: request.seller_id,
        amount_xof: request.amount_xof,
        payment_method: request.payment_method,
        payment_reference: request.reference,
        proof_url: request.proof_url || null,
        status: 'pending_verification',
      });

      if (error) return { error: new Error(error.message) };
      return { success: true };
    } catch (err: any) {
      return { error: err };
    }
  },

  /**
   * Calcule la commission estimée pour un montant articles
   */
  estimateCommission(eligibleAmountXof: number): number {
    return calculateCommission(eligibleAmountXof);
  },

  /**
   * Vérifie si le solde disponible est suffisant pour couvrir la commission
   * d'une nouvelle commande (règle de sécurité SAPÉA)
   */
  canAcceptOrder(availableBalance: number, eligibleOrderAmount: number): boolean {
    const requiredCommission = calculateCommission(eligibleOrderAmount);
    return availableBalance >= requiredCommission;
  },
};

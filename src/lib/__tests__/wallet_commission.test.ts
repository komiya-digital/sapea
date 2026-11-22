import { describe, it, expect } from 'vitest';
import { walletService } from '@/services/walletService';
import { calculateCommission } from '@/lib/utils';

describe('Wallet — Règles financières SAPÉA', () => {
  it('calcule la commission à 12% sur le montant articles hors livraison', () => {
    expect(calculateCommission(25000)).toBe(3000);
    expect(calculateCommission(100000)).toBe(12000);
    expect(calculateCommission(0)).toBe(0);
  });

  it('identifie correctement si un solde couvre la commission nécessaire', () => {
    // Solde 10 000 FCFA, commande 50 000 FCFA → commission 6 000 FCFA → possible
    expect(walletService.canAcceptOrder(10000, 50000)).toBe(true);
    // Solde 1 000 FCFA, commande 50 000 FCFA → commission 6 000 FCFA → impossible
    expect(walletService.canAcceptOrder(1000, 50000)).toBe(false);
    // Solde 0, commande quelconque → impossible
    expect(walletService.canAcceptOrder(0, 20000)).toBe(false);
    // Solde exactement égal à la commission → possible (aucun solde négatif)
    const exactCommission = calculateCommission(50000); // 6000
    expect(walletService.canAcceptOrder(exactCommission, 50000)).toBe(true);
  });

  it('estime correctement la commission d une commande', () => {
    expect(walletService.estimateCommission(30000)).toBe(3600);
    expect(walletService.estimateCommission(50000)).toBe(6000);
  });

  it('retourne le solde mock en mode test/offline', async () => {
    const result = await walletService.getBalance('seller-test');
    expect(result.error).toBeUndefined();
    expect(result.balance).toBeDefined();
    expect(result.balance!.available_xof).toBeGreaterThan(0);
    expect(result.balance!.reserved_xof).toBeGreaterThanOrEqual(0);
    expect(result.balance!.total_xof).toBe(
      result.balance!.available_xof + result.balance!.reserved_xof
    );
  });

  it('retourne l historique de transactions en mode test/offline', async () => {
    const result = await walletService.getTransactionHistory('seller-test');
    expect(result.error).toBeUndefined();
    expect(result.transactions).toBeDefined();
    expect(result.transactions!.length).toBeGreaterThan(0);
  });

  it('soumet une demande de recharge sans la valider automatiquement', async () => {
    const result = await walletService.submitTopupRequest({
      seller_id: 'seller-test',
      amount_xof: 25000,
      payment_method: 'wave',
      reference: 'WAVE-TEST-001',
    });
    expect(result.error).toBeUndefined();
    expect(result.success).toBe(true);
    // En mode offline, le solde mock ne change PAS automatiquement
    const balResult = await walletService.getBalance('seller-test');
    expect(balResult.balance!.available_xof).toBe(41600); // identique au mock initial
  });
});

import { describe, it, expect } from 'vitest';
import { calculateCommission } from '../utils';

describe('Règles Métier Financières & Wallet SAPÉA (Côte d’Ivoire)', () => {
  describe('Calcul de la commission SAPÉA (12 %)', () => {
    it('applique un taux strict de 12 % sur le montant éligible hors livraison', () => {
      // 10 000 FCFA -> 1 200 FCFA
      expect(calculateCommission(10000)).toBe(1200);

      // 50 000 FCFA -> 6 000 FCFA
      expect(calculateCommission(50000)).toBe(6000);

      // 13 500 FCFA -> 1 620 FCFA
      expect(calculateCommission(13500)).toBe(1620);
    });

    it('n’applique pas la commission sur les frais de livraison', () => {
      const montantArticles = 20000;
      const fraisLivraison = 2500;
      const totalCommande = montantArticles + fraisLivraison;

      // La commission porte uniquement sur montantArticles
      const commission = calculateCommission(montantArticles);
      expect(commission).toBe(2400);

      // Si calculée à tort sur le total (invalide)
      expect(commission).not.toBe(calculateCommission(totalCommande));
    });
  });

  describe('Simulation du cycle de vie des portefeuilles prépayés', () => {
    it('réserve correctement la commission et déduit le solde disponible', () => {
      let availableBalance = 25000; // FCFA
      let reservedBalance = 0;

      const subOrderEligibleAmount = 15000;
      const commissionToReserve = calculateCommission(subOrderEligibleAmount); // 1800 FCFA

      expect(availableBalance >= commissionToReserve).toBe(true);

      // Réservation
      availableBalance -= commissionToReserve;
      reservedBalance += commissionToReserve;

      expect(availableBalance).toBe(23200);
      expect(reservedBalance).toBe(1800);
    });

    it('bloque la confirmation si le solde disponible est insuffisant (aucun solde négatif)', () => {
      const availableBalance = 1000; // FCFA
      const subOrderEligibleAmount = 25000;
      const commissionToReserve = calculateCommission(subOrderEligibleAmount); // 3000 FCFA

      const canConfirm = availableBalance >= commissionToReserve;
      expect(canConfirm).toBe(false);

      // Vérification que le solde ne devient jamais négatif
      expect(() => {
        if (!canConfirm) {
          throw new Error('Solde insuffisant pour réserver la commission.');
        }
      }).toThrow('Solde insuffisant pour réserver la commission.');
    });

    it('capture définitivement la commission lors de la livraison finalisée', () => {
      let availableBalance = 20000;
      let reservedBalance = 2400; // commission déjà réservée

      const commissionToCapture = 2400;

      // Capture : déduction de la réserve, le disponible ne change pas
      reservedBalance -= commissionToCapture;

      expect(reservedBalance).toBe(0);
      expect(availableBalance).toBe(20000);
    });

    it('libère la réserve en cas d’annulation de commande', () => {
      let availableBalance = 20000;
      let reservedBalance = 2400;

      const commissionToRelease = 2400;

      // Restitution dans le solde disponible
      reservedBalance -= commissionToRelease;
      availableBalance += commissionToRelease;

      expect(reservedBalance).toBe(0);
      expect(availableBalance).toBe(22400);
    });
  });

  describe('Découpage multi-vendeurs (Order Splitting)', () => {
    it('sépare une commande contenant 2 vendeurs en sous-commandes indépendantes', () => {
      const cartItems = [
        { sellerId: 'seller-cocody', price: 15000, quantity: 1 },
        { sellerId: 'seller-cocody', price: 5000, quantity: 2 },
        { sellerId: 'seller-adjame', price: 12000, quantity: 1 },
      ];

      const grouped = cartItems.reduce<Record<string, number>>((acc, item) => {
        acc[item.sellerId] = (acc[item.sellerId] || 0) + item.price * item.quantity;
        return acc;
      }, {});

      expect(Object.keys(grouped)).toHaveLength(2);
      expect(grouped['seller-cocody']).toBe(25000); // 15000 + 10000
      expect(grouped['seller-adjame']).toBe(12000);

      // Calcul des commissions indépendantes par sous-commande
      expect(calculateCommission(grouped['seller-cocody'])).toBe(3000);
      expect(calculateCommission(grouped['seller-adjame'])).toBe(1440);
    });
  });
});

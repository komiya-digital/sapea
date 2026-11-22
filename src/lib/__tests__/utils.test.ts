import { describe, it, expect } from 'vitest';
import { formatFCFA, calculateCommission, cn } from '../utils';

describe('Financial & Formatting Utilities (SAPÉA)', () => {
  describe('formatFCFA', () => {
    it('formate correctement un montant en FCFA entier', () => {
      const formatted = formatFCFA(12500);
      expect(formatted).toMatch(/12[\s\u202F]500[\s\u202F]FCFA/);
    });

    it('gère le zéro', () => {
      const formatted = formatFCFA(0);
      expect(formatted).toMatch(/0[\s\u202F]FCFA/);
    });

    it('arrondit les montants flottants à l’entier le plus proche', () => {
      const formatted = formatFCFA(14999.8);
      expect(formatted).toMatch(/15[\s\u202F]000[\s\u202F]FCFA/);
    });

    it('gère les valeurs NaN en retournant 0 FCFA', () => {
      expect(formatFCFA(NaN)).toBe('0 FCFA');
    });
  });

  describe('calculateCommission', () => {
    it('calcule la commission stricte de 12 %', () => {
      // 10 000 FCFA -> 1 200 FCFA
      expect(calculateCommission(10000)).toBe(1200);
    });

    it('arrondit correctement les centimes pour la commission', () => {
      // 14 500 * 0.12 = 1740 FCFA
      expect(calculateCommission(14500)).toBe(1740);
      // 12 345 * 0.12 = 1481.4 -> 1481 FCFA
      expect(calculateCommission(12345)).toBe(1481);
    });

    it('retourne 0 si le montant éligible est inférieur ou égal à 0', () => {
      expect(calculateCommission(0)).toBe(0);
      expect(calculateCommission(-5000)).toBe(0);
    });
  });

  describe('cn (Tailwind Merge)', () => {
    it('fusionne et résout les conflits de classes Tailwind', () => {
      const result = cn('px-2 py-1 text-red-500', 'px-4 text-green-500');
      expect(result).toBe('py-1 px-4 text-green-500');
    });
  });
});

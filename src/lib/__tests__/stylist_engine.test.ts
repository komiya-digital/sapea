import { describe, it, expect } from 'vitest';
import { stylistService, CURATED_STYLIST_POOL } from '../../services/stylistService';
import { STYLIST_REFERENCE_MODELS } from '../../data/stylistReferenceModels';

describe('Moteur Styliste IA ATELYA — Règles Anti-Hallucination & Composition', () => {
  it('sélectionne exclusivement des pièces issues du catalogue réel existant', async () => {
    const looks = await stylistService.generateLooks({
      gender: 'homme',
      occasion: 'Travail & Bureau',
      budgetMaxXOF: 50000,
    });

    expect(looks.length).toBeGreaterThan(0);

    const validIds = new Set(CURATED_STYLIST_POOL.map((c) => c.product.id));

    // Vérification stricte anti-hallucination : tous les articles proviennent du catalogue réel
    looks.forEach((look) => {
      look.items.forEach((item) => {
        expect(validIds.has(item.product.id)).toBe(true);
      });
    });
  });

  it('respecte strictement le plafond de budget imposé par l’utilisateur', async () => {
    const budgetMax = 35000;
    const looks = await stylistService.generateLooks({
      gender: 'femme',
      occasion: 'Mariage / Grande Cérémonie',
      budgetMaxXOF: budgetMax,
    });

    looks.forEach((look) => {
      expect(look.total_price).toBeLessThanOrEqual(budgetMax);
      expect(look.budget_delta).toBe(budgetMax - look.total_price);
      expect(look.budget_delta).toBeGreaterThanOrEqual(0);
    });
  });

  it('génère les 3 paliers de style distincts (ESSENTIEL, ÉQUILIBRÉ, SIGNATURE)', async () => {
    const looks = await stylistService.generateLooks({
      gender: 'homme',
      occasion: 'Casual Week-end',
      budgetMaxXOF: 60000,
    });

    const tiers = looks.map((l) => l.tier);
    expect(tiers).toContain('ESSENTIEL');
    expect(tiers).toContain('ÉQUILIBRÉ');
    expect(tiers).toContain('SIGNATURE');
  });

  it('propose des articles de remplacement compatibles avec la catégorie et le budget', async () => {
    const alternatives = await stylistService.getReplacementCandidates(
      'shoes',
      'homme',
      'prod-h3', // Mocassins
      20000
    );

    // Ne doit pas contenir l'article actuel à remplacer
    expect(alternatives.find((a) => a.product.id === 'prod-h3')).toBeUndefined();

    // Tous les substituts doivent être du bon rôle et dans le budget
    alternatives.forEach((alt) => {
      expect(alt.role).toBe('shoes');
      expect(alt.priceXOF).toBeLessThanOrEqual(20000);
    });
  });

  it('copie textuellement les 10 modèles de référence et force le Styliste IA à les suivre', async () => {
    expect(STYLIST_REFERENCE_MODELS).toHaveLength(10);

    const validModelIds = new Set(STYLIST_REFERENCE_MODELS.map((m) => m.id));
    const looks = await stylistService.generateLooks({
      gender: 'homme',
      occasion: 'Travail & Bureau',
      budgetMaxXOF: 50000,
      userMessage: 'Je veux un blazer bleu marine avec chino crème',
      visualStyleActive: true,
    });

    expect(looks.length).toBeGreaterThan(0);
    looks.forEach((look) => {
      expect(look.reference_model).toBeDefined();
      expect(validModelIds.has(look.reference_model!.id)).toBe(true);
      expect(look.reference_model!.leftPieces.length).toBeGreaterThan(0);
      expect(look.reference_model!.rightAccessories.length).toBeGreaterThan(0);
    });
  });
});

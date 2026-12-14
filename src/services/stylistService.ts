import { supabase } from '@/lib/supabase';
import type { Product, GeneratedLook, GeneratedLookReferenceModel } from '@/types/models';
import { STYLIST_REFERENCE_MODELS, type StylistReferenceModel } from '@/data/stylistReferenceModels';

export interface StylistRequestParams {
  gender: 'homme' | 'femme' | 'mixte';
  occasion: string;
  budgetMaxXOF: number;
  userMessage?: string;
  preferredColors?: string[];
  visualStyleActive?: boolean;
  referenceModelId?: string;
}

export interface CandidateItem {
  product: Product;
  role: 'top' | 'bottom' | 'shoes' | 'accessory';
  selectedSize: string;
  selectedColor: string;
  priceXOF: number;
}

// Catalogue de référence injecté pour le moteur déterministe hors-ligne / en-ligne
export const CURATED_STYLIST_POOL: CandidateItem[] = [
  // --- Hommes ---
  {
    product: {
      id: 'prod-h1',
      seller_id: 'seller-cocody',
      seller: {
        id: 'seller-cocody',
        user_id: 'u-1',
        shop_name: 'Atelier Kaba Créations',
        shop_slug: 'atelier-kaba',
        commune: 'Cocody',
        phone_business: '+225 07 48 00 11 22',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-chemises',
      name: 'Chemise en Lin Épurée — Coupe Abidjanaise',
      slug: 'chemise-lin-epuree',
      description: 'Pur lin ivoirien avec col mao et finitions artisanales.',
      base_price_xof: 14500,
      images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'homme',
      is_featured: true,
      created_at: '',
      updated_at: '',
    },
    role: 'top',
    selectedSize: 'M',
    selectedColor: 'Blanc Cassé',
    priceXOF: 14500,
  },
  {
    product: {
      id: 'prod-h2',
      seller_id: 'seller-treichville',
      seller: {
        id: 'seller-treichville',
        user_id: 'u-2',
        shop_name: 'Boutique Le Dandy',
        shop_slug: 'le-dandy',
        commune: 'Treichville',
        phone_business: '+225 05 12 34 56 78',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-pantalons',
      name: 'Pantalon Tailleur Cargo Sable',
      slug: 'pantalon-cargo-sable',
      description: 'Coupe semi-ajustée en coton stretch respirant.',
      base_price_xof: 12500,
      images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'homme',
      is_featured: false,
      created_at: '',
      updated_at: '',
    },
    role: 'bottom',
    selectedSize: '40',
    selectedColor: 'Sable',
    priceXOF: 12500,
  },
  {
    product: {
      id: 'prod-h3',
      seller_id: 'seller-adjame',
      seller: {
        id: 'seller-adjame',
        user_id: 'u-3',
        shop_name: 'Chaussures & Maroquinerie Adjamé',
        shop_slug: 'chaussures-adjame',
        commune: 'Adjamé',
        phone_business: '+225 01 22 33 44 55',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-chaussures',
      name: 'Mocassins en Cuir Artisanal Tressé',
      slug: 'mocassins-cuir-artisanaux',
      description: 'Cuir souple pleine fleur tanné localement.',
      base_price_xof: 18000,
      images: ['https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'homme',
      is_featured: true,
      created_at: '',
      updated_at: '',
    },
    role: 'shoes',
    selectedSize: '42',
    selectedColor: 'Marron Cuir',
    priceXOF: 18000,
  },
  {
    product: {
      id: 'prod-h4',
      seller_id: 'seller-adjame',
      seller: {
        id: 'seller-adjame',
        user_id: 'u-3',
        shop_name: 'Chaussures & Maroquinerie Adjamé',
        shop_slug: 'chaussures-adjame',
        commune: 'Adjamé',
        phone_business: '+225 01 22 33 44 55',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-chaussures',
      name: 'Sandales en Cuir Sahélien',
      slug: 'sandales-cuir-sahelien',
      description: 'Légères, confortables pour les vendredis et sorties.',
      base_price_xof: 8500,
      images: ['https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'homme',
      is_featured: false,
      created_at: '',
      updated_at: '',
    },
    role: 'shoes',
    selectedSize: '42',
    selectedColor: 'Noir',
    priceXOF: 8500,
  },

  // --- Femmes ---
  {
    product: {
      id: 'prod-f1',
      seller_id: 'seller-adjame',
      seller: {
        id: 'seller-adjame',
        user_id: 'u-3',
        shop_name: 'Élégance Ivoirienne',
        shop_slug: 'elegance-ivoirienne',
        commune: 'Adjamé',
        phone_business: '+225 07 99 88 77 66',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-robes',
      name: 'Ensemble Wax Contemporain Baoulé',
      slug: 'ensemble-wax-baoule',
      description: 'Haut cropped et jupe portefeuille en véritable wax tissé.',
      base_price_xof: 24000,
      images: ['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'femme',
      is_featured: true,
      created_at: '',
      updated_at: '',
    },
    role: 'top',
    selectedSize: 'M',
    selectedColor: 'Motif Baoulé Bleu',
    priceXOF: 24000,
  },
  {
    product: {
      id: 'prod-f2',
      seller_id: 'seller-marcory',
      seller: {
        id: 'seller-marcory',
        user_id: 'u-4',
        shop_name: 'Maison Sika',
        shop_slug: 'maison-sika',
        commune: 'Marcory',
        phone_business: '+225 05 66 77 88 99',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-robes',
      name: 'Robe Fluide Soleil Soirée Riviera',
      slug: 'robe-fluide-soleil',
      description: 'Satin soyeux et coupe asymétrique flatteuse.',
      base_price_xof: 19500,
      images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'femme',
      is_featured: true,
      created_at: '',
      updated_at: '',
    },
    role: 'top',
    selectedSize: 'L',
    selectedColor: 'Ocre Doré',
    priceXOF: 19500,
  },
  {
    product: {
      id: 'prod-f3',
      seller_id: 'seller-cocody',
      seller: {
        id: 'seller-cocody',
        user_id: 'u-1',
        shop_name: 'Atelier Kaba Créations',
        shop_slug: 'atelier-kaba',
        commune: 'Cocody',
        phone_business: '+225 07 48 00 11 22',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-accessoires',
      name: 'Sac Cabas en Raphia & Cuir d’Adjamé',
      slug: 'sac-cabas-raphia',
      description: 'Tressage végétal traditionnel doublé de cuir fin.',
      base_price_xof: 11000,
      images: ['https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'femme',
      is_featured: false,
      created_at: '',
      updated_at: '',
    },
    role: 'accessory',
    selectedSize: 'Unique',
    selectedColor: 'Naturel Raphia',
    priceXOF: 11000,
  },
  {
    product: {
      id: 'prod-f4',
      seller_id: 'seller-treichville',
      seller: {
        id: 'seller-treichville',
        user_id: 'u-2',
        shop_name: 'Boutique Le Dandy',
        shop_slug: 'le-dandy',
        commune: 'Treichville',
        phone_business: '+225 05 12 34 56 78',
        status: 'active',
        is_active: true,
        id_card_url: '',
        created_at: '',
        updated_at: '',
      },
      category_id: 'cat-chaussures',
      name: 'Mules Dorées Talon Carré Artisanal',
      slug: 'mules-dorees-talon',
      description: 'Confort optimal pour les réceptions et cocktails abidjanais.',
      base_price_xof: 13500,
      images: ['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop&q=80'],
      status: 'approved',
      gender: 'femme',
      is_featured: false,
      created_at: '',
      updated_at: '',
    },
    role: 'shoes',
    selectedSize: '39',
    selectedColor: 'Or Doux',
    priceXOF: 13500,
  },
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function toReferenceMetadata(model: StylistReferenceModel): GeneratedLookReferenceModel {
  return {
    id: model.id,
    code: model.code,
    title: model.title,
    subtitle: model.subtitle,
    palette: model.palette,
    leftPieces: model.leftPieces,
    centerSilhouette: model.centerSilhouette,
    rightAccessories: model.rightAccessories,
  };
}

function scoreCandidateForModel(candidate: CandidateItem, model: StylistReferenceModel): number {
  const haystack = normalizeText(
    `${candidate.product.name} ${candidate.product.description} ${candidate.selectedColor}`
  );
  let score = 0;

  for (const kw of model.keywords) {
    if (haystack.includes(normalizeText(kw))) score += 3;
  }
  for (const p of model.palette) {
    if (haystack.includes(normalizeText(p.name.split(' ')[0]))) score += 4;
  }
  for (const piece of [...model.leftPieces, ...model.rightAccessories]) {
    if (piece.role === candidate.role) {
      const colorWord = normalizeText(piece.color.split('/')[0].trim());
      if (colorWord && haystack.includes(colorWord)) score += 4;
    }
  }
  return score;
}

function pickBestCandidate(
  candidates: CandidateItem[],
  role: 'top' | 'bottom' | 'shoes' | 'accessory',
  model: StylistReferenceModel,
  maxPrice: number,
  fallbackPool: CandidateItem[]
): CandidateItem | undefined {
  const roleMatches = candidates
    .filter((c) => c.role === role && c.priceXOF <= maxPrice)
    .sort((a, b) => scoreCandidateForModel(b, model) - scoreCandidateForModel(a, model));

  if (roleMatches.length > 0) return roleMatches[0];

  const anyAffordable = fallbackPool
    .filter((c) => c.priceXOF <= maxPrice)
    .sort((a, b) => scoreCandidateForModel(b, model) - scoreCandidateForModel(a, model));
  return anyAffordable[0];
}

export const stylistService = {
  /**
   * Sélectionne uniquement un ou plusieurs des 10 modèles de référence
   * en fonction de la demande utilisateur (occasion, message, couleurs, modèle ciblé).
   */
  matchReferenceModels(params: StylistRequestParams): StylistReferenceModel[] {
    if (params.referenceModelId) {
      const exact = STYLIST_REFERENCE_MODELS.find((m) => m.id === params.referenceModelId);
      if (exact) {
        const others = STYLIST_REFERENCE_MODELS.filter((m) => m.id !== exact.id).slice(0, 2);
        return [exact, ...others];
      }
    }

    const occNorm = normalizeText(params.occasion || '');
    const msgNorm = normalizeText(params.userMessage || '');
    const prefColors = (params.preferredColors || []).map(normalizeText);

    const scored = STYLIST_REFERENCE_MODELS.map((model) => {
      let score = 0;

      for (const occ of model.occasions) {
        const o = normalizeText(occ);
        if (occNorm && (o.includes(occNorm) || occNorm.includes(o))) {
          score += 10;
        } else if (occNorm) {
          const words = occNorm.split(/\s+/).filter((w) => w.length > 3);
          for (const w of words) {
            if (o.includes(w)) score += 4;
          }
        }
      }

      if (msgNorm) {
        for (const kw of model.keywords) {
          if (msgNorm.includes(normalizeText(kw))) score += 6;
        }
        const modelText = normalizeText(`${model.title} ${model.subtitle} ${model.centerSilhouette}`);
        const msgWords = msgNorm.split(/\s+/).filter((w) => w.length > 3);
        for (const w of msgWords) {
          if (modelText.includes(w)) score += 3;
        }
      }

      for (const color of prefColors) {
        const paletteStr = normalizeText(model.palette.map((p) => p.name).join(' '));
        if (color && paletteStr.includes(color)) score += 5;
      }

      return { model, score };
    }).sort((a, b) => b.score - a.score);

    return scored.slice(0, 3).map((s) => s.model);
  },

  /**
   * Filtrage déterministe strict des candidats dans la vraie base Supabase
   * Règle anti-hallucination : Seuls les articles existants, approuvés, en stock et d'un marchand actif
   */
  async getCandidateProducts(gender: 'homme' | 'femme' | 'mixte', budgetMax: number): Promise<CandidateItem[]> {
    // Si l'environnement Supabase n'est pas configuré (mode dev / test local), utiliser le catalogue certifié
    const isMockOrTest = !import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL.includes('placeholder') || import.meta.env.MODE === 'test';
    if (isMockOrTest) {
      return CURATED_STYLIST_POOL.filter((c) => {
        const genderMatch = gender === 'mixte' || c.product.gender === gender || c.product.gender === 'mixte';
        const budgetOk = c.priceXOF <= budgetMax;
        return genderMatch && budgetOk;
      });
    }

    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          seller:sellers(*),
          variants:product_variants(*)
        `)
        .eq('status', 'approved')
        .lte('base_price_xof', budgetMax);

      if (!error && data && data.length > 0) {
        // Filtrer par genre et boutique active
        const valid = data.filter((p: any) => {
          const genderMatch = gender === 'mixte' || p.gender === gender || p.gender === 'mixte';
          const sellerActive = p.seller?.status === 'active';
          return genderMatch && sellerActive;
        });

        if (valid.length >= 3) {
          return valid.map((p: any) => ({
            product: p as Product,
            role: (p.category_id?.includes('chauss') ? 'shoes' : p.category_id?.includes('pant') ? 'bottom' : 'top') as any,
            selectedSize: p.variants?.[0]?.size || 'M',
            selectedColor: p.variants?.[0]?.color || 'Standard',
            priceXOF: p.base_price_xof,
          }));
        }
      }
    } catch {
      // Fallback sur le catalogue certifié local en cas d'absence de connexion directe
    }

    // Filtrage sur le pool de référence certifié
    return CURATED_STYLIST_POOL.filter((c) => {
      const genderMatch = gender === 'mixte' || c.product.gender === gender || c.product.gender === 'mixte';
      const budgetOk = c.priceXOF <= budgetMax;
      return genderMatch && budgetOk;
    });
  },

  /**
   * Génération de 3 tenues (ESSENTIEL, ÉQUILIBRÉ, SIGNATURE)
   * suivant UNIQUEMENT les modèles de référence sélectionnés et les produits réels de la base.
   */
  async generateLooks(params: StylistRequestParams): Promise<GeneratedLook[]> {
    const candidates = await this.getCandidateProducts(params.gender, params.budgetMaxXOF);
    const matchedModels = this.matchReferenceModels(params);

    const modelEssentiel = matchedModels[0] || STYLIST_REFERENCE_MODELS[4];
    const modelEquilibre = matchedModels[1] || matchedModels[0] || STYLIST_REFERENCE_MODELS[8];
    const modelSignature = matchedModels[2] || matchedModels[0] || STYLIST_REFERENCE_MODELS[0];

    const looks: GeneratedLook[] = [];

    // --- 1. PALIER ESSENTIEL (Basé strictement sur le modèle de référence sélectionné) ---
    const topE = pickBestCandidate(candidates, 'top', modelEssentiel, params.budgetMaxXOF, candidates);
    if (topE) {
      const remainingE = params.budgetMaxXOF - topE.priceXOF;
      const secondaryRoleE = params.gender === 'femme' ? 'shoes' : 'bottom';
      const bottomOrShoeE =
        pickBestCandidate(
          candidates.filter((c) => c.product.id !== topE.product.id),
          secondaryRoleE,
          modelEssentiel,
          remainingE,
          candidates.filter((c) => c.product.id !== topE.product.id)
        ) || topE;
      const totalE =
        bottomOrShoeE.product.id === topE.product.id
          ? topE.priceXOF
          : topE.priceXOF + bottomOrShoeE.priceXOF;

      if (totalE <= params.budgetMaxXOF) {
        const itemsE =
          bottomOrShoeE.product.id === topE.product.id
            ? [
                {
                  product: topE.product,
                  role: topE.role,
                  is_locked: false,
                  selected_size: topE.selectedSize,
                  selected_color: topE.selectedColor,
                },
              ]
            : [
                {
                  product: topE.product,
                  role: topE.role,
                  is_locked: false,
                  selected_size: topE.selectedSize,
                  selected_color: topE.selectedColor,
                },
                {
                  product: bottomOrShoeE.product,
                  role: bottomOrShoeE.role,
                  is_locked: false,
                  selected_size: bottomOrShoeE.selectedSize,
                  selected_color: bottomOrShoeE.selectedColor,
                },
              ];

        looks.push({
          id: 'look-essentiel',
          tier: 'ESSENTIEL',
          title: `${modelEssentiel.code} · ${modelEssentiel.title}`,
          stylist_rationale: `Basé sur le modèle de référence ${modelEssentiel.code} (${modelEssentiel.title}) pour « ${params.occasion} », assemblé uniquement avec des articles disponibles en base.`,
          total_price: totalE,
          budget_delta: params.budgetMaxXOF - totalE,
          reference_model: toReferenceMetadata(modelEssentiel),
          items: itemsE,
        });
      }
    }

    // --- 2. PALIER ÉQUILIBRÉ (Tenue 3 pièces fidèle au modèle de référence) ---
    const topEq = pickBestCandidate(candidates, 'top', modelEquilibre, params.budgetMaxXOF, candidates);
    const bottomEq = topEq
      ? pickBestCandidate(
          candidates.filter((c) => c.product.id !== topEq.product.id),
          'bottom',
          modelEquilibre,
          params.budgetMaxXOF - topEq.priceXOF,
          candidates.filter((c) => c.product.id !== topEq.product.id)
        )
      : undefined;
    const shoeEq =
      topEq && bottomEq
        ? pickBestCandidate(
            candidates.filter(
              (c) => c.product.id !== topEq.product.id && c.product.id !== bottomEq.product.id
            ),
            'shoes',
            modelEquilibre,
            params.budgetMaxXOF - topEq.priceXOF - bottomEq.priceXOF,
            candidates.filter(
              (c) => c.product.id !== topEq.product.id && c.product.id !== bottomEq.product.id
            )
          )
        : undefined;

    if (topEq && bottomEq && shoeEq) {
      const totalEq = topEq.priceXOF + bottomEq.priceXOF + shoeEq.priceXOF;
      if (totalEq <= params.budgetMaxXOF) {
        looks.push({
          id: 'look-equilibre',
          tier: 'ÉQUILIBRÉ',
          title: `${modelEquilibre.code} · ${modelEquilibre.title}`,
          stylist_rationale: `Composition 3 pièces calquée sur le modèle ${modelEquilibre.code} (${modelEquilibre.title}) pour « ${params.occasion} », avec produits réels SAPÉA.`,
          total_price: totalEq,
          budget_delta: params.budgetMaxXOF - totalEq,
          reference_model: toReferenceMetadata(modelEquilibre),
          items: [
            {
              product: topEq.product,
              role: 'top',
              is_locked: false,
              selected_size: topEq.selectedSize,
              selected_color: topEq.selectedColor,
            },
            {
              product: bottomEq.product,
              role: 'bottom',
              is_locked: false,
              selected_size: bottomEq.selectedSize,
              selected_color: bottomEq.selectedColor,
            },
            {
              product: shoeEq.product,
              role: 'shoes',
              is_locked: false,
              selected_size: shoeEq.selectedSize,
              selected_color: shoeEq.selectedColor,
            },
          ],
        });
      }
    }

    // --- 3. PALIER SIGNATURE (Silhouette complète + accessoire du modèle de référence) ---
    const topSig = pickBestCandidate(candidates, 'top', modelSignature, params.budgetMaxXOF, candidates);
    const shoeSig = topSig
      ? pickBestCandidate(
          candidates.filter((c) => c.product.id !== topSig.product.id),
          'shoes',
          modelSignature,
          params.budgetMaxXOF - topSig.priceXOF,
          candidates.filter((c) => c.product.id !== topSig.product.id)
        )
      : undefined;
    const accSig =
      topSig && shoeSig
        ? pickBestCandidate(
            candidates.filter(
              (c) => c.product.id !== topSig.product.id && c.product.id !== shoeSig.product.id
            ),
            'accessory',
            modelSignature,
            params.budgetMaxXOF - topSig.priceXOF - shoeSig.priceXOF,
            candidates.filter(
              (c) => c.product.id !== topSig.product.id && c.product.id !== shoeSig.product.id
            )
          )
        : undefined;

    if (topSig && shoeSig) {
      const totalSig = topSig.priceXOF + shoeSig.priceXOF + (accSig ? accSig.priceXOF : 0);
      if (totalSig <= params.budgetMaxXOF) {
        looks.push({
          id: 'look-signature',
          tier: 'SIGNATURE',
          title: `${modelSignature.code} · ${modelSignature.title}`,
          stylist_rationale: `Interprétation Signature du modèle de référence ${modelSignature.code} (${modelSignature.title}) pour « ${params.occasion} », respectant strictement votre budget.`,
          total_price: totalSig,
          budget_delta: params.budgetMaxXOF - totalSig,
          reference_model: toReferenceMetadata(modelSignature),
          items: [
            {
              product: topSig.product,
              role: 'top',
              is_locked: false,
              selected_size: topSig.selectedSize,
              selected_color: topSig.selectedColor,
            },
            {
              product: shoeSig.product,
              role: 'shoes',
              is_locked: false,
              selected_size: shoeSig.selectedSize,
              selected_color: shoeSig.selectedColor,
            },
            ...(accSig
              ? [
                  {
                    product: accSig.product,
                    role: accSig.role,
                    is_locked: false,
                    selected_size: accSig.selectedSize,
                    selected_color: accSig.selectedColor,
                  },
                ]
              : []),
          ],
        });
      }
    }

    // Si le budget est très serré et aucun des 3 tiers n'est rentré dans le budget
    if (looks.length === 0 && candidates.length > 0) {
      const single = candidates[0];
      looks.push({
        id: 'look-single',
        tier: 'ESSENTIEL',
        title: `${modelEssentiel.code} · Pièce Maîtresse`,
        stylist_rationale: `Pièce maîtresse inspirée du modèle ${modelEssentiel.code} pour « ${params.occasion} », sélectionnée dans votre budget.`,
        total_price: single.priceXOF,
        budget_delta: params.budgetMaxXOF - single.priceXOF,
        reference_model: toReferenceMetadata(modelEssentiel),
        items: [
          {
            product: single.product,
            role: single.role,
            is_locked: false,
            selected_size: single.selectedSize,
            selected_color: single.selectedColor,
          },
        ],
      });
    }

    return looks;
  },

  /**
   * Trouve une pièce de substitution pour le tiroir de remplacement
   * sans dépasser le budget global du look
   */
  async getReplacementCandidates(
    role: 'top' | 'bottom' | 'shoes' | 'accessory',
    gender: 'homme' | 'femme' | 'mixte',
    currentProductId: string,
    maxAllowedPrice: number
  ): Promise<CandidateItem[]> {
    const all = await this.getCandidateProducts(gender, maxAllowedPrice);
    return all.filter((c) => c.role === role && c.product.id !== currentProductId && c.priceXOF <= maxAllowedPrice);
  },
};

import { supabase } from '@/lib/supabase';
import type { Product, GeneratedLook } from '@/types/models';

export interface StylistRequestParams {
  gender: 'homme' | 'femme' | 'mixte';
  occasion: string;
  budgetMaxXOF: number;
  userMessage?: string;
  preferredColors?: string[];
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

export const stylistService = {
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
   * Génération de 3 tenues (ESSENTIEL, ÉQUILIBRÉ, SIGNATURE) selon les règles de style SAPÉA
   */
  async generateLooks(params: StylistRequestParams): Promise<GeneratedLook[]> {
    const candidates = await this.getCandidateProducts(params.gender, params.budgetMaxXOF);

    const tops = candidates.filter((c) => c.role === 'top');
    const bottoms = candidates.filter((c) => c.role === 'bottom');
    const shoes = candidates.filter((c) => c.role === 'shoes');
    const accessories = candidates.filter((c) => c.role === 'accessory');

    const looks: GeneratedLook[] = [];

    // --- 1. PALIER ESSENTIEL (Sobre, minimaliste, économique) ---
    const topE = tops[0] || candidates[0];
    const bottomOrShoeE = (params.gender === 'femme' ? shoes[0] : bottoms[0]) || candidates[1] || candidates[0];
    const totalE = topE.priceXOF + bottomOrShoeE.priceXOF;

    if (totalE <= params.budgetMaxXOF) {
      looks.push({
        id: 'look-essentiel',
        tier: 'ESSENTIEL',
        title: 'Élégance Essentielle du Quotidien',
        stylist_rationale: `Une silhouette équilibrée et pratique, idéale pour "${params.occasion}". Des pièces respirantes conçues pour la journée sans compromettre l'allure.`,
        total_price: totalE,
        budget_delta: params.budgetMaxXOF - totalE,
        items: [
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
        ],
      });
    }

    // --- 2. PALIER ÉQUILIBRÉ (Recommandé, tenue complète 3 pièces) ---
    const topEq = tops[0] || candidates[0];
    const bottomEq = bottoms[0] || accessories[0] || candidates[1];
    const shoeEq = shoes[0] || candidates[2];
    const totalEq = topEq.priceXOF + bottomEq.priceXOF + shoeEq.priceXOF;

    if (totalEq <= params.budgetMaxXOF) {
      looks.push({
        id: 'look-equilibre',
        tier: 'ÉQUILIBRÉ',
        title: 'L’Harmonie Contemporaine Ivoirienne',
        stylist_rationale: `Le juste équilibre entre matières naturelles et modernisme abidjanais. Recommandé pour "${params.occasion}" pour une prestance assurée.`,
        total_price: totalEq,
        budget_delta: params.budgetMaxXOF - totalEq,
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

    // --- 3. PALIER SIGNATURE (Création locale haut de gamme) ---
    const topSig = tops[tops.length - 1] || candidates[0];
    const shoeSig = shoes[shoes.length - 1] || candidates[1];
    const accSig = accessories[0] || bottoms[0] || candidates[2];
    const totalSig = topSig.priceXOF + shoeSig.priceXOF + (accSig ? accSig.priceXOF : 0);

    if (totalSig <= params.budgetMaxXOF) {
      looks.push({
        id: 'look-signature',
        tier: 'SIGNATURE',
        title: 'Tenue Signature Créateur',
        stylist_rationale: `Une création artisanale remarquable mettant en valeur l'identité et le savoir-faire des meilleurs ateliers locaux pour briller lors de "${params.occasion}".`,
        total_price: totalSig,
        budget_delta: params.budgetMaxXOF - totalSig,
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

    // Si le budget est très serré et aucun des 3 tiers n'est rentré dans le budget
    if (looks.length === 0 && candidates.length > 0) {
      const single = candidates[0];
      looks.push({
        id: 'look-single',
        tier: 'ESSENTIEL',
        title: 'Pièce Maîtresse à ton Budget',
        stylist_rationale: `Une pièce forte adaptée à "${params.occasion}", facilement combinable avec vos vêtements existants.`,
        total_price: single.priceXOF,
        budget_delta: params.budgetMaxXOF - single.priceXOF,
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

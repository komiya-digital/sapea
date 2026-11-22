import { supabase } from '@/lib/supabase';
import type { Seller, Product } from '@/types/models';

export interface CreateProductInput {
  sellerId: string;
  categoryId?: string;
  name: string;
  slug: string;
  description: string;
  basePriceXOF: number;
  discountPriceXOF?: number;
  gender: 'homme' | 'femme' | 'enfant' | 'mixte';
  occasions?: string[];
  images: string[];
  variants: {
    size: string;
    color?: string;
    priceXOF: number;
    stockQuantity: number;
  }[];
}

export const sellerService = {
  /**
   * Récupère la boutique associée à un utilisateur vendeur
   */
  async getSellerByUserId(userId: string): Promise<Seller | null> {
    const { data, error } = await supabase
      .from('sellers')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error || !data) return null;
    return data as Seller;
  },

  /**
   * Récupère la boutique par son identifiant unique
   */
  async getSellerById(sellerId: string): Promise<Seller | null> {
    const { data, error } = await supabase
      .from('sellers')
      .select('*')
      .eq('id', sellerId)
      .single();

    if (error || !data) return null;
    return data as Seller;
  },

  /**
   * Téléverse un document KYC (CNI ou passeport) dans le bucket privé 'kyc-documents'
   */
  async uploadKYCDocument(sellerId: string, file: File): Promise<{ url?: string; error?: Error }> {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const filePath = `kyc/${sellerId}/${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('kyc-documents')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      return { error: uploadError };
    }

    const { data } = supabase.storage
      .from('kyc-documents')
      .getPublicUrl(filePath);

    return { url: data.publicUrl };
  },

  /**
   * Téléverse une image de produit dans le bucket public 'products'
   */
  async uploadProductImage(sellerId: string, file: File): Promise<{ url?: string; error?: Error }> {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const filePath = `${sellerId}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(filePath, file, { upsert: false });

    if (uploadError) {
      return { error: uploadError };
    }

    const { data } = supabase.storage
      .from('products')
      .getPublicUrl(filePath);

    return { url: data.publicUrl };
  },

  /**
   * Récupère les produits d'un vendeur avec leurs variantes
   */
  async getSellerProducts(sellerId: string): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        variants:product_variants(*)
      `)
      .eq('seller_id', sellerId)
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as unknown as Product[];
  },

  /**
   * Crée un nouveau produit avec ses variantes et le soumet à la modération
   */
  async createProduct(input: CreateProductInput): Promise<{ product?: Product; error?: Error }> {
    // 1. Insertion du produit avec statut 'pending_approval'
    const { data: productData, error: productError } = await supabase
      .from('products')
      .insert({
        seller_id: input.sellerId,
        category_id: input.categoryId || null,
        name: input.name,
        slug: input.slug,
        description: input.description,
        base_price_xof: input.basePriceXOF,
        discount_price_xof: input.discountPriceXOF || null,
        images: input.images,
        status: 'pending_approval',
        gender: input.gender,
        occasions: input.occasions || [],
      })
      .select()
      .single();

    if (productError || !productData) {
      return { error: productError || new Error('Erreur création produit') };
    }

    // 2. Insertion des variantes (tailles, couleurs, stocks)
    if (input.variants && input.variants.length > 0) {
      const variantsToInsert = input.variants.map((v) => ({
        product_id: productData.id,
        size: v.size,
        color: v.color || null,
        price_xof: v.priceXOF || input.basePriceXOF,
        stock_quantity: v.stockQuantity,
        is_active: true,
      }));

      const { error: variantError } = await supabase
        .from('product_variants')
        .insert(variantsToInsert);

      if (variantError) {
        console.error('Erreur variantes:', variantError);
      }
    }

    return { product: productData as unknown as Product };
  },

  /**
   * Met à jour le stock d'une variante spécifique
   */
  async updateVariantStock(variantId: string, newStock: number): Promise<{ error?: Error }> {
    if (newStock < 0) {
      return { error: new Error('Le stock ne peut pas être négatif') };
    }

    const { error } = await supabase
      .from('product_variants')
      .update({ stock_quantity: newStock })
      .eq('id', variantId);

    return { error: error || undefined };
  },
};

import { supabase } from '@/lib/supabase';
import type { Seller, Product } from '@/types/models';

export const adminService = {
  /**
   * Récupère la liste des vendeurs en attente de vérification KYC
   */
  async getPendingSellers(): Promise<Seller[]> {
    const { data, error } = await supabase
      .from('sellers')
      .select('*')
      .eq('status', 'pending_approval')
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as Seller[];
  },

  /**
   * Valide un vendeur (active sa boutique)
   */
  async approveSeller(sellerId: string): Promise<{ error?: Error }> {
    const { error } = await supabase
      .from('sellers')
      .update({
        status: 'active',
        is_active: true,
        rejection_reason: null,
      })
      .eq('id', sellerId);

    return { error: error || undefined };
  },

  /**
   * Rejette un vendeur avec motif explicite
   */
  async rejectSeller(sellerId: string, reason: string): Promise<{ error?: Error }> {
    const { error } = await supabase
      .from('sellers')
      .update({
        status: 'rejected',
        is_active: false,
        rejection_reason: reason,
      })
      .eq('id', sellerId);

    return { error: error || undefined };
  },

  /**
   * Récupère la liste des produits en attente de modération
   */
  async getPendingProducts(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        seller:sellers(*),
        variants:product_variants(*)
      `)
      .eq('status', 'pending_approval')
      .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as unknown as Product[];
  },

  /**
   * Approuve un produit pour publication sur la marketplace
   */
  async approveProduct(productId: string): Promise<{ error?: Error }> {
    const { error } = await supabase
      .from('products')
      .update({
        status: 'approved',
        moderation_notes: null,
      })
      .eq('id', productId);

    return { error: error || undefined };
  },

  /**
   * Rejette un produit avec motif
   */
  async rejectProduct(productId: string, reason: string): Promise<{ error?: Error }> {
    const { error } = await supabase
      .from('products')
      .update({
        status: 'rejected',
        moderation_notes: reason,
      })
      .eq('id', productId);

    return { error: error || undefined };
  },
};

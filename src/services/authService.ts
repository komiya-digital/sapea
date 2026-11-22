import { supabase } from '@/lib/supabase';
import type { UserProfile, UserRole } from '@/types/models';

export const authService = {
  /**
   * Récupère le profil enrichi de l'utilisateur connecté
   */
  async getCurrentProfile(): Promise<UserProfile | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error || !data) return null;
    return data as UserProfile;
  },

  /**
   * Vérifie si l'utilisateur courant possède le rôle requis
   */
  async hasRole(requiredRole: UserRole): Promise<boolean> {
    const profile = await this.getCurrentProfile();
    return profile?.role === requiredRole;
  },

  /**
   * Met à jour le profil utilisateur (nom, téléphone, avatar)
   */
  async updateProfile(updates: Partial<UserProfile>): Promise<{ error: Error | null }> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: new Error('Utilisateur non connecté') };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    return { error };
  },

  /**
   * Déconnexion sécurisée
   */
  async signOut(): Promise<void> {
    await supabase.auth.signOut();
  },
};

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key';

if (!import.meta.env.VITE_SUPABASE_URL) {
  console.warn(
    '[SAPÉA] VITE_SUPABASE_URL non défini. Veuillez configurer le fichier .env en vous basant sur .env.example.'
  );
}

/**
 * Client Supabase officiel pour la marketplace SAPÉA
 * Gère l'authentification, les requêtes PostgreSQL avec RLS, le stockage d'images et les Edge Functions.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

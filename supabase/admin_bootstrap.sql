-- ==============================================================================
-- SAPÉA — BOOTSTRAP DU COMPTE ADMINISTRATEUR PAR DÉFAUT
-- À exécuter dans le SQL Editor Supabase APRÈS les migrations 01 → 06
-- (supabase/migrations/20261122000001 … 20261214000002), une seule fois.
--
-- Le compte Auth komiyadigital@gmail.com a été créé via l'API Admin Supabase
-- (email confirmé). Ce script crée/met à jour sa ligne publique profiles
-- (rôle 'admin', requis par is_admin()) et son profil granulaire
-- super_admin dans admin_profiles (rôle inséré par la migration 04).
-- ==============================================================================

INSERT INTO public.profiles (id, email, full_name, role, is_active)
SELECT id, email, 'Administrateur SAPÉA', 'admin', true
FROM auth.users
WHERE email = 'komiyadigital@gmail.com'
ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = 'admin',
    is_active = true;

INSERT INTO public.admin_profiles (user_id, role_id, is_active, assigned_by)
SELECT p.id, r.id, true, p.id
FROM public.profiles p
JOIN public.admin_roles r ON r.code = 'super_admin'
WHERE p.email = 'komiyadigital@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET
    role_id = EXCLUDED.role_id,
    is_active = true,
    assigned_by = EXCLUDED.assigned_by;

-- Contrôle : doit retourner 1 ligne (rôle admin + super_admin actif)
SELECT p.email, p.role AS profile_role, r.code AS admin_role, ap.is_active
FROM public.profiles p
JOIN public.admin_profiles ap ON ap.user_id = p.id
JOIN public.admin_roles r ON r.id = ap.role_id
WHERE p.email = 'komiyadigital@gmail.com';

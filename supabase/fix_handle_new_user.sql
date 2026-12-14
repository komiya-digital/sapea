-- ==============================================================================
-- SAPÉA — CORRECTIF handle_new_user (inscription publique en 500)
-- À exécuter dans le SQL Editor Supabase (court, une seule fois), puis tester
-- une inscription sur https://sapea.onrender.com
--
-- Durcissement par rapport à la migration 03 :
--  1. Type qualifié public.user_role + SET search_path = public
--     (le type non qualifié peut être introuvable dans la session GoTrue).
--  2. Cast du rôle protégé : une métadonnée invalide retombe sur 'buyer'.
--  3. ON CONFLICT DO NOTHING : aucun conflit ne bloque l'inscription.
--  4. Filet de sécurité global : si la création du profil échoue, l'utilisateur
--     Auth est quand même créé (warning dans les logs, plus de 500).
--     L'application (AuthContext.signUp) insère aussi le profil en secours.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    v_role public.user_role;
    v_full_name TEXT;
BEGIN
    BEGIN
        v_role := COALESCE(NULLIF(NEW.raw_user_meta_data->>'role', '')::public.user_role, 'buyer');
    EXCEPTION WHEN OTHERS THEN
        v_role := 'buyer';
    END;

    v_full_name := COALESCE(
        NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
        split_part(COALESCE(NEW.email, ''), '@', 1)
    );

    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (NEW.id, NEW.email, v_full_name, v_role)
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'handle_new_user: échec création profil pour % (%)', NEW.email, SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

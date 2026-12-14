-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 04 : RBAC ADMINISTRATEUR, PARAMÈTRES & AUDIT
-- ==============================================================================

-- 1. RÔLES ADMINISTRATEURS
CREATE TABLE IF NOT EXISTS public.admin_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(64) UNIQUE NOT NULL,
    label TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 2. PERMISSIONS GRANULAIRES
CREATE TABLE IF NOT EXISTS public.admin_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(96) UNIQUE NOT NULL,
    module VARCHAR(64) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 3. ASSOCIATION RÔLES <-> PERMISSIONS
CREATE TABLE IF NOT EXISTS public.admin_role_permissions (
    role_id UUID NOT NULL REFERENCES public.admin_roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES public.admin_permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 4. PROFILS ADMINISTRATEURS (Attribution sécurisée, jamais via inscription publique)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES public.admin_roles(id) ON DELETE RESTRICT,
    is_active BOOLEAN DEFAULT true NOT NULL,
    assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 5. PARAMÈTRES GÉNÉRAUX DE LA MARKETPLACE
CREATE TABLE IF NOT EXISTS public.marketplace_settings (
    key VARCHAR(96) PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 6. HISTORISATION DU TAUX DE COMMISSION SUR LES SOUS-COMMANDES
ALTER TABLE public.sub_orders
    ADD COLUMN IF NOT EXISTS commission_rate_bps INT DEFAULT 1200 NOT NULL;

-- 7. ACTIVATION RLS
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_settings ENABLE ROW LEVEL SECURITY;

-- 8. FONCTIONS DE VÉRIFICATION DES PERMISSIONS CÔTÉ SERVEUR
CREATE OR REPLACE FUNCTION public.has_admin_permission(p_permission TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    v_is_admin BOOLEAN;
    v_has_admin_profile BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    ) INTO v_is_admin;

    IF NOT v_is_admin THEN
        RETURN FALSE;
    END IF;

    SELECT EXISTS (
        SELECT 1 FROM public.admin_profiles
        WHERE user_id = auth.uid()
    ) INTO v_has_admin_profile;

    -- Si un profil admin granulaire existe, vérifier strictement son rôle actif et ses permissions
    IF v_has_admin_profile THEN
        RETURN EXISTS (
            SELECT 1
            FROM public.admin_profiles ap
            JOIN public.admin_roles ar ON ar.id = ap.role_id
            LEFT JOIN public.admin_role_permissions arp ON arp.role_id = ar.id
            LEFT JOIN public.admin_permissions perm ON perm.id = arp.permission_id
            WHERE ap.user_id = auth.uid()
              AND ap.is_active = true
              AND (ar.code = 'super_admin' OR perm.key = p_permission)
        );
    END IF;

    -- Compatibilité avec un compte admin initial avant attribution de sous-rôle
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.log_admin_action(
    p_action TEXT,
    p_entity_name TEXT,
    p_entity_id TEXT DEFAULT NULL,
    p_metadata JSONB DEFAULT '{}'::jsonb
) RETURNS UUID AS $$
DECLARE
    v_log_id UUID;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Action réservée aux administrateurs.';
    END IF;

    INSERT INTO public.audit_logs (user_id, action, entity_name, entity_id, metadata)
    VALUES (auth.uid(), p_action, p_entity_name, p_entity_id, p_metadata)
    RETURNING id INTO v_log_id;

    RETURN v_log_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 9. POLITIQUES RLS STRICTES
CREATE POLICY "Lecture des rôles admin par les administrateurs"
    ON public.admin_roles FOR SELECT
    USING (public.is_admin());

CREATE POLICY "Gestion des rôles admin par super_admin"
    ON public.admin_roles FOR ALL
    USING (public.has_admin_permission('admin.roles.manage'))
    WITH CHECK (public.has_admin_permission('admin.roles.manage'));

CREATE POLICY "Lecture des permissions par les administrateurs"
    ON public.admin_permissions FOR SELECT
    USING (public.is_admin());

CREATE POLICY "Lecture des liaisons rôle-permission par les administrateurs"
    ON public.admin_role_permissions FOR SELECT
    USING (public.is_admin());

CREATE POLICY "Lecture de son profil admin ou gestion par super_admin"
    ON public.admin_profiles FOR SELECT
    USING (user_id = auth.uid() OR public.has_admin_permission('admin.users.manage'));

CREATE POLICY "Modification des profils admin réservée au super_admin"
    ON public.admin_profiles FOR ALL
    USING (public.has_admin_permission('admin.users.manage'))
    WITH CHECK (public.has_admin_permission('admin.users.manage'));

CREATE POLICY "Lecture des paramètres marketplace par les administrateurs"
    ON public.marketplace_settings FOR SELECT
    USING (public.is_admin());

CREATE POLICY "Modification des paramètres généraux selon permissions"
    ON public.marketplace_settings FOR ALL
    USING (public.has_admin_permission('settings.manage'))
    WITH CHECK (public.has_admin_permission('settings.manage'));

-- 10. DONNÉES INITIALES : RÔLES, PERMISSIONS & PARAMÈTRES SAPÉA
INSERT INTO public.admin_roles (code, label, description) VALUES
    ('super_admin', 'Super Administrateur', 'Accès total à la plateforme, aux finances, aux rôles et aux paramètres sensibles.'),
    ('general_admin', 'Administrateur Général', 'Gestion des opérations quotidiennes de la marketplace.'),
    ('catalog_moderator', 'Modérateur Catalogue', 'Validation des produits, catégories, boutiques et avis.'),
    ('seller_manager', 'Responsable Vendeurs', 'Examen des candidatures, vérifications et suspensions vendeurs.'),
    ('support_manager', 'Responsable Support', 'Gestion des acheteurs, réclamations, litiges et assistance.'),
    ('finance_manager', 'Responsable Financier', 'Gestion des commissions, portefeuilles, recharges et rapports financiers.')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.admin_permissions (key, module, description) VALUES
    ('dashboard.view', 'dashboard', 'Consulter le tableau de bord central'),
    ('sellers.view', 'sellers', 'Consulter la liste et les fiches vendeurs'),
    ('sellers.manage', 'sellers', 'Approuver, suspendre ou modifier un vendeur'),
    ('shops.manage', 'shops', 'Valider ou suspendre les boutiques'),
    ('buyers.view', 'buyers', 'Consulter les profils acheteurs'),
    ('buyers.manage', 'buyers', 'Désactiver ou réactiver un compte acheteur'),
    ('products.view', 'products', 'Consulter le catalogue et la file de modération'),
    ('products.moderate', 'products', 'Approuver, refuser ou suspendre un produit'),
    ('categories.manage', 'categories', 'Gérer les catégories et sous-catégories'),
    ('orders.view', 'orders', 'Consulter les commandes et sous-commandes'),
    ('orders.manage', 'orders', 'Intervenir sur les statuts de commande'),
    ('finance.view', 'finance', 'Consulter les indicateurs et rapports financiers'),
    ('finance.manage', 'finance', 'Confirmer les recharges, gérer les commissions et le taux'),
    ('ai.manage', 'ai', 'Gérer le Studio IA, les mannequins et le Styliste IA'),
    ('support.manage', 'support', 'Modérer les avis et traiter les litiges/réclamations'),
    ('marketing.manage', 'marketing', 'Gérer bannières, promotions, CMS et notifications'),
    ('audit.view', 'audit', 'Consulter le journal d''audit'),
    ('settings.manage', 'settings', 'Modifier les paramètres généraux de la marketplace'),
    ('admin.users.manage', 'admin', 'Gérer les comptes administrateurs'),
    ('admin.roles.manage', 'admin', 'Configurer les rôles et permissions')
ON CONFLICT (key) DO NOTHING;

-- Attribution des permissions aux rôles
INSERT INTO public.admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.admin_roles r CROSS JOIN public.admin_permissions p
WHERE r.code = 'super_admin'
ON CONFLICT DO NOTHING;

INSERT INTO public.admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.admin_roles r JOIN public.admin_permissions p
ON p.key IN (
    'dashboard.view', 'sellers.view', 'sellers.manage', 'shops.manage',
    'buyers.view', 'products.view', 'products.moderate', 'categories.manage',
    'orders.view', 'orders.manage', 'support.manage', 'marketing.manage', 'ai.manage'
)
WHERE r.code = 'general_admin'
ON CONFLICT DO NOTHING;

INSERT INTO public.admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.admin_roles r JOIN public.admin_permissions p
ON p.key IN ('dashboard.view', 'products.view', 'products.moderate', 'categories.manage', 'shops.manage', 'support.manage')
WHERE r.code = 'catalog_moderator'
ON CONFLICT DO NOTHING;

INSERT INTO public.admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.admin_roles r JOIN public.admin_permissions p
ON p.key IN ('dashboard.view', 'sellers.view', 'sellers.manage', 'shops.manage')
WHERE r.code = 'seller_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.admin_roles r JOIN public.admin_permissions p
ON p.key IN ('dashboard.view', 'buyers.view', 'buyers.manage', 'orders.view', 'support.manage')
WHERE r.code = 'support_manager'
ON CONFLICT DO NOTHING;

INSERT INTO public.admin_role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.admin_roles r JOIN public.admin_permissions p
ON p.key IN ('dashboard.view', 'finance.view', 'finance.manage', 'orders.view', 'audit.view')
WHERE r.code = 'finance_manager'
ON CONFLICT DO NOTHING;

-- Paramètres initiaux SAPÉA
INSERT INTO public.marketplace_settings (key, value, description) VALUES
    ('platform_identity', '{"name": "SAPÉA", "slogan": "Ton style, ton budget, ton identité.", "country": "Côte d''Ivoire", "currency": "XOF", "language": "fr", "timezone": "Africa/Abidjan"}'::jsonb, 'Identité officielle de la marketplace'),
    ('commission_rate_pct', '12'::jsonb, 'Taux de commission standard SAPÉA (%) hors frais de livraison'),
    ('contestation_delay_hours', '48'::jsonb, 'Délai de contestation après livraison avant capture définitive (heures)'),
    ('wallet_alert_threshold_xof', '5000'::jsonb, 'Seuil d''alerte par défaut des portefeuilles vendeurs (FCFA)'),
    ('ai_generation_daily_limit', '10'::jsonb, 'Limite quotidienne de générations Studio IA par vendeur')
ON CONFLICT (key) DO NOTHING;

DROP TRIGGER IF EXISTS set_updated_at_admin_profiles ON public.admin_profiles;
CREATE TRIGGER set_updated_at_admin_profiles BEFORE UPDATE ON public.admin_profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

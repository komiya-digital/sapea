-- ==============================================================================
-- SAPÉA — SCHÉMA COMPLET EN UN SEUL FICHIER (Supabase SQL Editor)
-- ==============================================================================
-- MODE D'EMPLOI :
--   1. Ouvrir Supabase Dashboard → SQL Editor → New query.
--   2. Coller TOUT ce fichier et cliquer sur Run (une seule fois, base vierge).
--   3. Contenu : migrations 01, 02, 03, 04, 05, avis produits, CMS/refunds,
--      dans l'ordre, puis le bootstrap du compte admin en fin de fichier.
--
-- ADAPTATION SQL EDITOR : les 17 ordres
--   ALTER TYPE ... ADD VALUE ... (nouvelles valeurs d'enum de la migration
--   20261214000002) ont été RETIRÉS de ce fichier : ils ne peuvent pas
--   s'exécuter dans la transaction de l'éditeur SQL et ne sont pas nécessaires
--   à la création des tables. Les fichiers de migration d'origine les
--   contiennent toujours (à jouer plus tard via CLI si besoin).
-- ==============================================================================



-- ===== DEBUT 20261122000001_initial_schema.sql =====
-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 01 : SCHÉMA RELATIONNEL INITIAL
-- Base de données : PostgreSQL 15+ / Supabase
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TYPES ET ÉNUMÉRATIONS MÉTIER
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('buyer', 'seller', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE seller_status AS ENUM ('pending_approval', 'active', 'suspended', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE product_status AS ENUM ('draft', 'pending_approval', 'approved', 'rejected', 'archived');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE order_status AS ENUM ('pending_payment', 'paid', 'processing', 'completed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE sub_order_status AS ENUM (
        'pending_confirmation',
        'confirmed',
        'in_preparation',
        'shipped',
        'delivered',
        'cancelled',
        'disputed'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE wallet_tx_type AS ENUM (
        'topup',
        'commission_reservation',
        'commission_capture',
        'reservation_release',
        'admin_adjustment'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE reservation_status AS ENUM ('pending', 'captured', 'released');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE dispute_status AS ENUM ('open', 'under_review', 'resolved_seller', 'resolved_buyer', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. TABLES FONDAMENTALES

-- A. Profils Utilisateurs (Extension d'auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    phone_number TEXT,
    role user_role DEFAULT 'buyer' NOT NULL,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- B. Boutiques Vendeurs (Marchands d'Abidjan)
CREATE TABLE IF NOT EXISTS public.sellers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    shop_name TEXT NOT NULL,
    shop_slug TEXT UNIQUE NOT NULL,
    description TEXT,
    logo_url TEXT,
    banner_url TEXT,
    commune TEXT NOT NULL, -- Ex: 'Adjamé', 'Treichville', 'Cocody', 'Marcory'
    address_details TEXT,
    phone_business TEXT NOT NULL,
    wave_merchant_id TEXT,
    orange_money_number TEXT,
    id_card_url TEXT NOT NULL, -- Document d'identité KYC obligatoire
    status seller_status DEFAULT 'pending_approval' NOT NULL,
    rejection_reason TEXT,
    is_active BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- C. Catégories de Produits
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    icon TEXT,
    description TEXT,
    sort_order INT DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- D. Produits du Catalogue
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT NOT NULL,
    base_price_xof NUMERIC(12, 0) NOT NULL CHECK (base_price_xof > 0), -- Entier en FCFA
    discount_price_xof NUMERIC(12, 0) CHECK (discount_price_xof IS NULL OR discount_price_xof < base_price_xof),
    images TEXT[] DEFAULT ARRAY[]::TEXT[] NOT NULL,
    status product_status DEFAULT 'draft' NOT NULL,
    gender VARCHAR(16) DEFAULT 'mixte' NOT NULL CHECK (gender IN ('homme', 'femme', 'enfant', 'mixte')),
    occasions TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_featured BOOLEAN DEFAULT false NOT NULL,
    moderation_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE (seller_id, slug)
);

-- E. Variantes de Produits (Tailles, Couleurs & Stocks)
CREATE TABLE IF NOT EXISTS public.product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    size VARCHAR(32) NOT NULL, -- 'S', 'M', 'L', 'XL', '40', '42', 'Sur mesure'
    color VARCHAR(64),
    sku VARCHAR(64),
    price_xof NUMERIC(12, 0) NOT NULL CHECK (price_xof > 0),
    stock_quantity INT DEFAULT 0 NOT NULL CHECK (stock_quantity >= 0),
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE (product_id, size, color)
);

-- F. Commandes Globales Acheteurs
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    total_amount_xof NUMERIC(12, 0) NOT NULL CHECK (total_amount_xof >= 0),
    status order_status DEFAULT 'pending_payment' NOT NULL,
    delivery_full_name TEXT NOT NULL,
    delivery_phone TEXT NOT NULL,
    delivery_commune TEXT NOT NULL,
    delivery_address_details TEXT NOT NULL,
    delivery_notes TEXT,
    payment_method VARCHAR(32) DEFAULT 'wave' NOT NULL CHECK (payment_method IN ('wave', 'orange_money', 'mtn_moov', 'cash_on_delivery')),
    idempotency_key UUID UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- G. Sous-Commandes Vendeurs (Order Splitting Strict)
CREATE TABLE IF NOT EXISTS public.sub_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
    eligible_amount_xof NUMERIC(12, 0) NOT NULL CHECK (eligible_amount_xof >= 0),
    delivery_fee_xof NUMERIC(12, 0) DEFAULT 0 NOT NULL CHECK (delivery_fee_xof >= 0),
    total_amount_xof NUMERIC(12, 0) NOT NULL CHECK (total_amount_xof >= eligible_amount_xof),
    commission_amount_xof NUMERIC(12, 0) NOT NULL CHECK (commission_amount_xof >= 0), -- 12% d'eligible_amount_xof
    status sub_order_status DEFAULT 'pending_confirmation' NOT NULL,
    rejection_reason TEXT,
    delivery_tracking_notes TEXT,
    delivered_at TIMESTAMPTZ,
    contestation_deadline_at TIMESTAMPTZ, -- Ex: delivered_at + 48h
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- H. Articles de Sous-Commandes
CREATE TABLE IF NOT EXISTS public.sub_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sub_order_id UUID NOT NULL REFERENCES public.sub_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
    product_name TEXT NOT NULL,
    variant_size VARCHAR(32) NOT NULL,
    variant_color VARCHAR(64),
    unit_price_xof NUMERIC(12, 0) NOT NULL CHECK (unit_price_xof > 0),
    quantity INT NOT NULL CHECK (quantity > 0),
    total_price_xof NUMERIC(12, 0) NOT NULL CHECK (total_price_xof > 0),
    product_image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- I. Portefeuilles Prépayés Vendeurs (Commissions SAPÉA)
CREATE TABLE IF NOT EXISTS public.seller_wallets (
    seller_id UUID PRIMARY KEY REFERENCES public.sellers(id) ON DELETE CASCADE,
    available_balance NUMERIC(12, 0) DEFAULT 0 NOT NULL CHECK (available_balance >= 0), -- Aucun solde négatif
    reserved_balance NUMERIC(12, 0) DEFAULT 0 NOT NULL CHECK (reserved_balance >= 0),
    alert_threshold NUMERIC(12, 0) DEFAULT 5000 NOT NULL CHECK (alert_threshold >= 0),
    is_restricted BOOLEAN DEFAULT false NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- J. Transactions Financières Immuables
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_id UUID NOT NULL REFERENCES public.seller_wallets(seller_id) ON DELETE RESTRICT,
    sub_order_id UUID REFERENCES public.sub_orders(id) ON DELETE SET NULL,
    transaction_type wallet_tx_type NOT NULL,
    amount NUMERIC(12, 0) NOT NULL,
    balance_before NUMERIC(12, 0) NOT NULL CHECK (balance_before >= 0),
    balance_after NUMERIC(12, 0) NOT NULL CHECK (balance_after >= 0),
    payment_reference TEXT,
    proof_document_url TEXT,
    notes TEXT,
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- K. Réservations de Commission (12%)
CREATE TABLE IF NOT EXISTS public.commission_reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sub_order_id UUID UNIQUE NOT NULL REFERENCES public.sub_orders(id) ON DELETE CASCADE,
    seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
    reserved_amount NUMERIC(12, 0) NOT NULL CHECK (reserved_amount > 0),
    status reservation_status DEFAULT 'pending' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    resolved_at TIMESTAMPTZ
);

-- L. Litiges et Réclamations
CREATE TABLE IF NOT EXISTS public.disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sub_order_id UUID NOT NULL REFERENCES public.sub_orders(id) ON DELETE CASCADE,
    opened_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    reason TEXT NOT NULL,
    details TEXT NOT NULL,
    evidence_urls TEXT[] DEFAULT ARRAY[]::TEXT[],
    status dispute_status DEFAULT 'open' NOT NULL,
    resolution_notes TEXT,
    resolved_by UUID REFERENCES public.profiles(id),
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- M. Journaux d'Audit Sécurité et Opérations Sensibles
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_name TEXT NOT NULL,
    entity_id TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- N. Moteur Styliste IA (ATELYA)
CREATE TABLE IF NOT EXISTS public.stylist_config (
    key VARCHAR(64) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.customer_style_preferences (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    favorite_styles TEXT[] DEFAULT ARRAY[]::TEXT[],
    preferred_colors TEXT[] DEFAULT ARRAY[]::TEXT[],
    usual_sizes JSONB DEFAULT '{"top": "M", "bottom": "40", "shoes": "42"}'::jsonb,
    habitual_budget_min NUMERIC(12, 0) DEFAULT 10000,
    habitual_budget_max NUMERIC(12, 0) DEFAULT 50000,
    frequent_occasions TEXT[] DEFAULT ARRAY['Travail & Bureau', 'Mariage / Cérémonie']::TEXT[],
    body_fit_preference VARCHAR(64) DEFAULT 'regular',
    consent_given BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.stylist_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    guest_session_token VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    last_interaction_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    session_context JSONB DEFAULT '{}'::jsonb,
    is_archived BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.stylist_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.stylist_sessions(id) ON DELETE CASCADE,
    user_message TEXT,
    gender VARCHAR(32),
    occasion VARCHAR(64),
    budget_max NUMERIC(12, 0),
    specific_item_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    prompt_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.generated_looks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.stylist_requests(id) ON DELETE CASCADE,
    tier VARCHAR(32) NOT NULL CHECK (tier IN ('ESSENTIEL', 'ÉQUILIBRÉ', 'SIGNATURE')),
    title VARCHAR(255) NOT NULL,
    stylist_rationale TEXT NOT NULL,
    total_price NUMERIC(12, 0) NOT NULL,
    budget_delta NUMERIC(12, 0) NOT NULL,
    cache_signature VARCHAR(128),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.look_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    look_id UUID NOT NULL REFERENCES public.generated_looks(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    selected_size VARCHAR(32) NOT NULL,
    selected_color VARCHAR(64) NOT NULL,
    unit_price NUMERIC(12, 0) NOT NULL,
    seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE RESTRICT,
    item_role VARCHAR(64) DEFAULT 'main',
    is_locked BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.saved_looks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    look_id UUID NOT NULL REFERENCES public.generated_looks(id) ON DELETE CASCADE,
    custom_note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    UNIQUE(user_id, look_id)
);

CREATE TABLE IF NOT EXISTS public.stylist_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.stylist_sessions(id) ON DELETE CASCADE,
    look_id UUID REFERENCES public.generated_looks(id) ON DELETE SET NULL,
    rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
    feedback_tag VARCHAR(64),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- INDEXES DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_products_seller ON public.products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_product_variants_prod ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_sub_orders_order ON public.sub_orders(order_id);
CREATE INDEX IF NOT EXISTS idx_sub_orders_seller ON public.sub_orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_wallet_tx_wallet ON public.wallet_transactions(wallet_id);

-- ===== FIN 20261122000001_initial_schema.sql =====


-- ===== DEBUT 20261122000002_rls_policies.sql =====
-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 02 : POLITIQUES ROW LEVEL SECURITY (RLS)
-- Sécurité et étanchéité stricte entre acheteurs, marchands et administrateurs
-- ==============================================================================

-- 1. ACTIVATION DE LA RLS SUR TOUTES LES TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commission_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_style_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.look_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_feedback ENABLE ROW LEVEL SECURITY;

-- 2. FONCTIONS DE CONTEXTE UTILISATEUR & SÉCURITÉ
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.get_current_seller_id()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT id FROM public.sellers
        WHERE user_id = auth.uid()
        LIMIT 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- 3. POLITIQUES : PROFILES
CREATE POLICY "Lecture des profils publics"
    ON public.profiles FOR SELECT
    USING (true);

CREATE POLICY "Les utilisateurs modifient leur propre profil"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- 4. POLITIQUES : SELLERS (Boutiques marchandes)
CREATE POLICY "Tout le monde peut voir les boutiques actives et vérifiées"
    ON public.sellers FOR SELECT
    USING (status = 'active' OR user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Création de boutique par le profil vendeur"
    ON public.sellers FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Les vendeurs modifient les infos non sensibles de leur boutique"
    ON public.sellers FOR UPDATE
    USING (auth.uid() = user_id OR public.is_admin())
    WITH CHECK (
        -- Les vendeurs ne peuvent pas modifier leur propre statut sans validation admin
        (auth.uid() = user_id AND status = (SELECT status FROM public.sellers WHERE id = id))
        OR public.is_admin()
    );

-- 5. POLITIQUES : CATEGORIES
CREATE POLICY "Lecture publique des catégories actives"
    ON public.categories FOR SELECT
    USING (is_active = true OR public.is_admin());

CREATE POLICY "Gestion des catégories réservée aux administrateurs"
    ON public.categories FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 6. POLITIQUES : PRODUCTS
CREATE POLICY "Lecture publique des produits approuvés de boutiques actives"
    ON public.products FOR SELECT
    USING (
        (status = 'approved' AND EXISTS (
            SELECT 1 FROM public.sellers s WHERE s.id = seller_id AND s.status = 'active'
        ))
        OR seller_id = public.get_current_seller_id()
        OR public.is_admin()
    );

CREATE POLICY "Les vendeurs créent leurs produits"
    ON public.products FOR INSERT
    WITH CHECK (seller_id = public.get_current_seller_id());

CREATE POLICY "Les vendeurs modifient leurs produits"
    ON public.products FOR UPDATE
    USING (seller_id = public.get_current_seller_id() OR public.is_admin())
    WITH CHECK (seller_id = public.get_current_seller_id() OR public.is_admin());

CREATE POLICY "Les vendeurs suppriment leurs produits"
    ON public.products FOR DELETE
    USING (seller_id = public.get_current_seller_id() OR public.is_admin());

-- 7. POLITIQUES : PRODUCT_VARIANTS
CREATE POLICY "Lecture publique des variantes pour produits visibles"
    ON public.product_variants FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.products p
            WHERE p.id = product_id
            AND (p.status = 'approved' OR p.seller_id = public.get_current_seller_id() OR public.is_admin())
        )
    );

CREATE POLICY "Les vendeurs gèrent les variantes de leurs produits"
    ON public.product_variants FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.products p
            WHERE p.id = product_id AND p.seller_id = public.get_current_seller_id()
        ) OR public.is_admin()
    );

-- 8. POLITIQUES : ORDERS (Commandes parentes)
CREATE POLICY "Les acheteurs voient leurs propres commandes"
    ON public.orders FOR SELECT
    USING (auth.uid() = buyer_id OR public.is_admin());

CREATE POLICY "Les acheteurs créent leurs commandes"
    ON public.orders FOR INSERT
    WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Seuls les admins ou les triggers modifient les commandes globales"
    ON public.orders FOR UPDATE
    USING (public.is_admin());

-- 9. POLITIQUES : SUB_ORDERS (Sous-commandes spécifiques à chaque vendeur)
CREATE POLICY "Visibilité étanche des sous-commandes"
    ON public.sub_orders FOR SELECT
    USING (
        seller_id = public.get_current_seller_id()
        OR EXISTS (
            SELECT 1 FROM public.orders o
            WHERE o.id = order_id AND o.buyer_id = auth.uid()
        )
        OR public.is_admin()
    );

CREATE POLICY "Les vendeurs mettent à jour le statut de préparation/expédition"
    ON public.sub_orders FOR UPDATE
    USING (seller_id = public.get_current_seller_id() OR public.is_admin())
    WITH CHECK (seller_id = public.get_current_seller_id() OR public.is_admin());

-- 10. POLITIQUES : SUB_ORDER_ITEMS
CREATE POLICY "Visibilité des articles de sous-commande"
    ON public.sub_order_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.sub_orders so
            WHERE so.id = sub_order_id
            AND (
                so.seller_id = public.get_current_seller_id()
                OR EXISTS (
                    SELECT 1 FROM public.orders o
                    WHERE o.id = so.order_id AND o.buyer_id = auth.uid()
                )
                OR public.is_admin()
            )
        )
    );

-- 11. POLITIQUES : SELLER_WALLETS (Portefeuille Prépayé)
-- Interdiction formelle de modification directe depuis le frontend (INSERT/UPDATE/DELETE via SQL sécurisé uniquement)
CREATE POLICY "Le vendeur consulte son propre portefeuille"
    ON public.seller_wallets FOR SELECT
    USING (seller_id = public.get_current_seller_id() OR public.is_admin());

-- 12. POLITIQUES : WALLET_TRANSACTIONS (Journal immuable)
CREATE POLICY "Le vendeur consulte l'historique de ses transactions"
    ON public.wallet_transactions FOR SELECT
    USING (wallet_id = public.get_current_seller_id() OR public.is_admin());

-- 13. POLITIQUES : COMMISSION_RESERVATIONS
CREATE POLICY "Le vendeur consulte ses réservations de commission"
    ON public.commission_reservations FOR SELECT
    USING (seller_id = public.get_current_seller_id() OR public.is_admin());

-- 14. POLITIQUES : DISPUTES
CREATE POLICY "Les parties concernées et admins voient les litiges"
    ON public.disputes FOR SELECT
    USING (
        opened_by = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.sub_orders so
            WHERE so.id = sub_order_id AND so.seller_id = public.get_current_seller_id()
        )
        OR public.is_admin()
    );

CREATE POLICY "Les acheteurs ouvrent des litiges sur leurs sous-commandes"
    ON public.disputes FOR INSERT
    WITH CHECK (auth.uid() = opened_by);

-- 15. POLITIQUES : AUDIT_LOGS
CREATE POLICY "Seuls les admins consultent les journaux d'audit"
    ON public.audit_logs FOR SELECT
    USING (public.is_admin());

-- 16. POLITIQUES : MOTEUR STYLISTE IA
CREATE POLICY "Préférences vestimentaires privées"
    ON public.customer_style_preferences FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Sessions styliste privées ou invités"
    ON public.stylist_sessions FOR ALL
    USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Requêtes styliste associées à la session"
    ON public.stylist_requests FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.stylist_sessions s
            WHERE s.id = session_id AND (s.user_id = auth.uid() OR s.user_id IS NULL)
        )
    );

CREATE POLICY "Looks générés visibles par l'utilisateur de la session"
    ON public.generated_looks FOR SELECT
    USING (true);

CREATE POLICY "Articles de look visibles par tous"
    ON public.look_items FOR SELECT
    USING (true);

CREATE POLICY "Favoris de looks privés"
    ON public.saved_looks FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Feedbacks styliste"
    ON public.stylist_feedback FOR ALL
    USING (true);

-- ===== FIN 20261122000002_rls_policies.sql =====


-- ===== DEBUT 20261122000003_triggers_and_functions.sql =====
-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 03 : TRIGGERS & PROCÉDURES TRANSACTIONNELLES
-- Sécurité financière, intégrité monétaire et automatismes de profil/portefeuille
-- ==============================================================================

-- 1. FONCTION DE MISE À JOUR DU TIMESTAMP updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Application des triggers updated_at
DROP TRIGGER IF EXISTS set_updated_at_profiles ON public.profiles;
CREATE TRIGGER set_updated_at_profiles BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_sellers ON public.sellers;
CREATE TRIGGER set_updated_at_sellers BEFORE UPDATE ON public.sellers FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_products ON public.products;
CREATE TRIGGER set_updated_at_products BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_variants ON public.product_variants;
CREATE TRIGGER set_updated_at_variants BEFORE UPDATE ON public.product_variants FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_orders ON public.orders;
CREATE TRIGGER set_updated_at_orders BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_sub_orders ON public.sub_orders;
CREATE TRIGGER set_updated_at_sub_orders BEFORE UPDATE ON public.sub_orders FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_wallets ON public.seller_wallets;
CREATE TRIGGER set_updated_at_wallets BEFORE UPDATE ON public.seller_wallets FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 2. CRÉATION AUTOMATIQUE DU PROFIL LORS DE L'INSCRIPTION AUTH.USERS
--    Version durcie : type qualifié + search_path fixé (le type non qualifié
--    peut être introuvable dans la session GoTrue -> erreur 500 à l'inscription),
--    cast protégé, ON CONFLICT DO NOTHING, et aucun échec ne bloque le compte Auth.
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

-- 3. PROVISIONNEMENT AUTOMATIQUE DU PORTEFEUILLE LORS DE LA CRÉATION D'UNE BOUTIQUE
CREATE OR REPLACE FUNCTION public.handle_new_seller()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.seller_wallets (seller_id, available_balance, reserved_balance, alert_threshold)
    VALUES (NEW.id, 0, 0, 5000)
    ON CONFLICT (seller_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_seller_created ON public.sellers;
CREATE TRIGGER on_seller_created
    AFTER INSERT ON public.sellers
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_seller();

-- 4. FONCTION TRANSACTIONNELLE 1 : RÉSERVATION DE COMMISSION (12%) LORS DE LA CONFIRMATION
CREATE OR REPLACE FUNCTION public.reserve_commission(
    p_seller_id UUID,
    p_sub_order_id UUID,
    p_eligible_amount NUMERIC
) RETURNS BOOLEAN AS $$
DECLARE
    v_commission_amount NUMERIC(12, 0);
    v_available NUMERIC(12, 0);
    v_reserved NUMERIC(12, 0);
    v_is_restricted BOOLEAN;
BEGIN
    -- Calcul strict 12% sans centimes
    v_commission_amount := ROUND(p_eligible_amount * 0.12);

    -- Verrouillage de la ligne du wallet pour éliminer les écritures concurrentes
    SELECT available_balance, reserved_balance, is_restricted
    INTO v_available, v_reserved, v_is_restricted
    FROM public.seller_wallets
    WHERE seller_id = p_seller_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Portefeuille vendeur introuvable pour seller_id %', p_seller_id;
    END IF;

    IF v_is_restricted THEN
        RAISE EXCEPTION 'Le portefeuille de ce vendeur fait l''objet d''une restriction administrative.';
    END IF;

    IF v_available < v_commission_amount THEN
        RAISE EXCEPTION 'Solde de portefeuille prépayé insuffisant (% FCFA disponible, % FCFA requis pour la commission de 12%%).',
            v_available, v_commission_amount;
    END IF;

    -- Débit atomique du disponible vers la réserve
    UPDATE public.seller_wallets
    SET available_balance = available_balance - v_commission_amount,
        reserved_balance = reserved_balance + v_commission_amount,
        updated_at = NOW()
    WHERE seller_id = p_seller_id;

    -- Création ou mise à jour de l'enregistrement de réservation
    INSERT INTO public.commission_reservations (sub_order_id, seller_id, reserved_amount, status)
    VALUES (p_sub_order_id, p_seller_id, v_commission_amount, 'pending')
    ON CONFLICT (sub_order_id) DO UPDATE
    SET reserved_amount = EXCLUDED.reserved_amount,
        status = 'pending';

    -- Traçabilité immuable dans le journal financier
    INSERT INTO public.wallet_transactions (
        wallet_id,
        sub_order_id,
        transaction_type,
        amount,
        balance_before,
        balance_after,
        notes
    ) VALUES (
        p_seller_id,
        p_sub_order_id,
        'commission_reservation',
        v_commission_amount,
        v_available,
        v_available - v_commission_amount,
        'Réservation automatique commission SAPÉA 12% (Commande ' || p_sub_order_id || ')'
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. FONCTION TRANSACTIONNELLE 2 : CAPTURE DÉFINITIVE DE LA COMMISSION (LIVRAISON FINALISÉE)
CREATE OR REPLACE FUNCTION public.capture_commission(
    p_sub_order_id UUID
) RETURNS BOOLEAN AS $$
DECLARE
    v_res RECORD;
    v_available NUMERIC(12, 0);
    v_reserved NUMERIC(12, 0);
BEGIN
    SELECT * INTO v_res
    FROM public.commission_reservations
    WHERE sub_order_id = p_sub_order_id AND status = 'pending'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Aucune réservation en attente trouvée pour la sous-commande %', p_sub_order_id;
    END IF;

    SELECT available_balance, reserved_balance
    INTO v_available, v_reserved
    FROM public.seller_wallets
    WHERE seller_id = v_res.seller_id
    FOR UPDATE;

    -- Débit définitif de la réserve (capture)
    UPDATE public.seller_wallets
    SET reserved_balance = reserved_balance - v_res.reserved_amount,
        updated_at = NOW()
    WHERE seller_id = v_res.seller_id;

    -- Marquer la réservation comme capturée
    UPDATE public.commission_reservations
    SET status = 'captured',
        resolved_at = NOW()
    WHERE id = v_res.id;

    -- Inscription dans le grand livre
    INSERT INTO public.wallet_transactions (
        wallet_id,
        sub_order_id,
        transaction_type,
        amount,
        balance_before,
        balance_after,
        notes
    ) VALUES (
        v_res.seller_id,
        p_sub_order_id,
        'commission_capture',
        v_res.reserved_amount,
        v_available,
        v_available,
        'Capture définitive commission SAPÉA 12% après livraison (Commande ' || p_sub_order_id || ')'
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. FONCTION TRANSACTIONNELLE 3 : LIBÉRATION DE RÉSERVATION (ANNULATION OU RETOUR VALIDÉ)
CREATE OR REPLACE FUNCTION public.release_commission(
    p_sub_order_id UUID,
    p_reason TEXT DEFAULT 'Annulation de commande'
) RETURNS BOOLEAN AS $$
DECLARE
    v_res RECORD;
    v_available NUMERIC(12, 0);
    v_reserved NUMERIC(12, 0);
BEGIN
    SELECT * INTO v_res
    FROM public.commission_reservations
    WHERE sub_order_id = p_sub_order_id AND status = 'pending'
    FOR UPDATE;

    IF NOT FOUND THEN
        -- Si aucune réservation en attente, rien à libérer
        RETURN FALSE;
    END IF;

    SELECT available_balance, reserved_balance
    INTO v_available, v_reserved
    FROM public.seller_wallets
    WHERE seller_id = v_res.seller_id
    FOR UPDATE;

    -- Restitution du montant réservé dans le solde disponible
    UPDATE public.seller_wallets
    SET available_balance = available_balance + v_res.reserved_amount,
        reserved_balance = reserved_balance - v_res.reserved_amount,
        updated_at = NOW()
    WHERE seller_id = v_res.seller_id;

    -- Marquer la réservation comme libérée
    UPDATE public.commission_reservations
    SET status = 'released',
        resolved_at = NOW()
    WHERE id = v_res.id;

    -- Journal financier
    INSERT INTO public.wallet_transactions (
        wallet_id,
        sub_order_id,
        transaction_type,
        amount,
        balance_before,
        balance_after,
        notes
    ) VALUES (
        v_res.seller_id,
        p_sub_order_id,
        'reservation_release',
        v_res.reserved_amount,
        v_available,
        v_available + v_res.reserved_amount,
        'Libération commission : ' || p_reason || ' (Commande ' || p_sub_order_id || ')'
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. FONCTION TRANSACTIONNELLE 4 : CRÉDIT DE RECHARGE DE PORTEFEUILLE (CONFIRMATION WAVE / ADMIN)
CREATE OR REPLACE FUNCTION public.credit_wallet_topup(
    p_seller_id UUID,
    p_amount NUMERIC,
    p_payment_reference TEXT,
    p_proof_url TEXT DEFAULT NULL,
    p_notes TEXT DEFAULT 'Recharge confirmée'
) RETURNS BOOLEAN AS $$
DECLARE
    v_available NUMERIC(12, 0);
BEGIN
    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Le montant de recharge doit être strictement positif.';
    END IF;

    SELECT available_balance
    INTO v_available
    FROM public.seller_wallets
    WHERE seller_id = p_seller_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Portefeuille vendeur introuvable pour seller_id %', p_seller_id;
    END IF;

    -- Crédit atomique
    UPDATE public.seller_wallets
    SET available_balance = available_balance + p_amount,
        is_restricted = false, -- Levée de restriction automatique si solvable
        updated_at = NOW()
    WHERE seller_id = p_seller_id;

    -- Écriture immuable
    INSERT INTO public.wallet_transactions (
        wallet_id,
        transaction_type,
        amount,
        balance_before,
        balance_after,
        payment_reference,
        proof_document_url,
        notes,
        created_by
    ) VALUES (
        p_seller_id,
        'topup',
        p_amount,
        v_available,
        v_available + p_amount,
        p_payment_reference,
        p_proof_url,
        p_notes,
        auth.uid()
    );

    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===== FIN 20261122000003_triggers_and_functions.sql =====


-- ===== DEBUT 20261212000004_admin_rbac_and_settings.sql =====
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

-- ===== FIN 20261212000004_admin_rbac_and_settings.sql =====


-- ===== DEBUT 20261213000005_backoffice_tables.sql =====
-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 05 : TABLES OPÉRATIONNELLES DU BACK-OFFICE
-- Tables nécessaires au back-office administrateur (recharges de portefeuille,
-- journaux de vérification vendeurs, logs de modération produits, bibliothèque
-- IA (mannequins / générations), notifications plateforme et tickets support.
-- Les tables existantes (audit_logs, admin_roles, admin_permissions,
-- admin_profiles, marketplace_settings, disputes, ...) sont réutilisées.
-- ==============================================================================

-- 1. RECHARGES DE PORTEFEUILLES (demandes de recharge vérifiée par l'admin)
CREATE TABLE IF NOT EXISTS public.wallet_topup_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
    amount_xof NUMERIC(12, 0) NOT NULL CHECK (amount_xof > 0),
    payment_method TEXT NOT NULL CHECK (payment_method IN ('wave', 'orange_money', 'mtn_moov', 'cash_on_delivery')),
    payment_reference TEXT,
    proof_url TEXT,
    status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'approved', 'rejected')),
    rejection_reason TEXT,
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. JOURNAUX DE VÉRIFICATION DES VENDEURS (actions administrateur traçables)
CREATE TABLE IF NOT EXISTS public.seller_verification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES public.sellers(id) ON DELETE CASCADE,
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL CHECK (action IN ('created', 'approved', 'rejected', 'under_review', 'suspended', 'reactivated', 'information_requested')),
    reason TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. JOURNAUX DE MODÉRATION DES PRODUITS (actions administrateur traçables)
CREATE TABLE IF NOT EXISTS public.product_moderation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL CHECK (action IN ('created', 'approved', 'rejected', 'under_review', 'suspended', 'archived', 'correction_requested')),
    reason TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. RÉFÉRENCES DE MANNEQUINS IA (bibliothèque de modèles visuels)
CREATE TABLE IF NOT EXISTS public.ai_model_references (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. GÉNÉRATIONS DE PRODUITS PAR L'IA (Studio IA)
CREATE TABLE IF NOT EXISTS public.ai_product_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID REFERENCES public.sellers(id) ON DELETE SET NULL,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    model_code TEXT,
    prompt TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed')),
    cost_estimate NUMERIC(12, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. NOTIFICATIONS PLATEFORME (audience : buyer | seller | admin)
CREATE TABLE IF NOT EXISTS public.platform_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    audience TEXT NOT NULL CHECK (audience IN ('buyer', 'seller', 'admin')),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info',
    payload JSONB DEFAULT '{}'::jsonb,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TICKETS SUPPORT (réclamations et demandes d'assistance)
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'under_review', 'waiting_customer', 'waiting_seller', 'resolved', 'rejected', 'escalated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ACTIVATION RLS ET POLITIQUES (accès réservé aux administrateurs)
ALTER TABLE public.wallet_topup_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_verification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_moderation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_model_references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_product_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

-- wallet_topup_requests : seul un admin lit ou met à jour une demande
CREATE POLICY "Lecture des demandes de recharge par les administrateurs"
    ON public.wallet_topup_requests FOR SELECT
    USING (public.is_admin());

CREATE POLICY "Création des demandes de recharge par les administrateurs (service)"
    ON public.wallet_topup_requests FOR INSERT
    WITH CHECK (public.is_admin());

CREATE POLICY "Mise à jour des demandes de recharge par les administrateurs"
    ON public.wallet_topup_requests FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- seller_verification_logs : lecture et écriture par les administrateurs
CREATE POLICY "Journaux de vérification des vendeurs consultables par les administrateurs"
    ON public.seller_verification_logs FOR SELECT
    USING (public.is_admin());
CREATE POLICY "Journaux de vérification des vendeurs modifiables par les administrateurs"
    ON public.seller_verification_logs FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- product_moderation_logs : lecture et écriture par les administrateurs
CREATE POLICY "Journaux de modération des produits consultables par les administrateurs"
    ON public.product_moderation_logs FOR SELECT
    USING (public.is_admin());
CREATE POLICY "Journaux de modération des produits modifiables par les administrateurs"
    ON public.product_moderation_logs FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ai_model_references : lecture et écriture par les administrateurs
CREATE POLICY "Références de mannequins consultables par les administrateurs"
    ON public.ai_model_references FOR SELECT
    USING (public.is_admin());
CREATE POLICY "Références de mannequins modifiables par les administrateurs"
    ON public.ai_model_references FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ai_product_generations : lecture par les administrateurs
CREATE POLICY "Générations IA consultables par les administrateurs"
    ON public.ai_product_generations FOR SELECT
    USING (public.is_admin());

-- platform_notifications : seule l'audience cible ou l'admin peut lire
CREATE POLICY "Lecture des notifications par l'audience cible ou par les administrateurs"
    ON public.platform_notifications FOR SELECT
    USING (public.is_admin() OR EXISTS (
        SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role::text = audience
    ));

-- support_tickets : consultation par l'acheteur concerné ou par les administrateurs
CREATE POLICY "Lecture des tickets support par l'acheteur ou par les administrateurs"
    ON public.support_tickets FOR SELECT
    USING (public.is_admin() OR buyer_id = auth.uid());

-- 9. INDEXES DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_wallet_topup_requests_seller ON public.wallet_topup_requests(seller_id);
CREATE INDEX IF NOT EXISTS idx_wallet_topup_requests_status ON public.wallet_topup_requests(status);
CREATE INDEX IF NOT EXISTS idx_seller_verification_logs_seller ON public.seller_verification_logs(seller_id);
CREATE INDEX IF NOT EXISTS idx_product_moderation_logs_product ON public.product_moderation_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_ai_product_generations_seller ON public.ai_product_generations(seller_id);
CREATE INDEX IF NOT EXISTS idx_platform_notifications_audience ON public.platform_notifications(audience);
CREATE INDEX IF NOT EXISTS idx_support_tickets_buyer ON public.support_tickets(buyer_id);

-- ===== FIN 20261213000005_backoffice_tables.sql =====


-- ===== DEBUT 20261214000001_phase_f_reviews.sql =====
-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 06 : AVIS CLIENTS (modération)
-- Table product_reviews : notes produits laissées par les acheteurs.
-- RLS : lecture réservée aux administrateurs (masquage/restauration par admin).
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.product_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    buyer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    is_hidden BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture des avis par les administrateurs"
    ON public.product_reviews FOR SELECT
    USING (public.is_admin());

CREATE INDEX IF NOT EXISTS idx_product_reviews_product ON public.product_reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_product_reviews_buyer ON public.product_reviews(buyer_id);

-- ===== FIN 20261214000001_phase_f_reviews.sql =====


-- ===== DEBUT 20261214000002_phase_rest_cms_refunds.sql =====
-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 06 : RESTE BACK-OFFICE (CMS, MARKETING, REMBOURSEMENTS)
-- Tables marketing/CMS du back-office, table refunds, colonne de désactivation
-- des acheteurs sur profiles, et alignement par AJOUTS des enums métier.
-- Aucun renommage : les anciennes valeurs restent valides (compatibilité code).
-- Les nouvelles valeurs d'enum ne sont pas utilisées dans cette migration
-- (règle PostgreSQL : utilisables uniquement après commit).
-- ==============================================================================

-- 1. ALIGNEMENT DES ENUMS (ajouts uniquement, IF NOT EXISTS)





-- 2. MODÉRATION DES COMPTES ACHETEURS (désactivation sans suppression)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS suspended_reason TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ;

-- 3. BANNIÈRES DE LA PAGE D'ACCUEIL / MARKETING
CREATE TABLE IF NOT EXISTS public.marketing_banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    subtitle TEXT,
    image_url TEXT,
    link_url TEXT,
    placement TEXT NOT NULL DEFAULT 'home_hero' CHECK (placement IN ('home_hero', 'home_mid', 'catalog_top', 'seller_banner')),
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. COLLECTIONS MISES EN AVANT (sélections éditoriales)
CREATE TABLE IF NOT EXISTS public.marketing_collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image_url TEXT,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    seller_id UUID REFERENCES public.sellers(id) ON DELETE SET NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PROMOTIONS & CAMPAGNES (codes encadrés, jamais d'activation automatique)
CREATE TABLE IF NOT EXISTS public.marketing_promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    description TEXT,
    discount_type TEXT NOT NULL DEFAULT 'percent' CHECK (discount_type IN ('percent', 'fixed')),
    discount_value NUMERIC(12, 2) NOT NULL CHECK (discount_value > 0),
    min_amount_xof NUMERIC(12, 0) CHECK (min_amount_xof IS NULL OR min_amount_xof >= 0),
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. PAGES CMS (FAQ, CGU, confidentialité, retours, à propos...)
CREATE TABLE IF NOT EXISTS public.cms_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'other' CHECK (kind IN ('faq', 'cgu', 'privacy', 'returns', 'about', 'other')),
    content TEXT NOT NULL DEFAULT '',
    is_published BOOLEAN NOT NULL DEFAULT false,
    sort_order INT NOT NULL DEFAULT 0,
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. REMBOURSEMENTS (validation admin manuelle, aucun reversement automatique)
--    Le client paie directement le vendeur : le remboursement est une opération
--    déclarée/vérifiée par l'admin, notée ici pour traçabilité et reporting.
--    commission_reversed = la commission réservée/capturée a été contre-passée.
CREATE TABLE IF NOT EXISTS public.refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    sub_order_id UUID REFERENCES public.sub_orders(id) ON DELETE SET NULL,
    buyer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    seller_id UUID REFERENCES public.sellers(id) ON DELETE SET NULL,
    amount_xof NUMERIC(12, 0) NOT NULL CHECK (amount_xof > 0),
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_verification' CHECK (status IN ('pending_verification', 'approved', 'rejected', 'completed', 'failed')),
    payment_method TEXT CHECK (payment_method IS NULL OR payment_method IN ('wave', 'orange_money', 'mtn_moov', 'cash_on_delivery')),
    payment_reference TEXT,
    commission_reversed BOOLEAN NOT NULL DEFAULT false,
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    rejection_reason TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. TRIGGERS updated_at
DROP TRIGGER IF EXISTS set_updated_at_marketing_banners ON public.marketing_banners;
CREATE TRIGGER set_updated_at_marketing_banners BEFORE UPDATE ON public.marketing_banners FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
DROP TRIGGER IF EXISTS set_updated_at_marketing_collections ON public.marketing_collections;
CREATE TRIGGER set_updated_at_marketing_collections BEFORE UPDATE ON public.marketing_collections FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
DROP TRIGGER IF EXISTS set_updated_at_marketing_promotions ON public.marketing_promotions;
CREATE TRIGGER set_updated_at_marketing_promotions BEFORE UPDATE ON public.marketing_promotions FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
DROP TRIGGER IF EXISTS set_updated_at_cms_pages ON public.cms_pages;
CREATE TRIGGER set_updated_at_cms_pages BEFORE UPDATE ON public.cms_pages FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
DROP TRIGGER IF EXISTS set_updated_at_refunds ON public.refunds;
CREATE TRIGGER set_updated_at_refunds BEFORE UPDATE ON public.refunds FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 9. ACTIVATION RLS
ALTER TABLE public.marketing_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketing_promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cms_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;

-- marketing_banners : lecture publique des bannières actives dans leur fenêtre, admin tout
CREATE POLICY "Lecture des bannières actives par le public"
    ON public.marketing_banners FOR SELECT
    USING (is_active = true AND (starts_at IS NULL OR starts_at <= NOW()) AND (ends_at IS NULL OR ends_at >= NOW()));
CREATE POLICY "Gestion des bannières par les administrateurs"
    ON public.marketing_banners FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- marketing_collections : lecture publique des collections actives, admin tout
CREATE POLICY "Lecture des collections actives par le public"
    ON public.marketing_collections FOR SELECT
    USING (is_active = true);
CREATE POLICY "Gestion des collections par les administrateurs"
    ON public.marketing_collections FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- marketing_promotions : codes réservés aux administrateurs (pas de lecture publique)
CREATE POLICY "Gestion des promotions par les administrateurs"
    ON public.marketing_promotions FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- cms_pages : lecture publique des pages publiées, admin tout
CREATE POLICY "Lecture des pages CMS publiées par le public"
    ON public.cms_pages FOR SELECT
    USING (is_published = true);
CREATE POLICY "Gestion des pages CMS par les administrateurs"
    ON public.cms_pages FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- refunds : admin tout; acheteur et vendeur concernés en lecture seule
CREATE POLICY "Lecture des remboursements par les administrateurs"
    ON public.refunds FOR SELECT
    USING (public.is_admin());
CREATE POLICY "Création et mise à jour des remboursements par les administrateurs"
    ON public.refunds FOR ALL
    USING (public.is_admin())
    WITH CHECK (public.is_admin());
CREATE POLICY "Lecture de ses remboursements par l'acheteur"
    ON public.refunds FOR SELECT
    USING (buyer_id = auth.uid());
CREATE POLICY "Lecture des remboursements de sa boutique par le vendeur"
    ON public.refunds FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.sellers s WHERE s.id = refunds.seller_id AND s.user_id = auth.uid()
    ));

-- 10. INDEXES
CREATE INDEX IF NOT EXISTS idx_marketing_banners_active ON public.marketing_banners(is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_marketing_collections_active ON public.marketing_collections(is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_marketing_collections_category ON public.marketing_collections(category_id);
CREATE INDEX IF NOT EXISTS idx_marketing_promotions_active ON public.marketing_promotions(is_active);
CREATE INDEX IF NOT EXISTS idx_cms_pages_published ON public.cms_pages(is_published, sort_order);
CREATE INDEX IF NOT EXISTS idx_refunds_order ON public.refunds(order_id);
CREATE INDEX IF NOT EXISTS idx_refunds_buyer ON public.refunds(buyer_id);
CREATE INDEX IF NOT EXISTS idx_refunds_seller ON public.refunds(seller_id);
CREATE INDEX IF NOT EXISTS idx_refunds_status ON public.refunds(status);

-- 11. CORRECTIONS RLS ISSUES DE LA VÉRIFICATION PRÉ-APPLICATION
--    Contrôle systématique des opérations réellement effectuées par le code
--    (services admin/vendeur) contre les politiques des migrations 02, 05 et
--    20261214000001. Sans ces corrections, les écritures ci-dessous seraient
--                silencieusement refusées par la RLS sur la base réelle.

-- 11.a Profils : un administrateur doit pouvoir modérer les autres profils
--      (désactivation acheteur). La politique historique n'autorise que
--      auth.uid() = id, donc l'admin ne pouvait pas mettre à jour un tiers.
DROP POLICY IF EXISTS "Les administrateurs modèrent les profils" ON public.profiles;
CREATE POLICY "Les administrateurs modèrent les profils"
    ON public.profiles FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 11.b Protection des colonnes sensibles des profils côté serveur :
--      un non-admin ne peut ni changer son rôle (escalade vers 'admin'),
--      ni se réactiver (is_active), ni modifier email/suspension sur sa ligne.
CREATE OR REPLACE FUNCTION public.guard_profile_sensitive_columns()
RETURNS TRIGGER AS $$
BEGIN
    IF public.is_admin() THEN
        RETURN NEW;
    END IF;
    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.is_active IS DISTINCT FROM OLD.is_active
       OR NEW.suspended_reason IS DISTINCT FROM OLD.suspended_reason
       OR NEW.suspended_at IS DISTINCT FROM OLD.suspended_at THEN
        RAISE EXCEPTION 'Modification réservée aux administrateurs (rôle, email, statut du compte).';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS guard_profiles_sensitive_columns ON public.profiles;
CREATE TRIGGER guard_profiles_sensitive_columns
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.guard_profile_sensitive_columns();

-- 11.c Recharges : le vendeur soumet et consulte SES demandes (pending uniquement).
DROP POLICY IF EXISTS "Les vendeurs soumettent leurs demandes de recharge" ON public.wallet_topup_requests;
CREATE POLICY "Les vendeurs soumettent leurs demandes de recharge"
    ON public.wallet_topup_requests FOR INSERT
    WITH CHECK (seller_id = public.get_current_seller_id() AND status = 'pending_verification');
DROP POLICY IF EXISTS "Les vendeurs consultent leurs demandes de recharge" ON public.wallet_topup_requests;
CREATE POLICY "Les vendeurs consultent leurs demandes de recharge"
    ON public.wallet_topup_requests FOR SELECT
    USING (seller_id = public.get_current_seller_id());

-- 11.d Notifications plateforme : création/mise à jour réservées aux admins
--      (adminModerationService.createPlatformNotification).
DROP POLICY IF EXISTS "Création des notifications par les administrateurs" ON public.platform_notifications;
CREATE POLICY "Création des notifications par les administrateurs"
    ON public.platform_notifications FOR INSERT
    WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS "Mise à jour des notifications par les administrateurs" ON public.platform_notifications;
CREATE POLICY "Mise à jour des notifications par les administrateurs"
    ON public.platform_notifications FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 11.e Tickets support : l'acheteur crée ses tickets, l'admin les traite
--      (adminModerationService.setSupportTicketStatus).
DROP POLICY IF EXISTS "Les acheteurs créent leurs tickets support" ON public.support_tickets;
CREATE POLICY "Les acheteurs créent leurs tickets support"
    ON public.support_tickets FOR INSERT
    WITH CHECK (buyer_id = auth.uid());
DROP POLICY IF EXISTS "Traitement des tickets support par les administrateurs" ON public.support_tickets;
CREATE POLICY "Traitement des tickets support par les administrateurs"
    ON public.support_tickets FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 11.f Litiges : traitement réservé aux administrateurs
--      (adminModerationService.setDisputeStatus ; seule une lecture existait).
DROP POLICY IF EXISTS "Traitement des litiges par les administrateurs" ON public.disputes;
CREATE POLICY "Traitement des litiges par les administrateurs"
    ON public.disputes FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 11.g Avis produits : l'acheteur publie son avis, l'admin modère (masquage)
--      (adminModerationService.setReviewHidden ; seule une lecture existait).
DROP POLICY IF EXISTS "Les acheteurs publient leurs avis" ON public.product_reviews;
CREATE POLICY "Les acheteurs publient leurs avis"
    ON public.product_reviews FOR INSERT
    WITH CHECK (buyer_id = auth.uid());
DROP POLICY IF EXISTS "Modération des avis par les administrateurs" ON public.product_reviews;
CREATE POLICY "Modération des avis par les administrateurs"
    ON public.product_reviews FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 11.h stylist_config : seule table métier sans RLS (migration 01).
--      Elle n'est lue/écrite que par l'admin (adminAiService) : activation RLS
--      avec accès administrateur uniquement, aucun accès public via la clé anon.
ALTER TABLE public.stylist_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lecture de la configuration du styliste par les administrateurs" ON public.stylist_config;
CREATE POLICY "Lecture de la configuration du styliste par les administrateurs"
    ON public.stylist_config FOR SELECT
    USING (public.is_admin());
DROP POLICY IF EXISTS "Mise à jour de la configuration du styliste par les administrateurs" ON public.stylist_config;
CREATE POLICY "Mise à jour de la configuration du styliste par les administrateurs"
    ON public.stylist_config FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ===== FIN 20261214000002_phase_rest_cms_refunds.sql =====


-- ===== BOOTSTRAP ADMIN (komiyadigital@gmail.com) =====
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

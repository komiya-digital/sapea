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

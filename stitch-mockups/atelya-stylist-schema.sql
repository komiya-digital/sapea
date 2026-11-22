-- ==============================================================================
-- SAPÉA MARKETPLACE — INTÉGRATION STYLISTE IA EXPERT (NOM DE CODE CONFIGURABLE : ATELYA)
-- Architecture de base de données Supabase, Edge Functions & Sécurité RLS
-- ==============================================================================

-- 1. Configuration centrale du Styliste (Modifiable sans impact structurel de code)
CREATE TABLE IF NOT EXISTS public.stylist_config (
    key VARCHAR(64) PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.stylist_config (key, value) VALUES 
('stylist_identity', '{
    "codename": "ATELYA",
    "signature": "L''art de bien s''habiller, selon ton style et ton budget.",
    "role": "Styliste personnel expert de SAPÉA",
    "version": "1.0.0",
    "default_currency": "XOF",
    "tone": "professionnel, bienveillant, expert, ancré dans l''élégance contemporaine africaine et ivoirienne",
    "rules": {
        "max_products_sent_to_gemini": 25,
        "enforce_budget_cap": true,
        "max_looks_per_generation": 3,
        "categories": ["ESSENTIEL", "ÉQUILIBRÉ", "SIGNATURE"]
    }
}'::jsonb)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();

-- 2. Préférences vestimentaires clients (Mémoire & Consentement)
CREATE TABLE IF NOT EXISTS public.customer_style_preferences (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    favorite_styles TEXT[] DEFAULT ARRAY[]::TEXT[],
    preferred_colors TEXT[] DEFAULT ARRAY[]::TEXT[],
    usual_sizes JSONB DEFAULT '{"top": "M", "bottom": "40", "shoes": "42"}'::jsonb,
    habitual_budget_min NUMERIC(12, 2) DEFAULT 10000,
    habitual_budget_max NUMERIC(12, 2) DEFAULT 50000,
    frequent_occasions TEXT[] DEFAULT ARRAY['Travail & Bureau', 'Mariage / Cérémonie']::TEXT[],
    body_fit_preference VARCHAR(64) DEFAULT 'regular',
    consent_given BOOLEAN DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Sessions du Styliste (Historique conversationnel & persistance)
CREATE TABLE IF NOT EXISTS public.stylist_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- NULL pour les visiteurs non connectés (guest session token)
    guest_session_token VARCHAR(128),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    last_interaction_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    session_context JSONB DEFAULT '{}'::jsonb,
    is_archived BOOLEAN DEFAULT false
);

-- 4. Requêtes du Styliste (Trace des besoins exprimés en langage naturel ou guidé)
CREATE TABLE IF NOT EXISTS public.stylist_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.stylist_sessions(id) ON DELETE CASCADE,
    user_message TEXT,
    gender VARCHAR(32), -- 'homme', 'femme', 'mixte'
    occasion VARCHAR(64),
    budget_max NUMERIC(12, 2),
    specific_item_id UUID, -- Si invocation contextuelle depuis une fiche produit (anchoring)
    prompt_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Looks générés par le moteur (ESSENTIEL, ÉQUILIBRÉ, SIGNATURE)
CREATE TABLE IF NOT EXISTS public.generated_looks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.stylist_requests(id) ON DELETE CASCADE,
    tier VARCHAR(32) NOT NULL CHECK (tier IN ('ESSENTIEL', 'ÉQUILIBRÉ', 'SIGNATURE')),
    title VARCHAR(255) NOT NULL,
    stylist_rationale TEXT NOT NULL,
    total_price NUMERIC(12, 2) NOT NULL,
    budget_delta NUMERIC(12, 2) NOT NULL, -- Économie réalisée par rapport au budget max
    cache_signature VARCHAR(128), -- Pour optimisation des coûts et réutilisation intelligente
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Articles composant chaque look (Liaison stricte avec le catalogue réel Supabase)
CREATE TABLE IF NOT EXISTS public.look_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    look_id UUID NOT NULL REFERENCES public.generated_looks(id) ON DELETE CASCADE,
    product_id UUID NOT NULL, -- Référence produit réel validé (status = 'approved', active = true)
    selected_size VARCHAR(32) NOT NULL,
    selected_color VARCHAR(64) NOT NULL,
    unit_price NUMERIC(12, 2) NOT NULL, -- Calculé strictement côté serveur depuis products
    seller_id UUID NOT NULL,
    item_role VARCHAR(64) DEFAULT 'main', -- 'top', 'bottom', 'shoes', 'accessory'
    is_locked BOOLEAN DEFAULT false, -- Quand le client demande de remplacer un autre article en gardant celui-ci
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Looks enregistrés en favoris par le client
CREATE TABLE IF NOT EXISTS public.saved_looks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    look_id UUID NOT NULL REFERENCES public.generated_looks(id) ON DELETE CASCADE,
    custom_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, look_id)
);

-- 8. Retours et feedback client (Amélioration continue)
CREATE TABLE IF NOT EXISTS public.stylist_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.stylist_sessions(id) ON DELETE CASCADE,
    look_id UUID REFERENCES public.generated_looks(id) ON DELETE SET NULL,
    rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
    feedback_tag VARCHAR(64), -- 'budget_respecté', 'style_impeccable', 'tailles_inadaptées'
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- SÉCURITÉ ROW LEVEL SECURITY (RLS)
ALTER TABLE public.customer_style_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.look_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stylist_feedback ENABLE ROW LEVEL SECURITY;

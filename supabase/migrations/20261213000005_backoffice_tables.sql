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

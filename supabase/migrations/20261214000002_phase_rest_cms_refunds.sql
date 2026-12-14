-- ==============================================================================
-- SAPÉA MARKETPLACE — MIGRATION 06 : RESTE BACK-OFFICE (CMS, MARKETING, REMBOURSEMENTS)
-- Tables marketing/CMS du back-office, table refunds, colonne de désactivation
-- des acheteurs sur profiles, et alignement par AJOUTS des enums métier.
-- Aucun renommage : les anciennes valeurs restent valides (compatibilité code).
-- Les nouvelles valeurs d'enum ne sont pas utilisées dans cette migration
-- (règle PostgreSQL : utilisables uniquement après commit).
-- ==============================================================================

-- 1. ALIGNEMENT DES ENUMS (ajouts uniquement, IF NOT EXISTS)
ALTER TYPE public.product_status ADD VALUE IF NOT EXISTS 'pending_review';
ALTER TYPE public.product_status ADD VALUE IF NOT EXISTS 'published';
ALTER TYPE public.product_status ADD VALUE IF NOT EXISTS 'suspended';
ALTER TYPE public.product_status ADD VALUE IF NOT EXISTS 'out_of_stock';

ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'shipped';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'delivered';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'disputed';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'refunded';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'partially_refunded';
ALTER TYPE public.order_status ADD VALUE IF NOT EXISTS 'payment_pending_verification';

ALTER TYPE public.seller_status ADD VALUE IF NOT EXISTS 'pending';
ALTER TYPE public.seller_status ADD VALUE IF NOT EXISTS 'under_review';
ALTER TYPE public.seller_status ADD VALUE IF NOT EXISTS 'approved';
ALTER TYPE public.seller_status ADD VALUE IF NOT EXISTS 'inactive';

ALTER TYPE public.sub_order_status ADD VALUE IF NOT EXISTS 'refunded';
ALTER TYPE public.sub_order_status ADD VALUE IF NOT EXISTS 'partially_refunded';

ALTER TYPE public.wallet_tx_type ADD VALUE IF NOT EXISTS 'refund_reversal';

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

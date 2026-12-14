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

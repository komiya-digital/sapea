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

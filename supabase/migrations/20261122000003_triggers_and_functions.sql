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

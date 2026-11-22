-- ==============================================================================
-- SAPÉA MARKETPLACE — SEED DATA INITIAL
-- Données de démarrage : Catégories officielles & Configuration Styliste ATELYA
-- ==============================================================================

-- 1. CATÉGORIES OFFICIELLES DE MODE SAPÉA
INSERT INTO public.categories (id, name, slug, icon, description, sort_order, is_active) VALUES
('00000000-0000-0000-0000-000000000001', 'Mode Femme', 'femmes', 'Sparkles', 'Robes, ensembles wax, hauts et tenues pour femmes', 1, true),
('00000000-0000-0000-0000-000000000002', 'Mode Homme', 'hommes', 'Shirt', 'Chemises en lin, costumes, pantalons et tenues traditionnelles', 2, true),
('00000000-0000-0000-0000-000000000003', 'Créateurs Locaux', 'createurs', 'Palette', 'Pièces exclusives façonnées par les designers ivoiriens', 3, true),
('00000000-0000-0000-0000-000000000004', 'Enfants & Bébés', 'enfants', 'Smile', 'Habits de fête et vêtements confortables du quotidien', 4, true),
('00000000-0000-0000-0000-000000000005', 'Chaussures & Maroquinerie', 'chaussures', 'Footprints', 'Mocassins, sandales en cuir et sacs artisanaux', 5, true),
('00000000-0000-0000-0000-000000000006', 'Accessoires & Bijoux', 'accessoires', 'Watch', 'Ceintures, colliers artisanaux et parures', 6, true)
ON CONFLICT (slug) DO UPDATE 
SET name = EXCLUDED.name, icon = EXCLUDED.icon, description = EXCLUDED.description;

-- 2. CONFIGURATION CENTRALE DU MOTEUR STYLISTE IA ATELYA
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

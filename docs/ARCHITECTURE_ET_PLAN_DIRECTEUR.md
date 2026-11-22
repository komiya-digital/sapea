# PROJET SAPÉA — DOSSIER D'ARCHITECTURE & PLAN DIRECTEUR TECHNIQUE

**Slogan officiel** : *« Ton style, ton budget, ton identité. »*  
**Date** : Novembre 2026  
**Version** : 1.0.0  
**Statut** : Document de référence pour validation préalable (Phase 0)

Consultez le document complet généré sous forme d'artefact ou reportez-vous aux sections ci-après :

1. **Analyse complète des besoins** (Contexte Abidjan / XOF, modèle 12% commission, wallets prépayés, sous-commandes multi-vendeurs).
2. **Architecture détaillée** (React 18 + Vite + TS + Tailwind + Supabase + Gemini API).
3. **Structure des dossiers** (`src/`, `supabase/`, `docs/`, `public/`).
4. **Schéma initial de données** (PostgreSQL avec fonctions transactionnelles et RLS).
5. **Liste des dépendances** (Modules stables compatibles hébergement mutualisé sans Node.js).
6. **Plan de sécurité** (Isolation RLS, intégrité monétaire, zéro secret côté client).
7. **Plan de tests** (Vitest, validation des schémas Zod, tests de composants).
8. **Instructions de déploiement Hostinger** (Build `dist/`, `.htaccess` SPA Apache).

# Guide de déploiement Hostinger — SAPÉA Marketplace

> Hébergement mutualisé · Statique React/Vite · SPA `.htaccess`

---

## Prérequis

| Outil | Version requise |
|-------|-----------------|
| Node.js (local) | ≥ 18.x |
| npm | ≥ 9.x |
| Supabase CLI | ≥ 1.x (pour les migrations) |
| Accès FTP / cPanel Hostinger | Fourni par Hostinger |

---

## 1. Configuration des variables d'environnement

```bash
cp .env.example .env
```

Renseignez `.env` (jamais commité) :

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_APP_ENV=production
```

> **Important :** Ne jamais exposer `service_role` ou la clé Gemini dans ce fichier.

---

## 2. Construction de l'application

```bash
npm install
npm run build
```

Le dossier `dist/` contient l'application statique prête à déployer :

```
dist/
├── index.html
├── .htaccess          # copié depuis public/
└── assets/
    ├── index-*.js
    ├── index-*.css
    └── ...
```

---

## 3. Vérification du `.htaccess`

Le fichier `public/.htaccess` est copié dans `dist/` lors du build. Il doit contenir :

```apache
Options -MultiViews
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^ index.html [QSA,L]
```

Cela garantit que React Router gère les URLs (`/catalogue`, `/checkout`, etc.) sans erreur 404.

---

## 4. Déploiement sur Hostinger

### Via le Gestionnaire de fichiers cPanel

1. Connectez-vous à votre espace Hostinger → **Hébergement** → **Gestionnaire de fichiers**.
2. Naviguez dans `public_html/`.
3. Supprimez ou archivez les fichiers existants si nécessaire.
4. Uploadez **tout le contenu** du dossier `dist/` (pas le dossier lui-même).
5. Vérifiez que `index.html` et `.htaccess` sont à la racine de `public_html/`.

### Via FTP (FileZilla / WinSCP)

```
Hôte : ftp.votre-domaine.ci  (ou sftp si disponible)
Port : 21 (FTP) / 22 (SFTP)
Utilisateur : votre_utilisateur_ftp
Mot de passe : votre_mot_de_passe_ftp
Dossier distant : /public_html/
```

Transférez tout le contenu de `dist/` vers `/public_html/`.

---

## 5. Activation du module mod_rewrite sur Hostinger

Dans le cPanel Hostinger :

1. Allez dans **Hébergement** → **Avancé** → **Configuration Apache**.
2. Vérifiez que `mod_rewrite` est activé (il l'est par défaut sur la plupart des plans Hostinger).
3. Si vous avez un fichier `.htaccess` existant, assurez-vous qu'il n'entre pas en conflit.

---

## 6. Configuration du domaine SSL

1. Dans cPanel → **SSL/TLS** → activez **SSL Let's Encrypt** pour votre domaine.
2. Configurez la redirection HTTP → HTTPS dans `.htaccess` :

```apache
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

---

## 7. Supabase Edge Functions (backend sécurisé)

Les Edge Functions (Deno/TypeScript) sont hébergées sur Supabase, pas sur Hostinger.

```bash
# Déployer les Edge Functions
supabase functions deploy sapea-ai-stylist --project-ref votre-ref-supabase
supabase functions deploy sapea-wallet-topup --project-ref votre-ref-supabase
```

Consultez le dossier `supabase/functions/` pour les sources.

---

## 8. Migrations SQL Supabase

```bash
# Appliquer les migrations dans l'ordre
supabase db push --project-ref votre-ref-supabase

# Ou manuellement dans Supabase Studio > SQL Editor
# 1. supabase/migrations/20261122000001_initial_schema.sql
# 2. supabase/migrations/20261122000002_rls_policies.sql
# 3. supabase/migrations/20261122000003_triggers_and_functions.sql
# 4. supabase/seed.sql
```

---

## 9. Vérification post-déploiement

| Check | Méthode |
|-------|---------|
| Page d'accueil s'affiche | Ouvrir `https://votre-domaine.ci` |
| Navigation sans rechargement | Aller sur `/catalogue` puis rafraîchir (F5) → doit afficher le catalogue, pas 404 |
| Auth Supabase | Tester inscription + connexion |
| Catalogue produits | Vérifier que des produits approuvés s'affichent |
| Checkout | Passer une commande test |
| Wallet vendeur | Soumettre une demande de recharge |

---

## 10. Checklist de sécurité avant mise en ligne

- [ ] Aucune clé `service_role` ou clé Gemini dans `dist/`
- [ ] RLS activé sur toutes les tables (`supabase/migrations/20261122000002_rls_policies.sql`)
- [ ] `.env` absent du dépôt Git (vérifié dans `.gitignore`)
- [ ] HTTPS forcé sur le domaine
- [ ] Supabase Auth → Email confirmation activé en production
- [ ] Rate limiting sur les Edge Functions IA configuré
- [ ] Seuil d'alerte portefeuille configuré dans les paramètres admin

# Inventaire du Projet Stitch : SAPÉA Marketplace

Ce dossier regroupe l'ensemble des maquettes, du code HTML source, des composants graphiques et des spécifications d'architecture issus du projet Stitch **SAPÉA Marketplace** (ID: `projects/9840464791706996412`).

---

## 1. Identité Visuelle & Design System

- **[DESIGN.md](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/DESIGN.md)** : Spécification complète des tokens de design, typographies, élévations et composants.
- **[logo.svg](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/logo.svg)** : Logo officiel SAPÉA Marketplace (Cintre stylisé + Étoile IA).
- **[favicon.svg](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/favicon.svg)** : Favicon / Icône d'application.

### Palette principale
- **Vert SAPÉA (`#0B5D3B`)** : Identité institutionnelle, barre de navigation, boutons d'action d'achat prioritaire (« Ajouter au panier »).
- **Orange Énergie (`#F7931E`)** : Badges promos, réductions en pourcentage, promotions flash, boutons d'appel secondaire.
- **Vert Frais (`#16A085`)** : Styliste IA ATELYA, avis vérifiés, livraisons garanties.
- **Charbon (`#1F1F1F`)** : Textes, prix et libellés.
- **Crème Douce (`#F8F6F1` / `#FCF9F8`)** : Toile de fond générale, repos visuel sur mobile sous forte luminosité.
- **Blanc Pur (`#FFFFFF`)** : Cartes produits, tiroirs et modales.

### Typographie
- **Montserrat** : Titres, display, badges, prix en FCFA (XOF).
- **Open Sans** : Descriptions d'articles, guides de tailles, avis clients, informations de livraison.

---

## 2. Écrans & Maquettes HTML Disponibles

| Fichier | Titre de l'écran | Format | Description |
|---|---|---|---|
| **[01_home.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/01_home.html)** | **Accueil — La mode à ton budget** | Desktop (2560x9114) | Page d'accueil complète : Hero section, recherche contextuelle, univers hommes/femmes/créateurs, boutiques en vedette, carrousels, intégration Styliste IA |
| **[02_boutiques_catalogue.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/02_boutiques_catalogue.html)** | **Boutiques Locales & Catalogue Mode** | Desktop (2560x5176) | Explorer les boutiques d'Abidjan (Adjamé, Treichville, Cocody), filtres par quartier et catalogue produits |
| **[03_product_detail_desktop.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/03_product_detail_desktop.html)** | **Fiche Produit — Chemise Lin & Styliste IA** | Desktop (2560x7322) | Vue produit riche : galerie photos, sélecteur de tailles/couleurs, avis clients, badge et conseils immédiats du Styliste IA |
| **[04_product_detail_mobile.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/04_product_detail_mobile.html)** | **Fiche Produit Mobile & Styliste IA** | Mobile (780x4748) | Expérience produit optimisée pour smartphone, barre d'action fixe inférieure, validation Wave |
| **[05_vendor_dashboard.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/05_vendor_dashboard.html)** | **Espace Vendeur — Tableau de bord** | Desktop (2560x5020) | Dashboard commerçant : commandes Wave/OM/Moov, gestion du stock, performances de vente, notifications |
| **[06_ai_stylist_expert.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/06_ai_stylist_expert.html)** | **Styliste IA Expert — ATELYA** | Desktop (2560x3478) | Présentation du moteur d'IA styliste, prompts guidés, personnalisation selon morphologie et budget |
| **[07_ai_stylist_personal.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/07_ai_stylist_personal.html)** | **Ton Styliste IA Personnel** | Desktop (2560x3644) | Interface de conversation et de configuration de style personnel |
| **[08_ai_stylist_recommendations.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/08_ai_stylist_recommendations.html)** | **Recommandations du Styliste IA ATELYA** | Desktop (2560x6716) | Affichage des 3 paliers de looks : **ESSENTIEL**, **ÉQUILIBRÉ**, **SIGNATURE** avec delta d'économie de budget |
| **[09_ai_stylist_drawer_replace.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/09_ai_stylist_drawer_replace.html)** | **Tiroir de Remplacement de Pièce** | Desktop (2560x6716) | Tiroir latéral (drawer) permettant de changer une pièce spécifique d'un look sans toucher aux autres |
| **[10_ai_stylist_drawer_dragdrop.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/10_ai_stylist_drawer_dragdrop.html)** | **Tiroir Remplacement Drag & Drop Visuel** | Desktop (2560x6716) | Interaction avancée de substitution de vêtements par glisser-déposer visuel |
| **[11_ai_stylist_multiple_outfits.html](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/11_ai_stylist_multiple_outfits.html)** | **Recommandations Multiples Personnalisées** | Desktop (2560x6026) | Vue comparative de tenues complètes pour différentes occasions (travail, sortie, cérémonie) |

---

## 3. Architecture Technique Backend & IA

- **[atelya-stylist-schema.sql](file:///C:/Users/HP/Documents/Sapéa/stitch-mockups/atelya-stylist-schema.sql)** : Schéma de base de données Supabase / PostgreSQL pour le moteur Styliste IA ATELYA, incluant le stockage des préférences vestimentaires, sessions, requêtes, looks à 3 paliers, articles verrouillables (`is_locked`) et politiques de sécurité RLS.

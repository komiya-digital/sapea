# Guide Administrateur SAPÉA

> Référence opérationnelle pour l'administration de la marketplace.

---

## 1. Accès à l'espace administrateur

URL : `https://votre-domaine.ci/admin`

Votre compte doit avoir le rôle `admin` dans la table `profiles`. Ce rôle est attribué manuellement dans Supabase Studio.

---

## 2. Gestion des vendeurs

### Validation d'un nouveau vendeur

1. Menu **Admin → Vendeurs**.
2. Filtrez par statut `En attente`.
3. Cliquez sur **Voir le dossier** pour consulter : pièce d'identité, description boutique, coordonnées.
4. Cliquez **Approuver** ou **Rejeter**.
5. Le vendeur reçoit une notification in-app et peut commencer à créer ses produits.

> Les vendeurs rejetés peuvent resoumettre leur dossier après correction.

### Suspension d'un vendeur actif

- La suspension **n'annule pas** les commandes en cours.
- Elle empêche uniquement l'acceptation de nouvelles commandes.
- Réactivation automatique après recharge confirmée (si aucune restriction administrative n'est active).

---

## 3. Modération des produits

1. Menu **Admin → Produits**.
2. Filtrez par statut `En attente d'approbation`.
3. Vérifiez : photos, description, prix, cohérence avec la boutique.
4. **Approuver** : le produit devient visible dans le catalogue.
5. **Rejeter** : le vendeur est notifié avec la raison.

> Aucun produit ne peut être publié sans validation manuelle.

---

## 4. Gestion des wallets vendeurs

### Validation d'une recharge

1. Menu **Admin → Wallets**.
2. Filtrez par statut `En attente de validation`.
3. Vérifiez la référence de paiement auprès de Wave CI / Orange Money.
4. **Valider** → le solde disponible du vendeur est crédité via la fonction SQL `credit_wallet_topup`.
5. **Refuser** → le vendeur est notifié, aucun solde n'est crédité.

> **Règle absolue :** Ne jamais valider une recharge sans vérification externe du virement.

### Mécanisme de commission

| Étape | Déclencheur | Effet |
|-------|-------------|-------|
| Confirmation commande par vendeur | Statut → `confirmed` | `reserve_commission` : solde disponible → réservé |
| Livraison confirmée | Statut → `delivered` | `capture_commission` : solde réservé → capturé (journal immuable) |
| Annulation commande | Statut → `cancelled` | `release_commission` : solde réservé → disponible |
| Litige ouvert | Statut → `disputed` | Solde réservé bloqué jusqu'à résolution |

---

## 5. Gestion des commandes et litiges

1. Menu **Admin → Commandes** : vue globale de toutes les sous-commandes.
2. En cas de litige : marquez la sous-commande comme `disputed`.
3. Après résolution : capture ou libération de la commission selon le verdict.
4. Toute opération financière est tracée dans `wallet_transactions` avec une référence immuable.

---

## 6. Paramètres généraux

| Paramètre | Valeur par défaut | Description |
|-----------|------------------|-------------|
| Taux de commission | 12% | Modifiable dans `app_settings` via Supabase Studio |
| Seuil d'alerte portefeuille | 5 000 FCFA | En dessous, le vendeur reçoit une alerte |
| Délai de contestation livraison | 72h | Après livraison, la commission est capturée automatiquement |

---

## 7. Journal d'audit

Toutes les opérations sensibles sont enregistrées :
- Validations / rejets de vendeurs
- Approbations / rejets de produits
- Validations de recharges
- Captures / libérations de commissions

Accessible dans Supabase Studio → Table `audit_logs`.

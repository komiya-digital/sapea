# Procédures Financières — SAPÉA Marketplace

> Document interne — Usage réservé à l'équipe SAPÉA

---

## 1. Architecture financière

SAPÉA utilise un modèle de portefeuille prépayé vendeur :

```
Client ──────────── Paiement direct ──────────► Vendeur
                                                    │
                                                    │ Commission 12%
                                                    ▼
                                           Portefeuille prépayé
                                                    │
                                                    ▼
                                            SAPÉA (plateforme)
```

**Flux de trésorerie :**
1. Le vendeur recharge son portefeuille en avance.
2. Chaque commande confirmée réserve la commission (12% × montant articles).
3. Après livraison + délai de 72h, la commission est capturée (définitive).
4. En cas d'annulation, la réservation est libérée.

---

## 2. Calcul de la commission

```
Commission = Montant articles éligibles × 12%
           ≠ Montant total (frais livraison exclus)
```

**Exemple :**

| Articles | Livraison | Total client | Commission SAPÉA |
|----------|-----------|--------------|-----------------|
| 25 000 FCFA | 1 500 FCFA | 26 500 FCFA | **3 000 FCFA** |
| 100 000 FCFA | 1 500 FCFA | 101 500 FCFA | **12 000 FCFA** |

---

## 3. États du portefeuille

| État | Description |
|------|-------------|
| **Disponible** | Solde libre pour de nouvelles commandes |
| **Réservé** | Bloqué sur commandes en cours (libéré si annulation) |
| **Capturé** | Déduit définitivement après livraison |

**Contraintes de base de données :**
- `balance_available_xof ≥ 0` (vérification par contrainte SQL)
- Toute opération utilise `SELECT … FOR UPDATE` pour éviter les doubles dépenses
- Idempotence garantie par des clés `idempotency_key` uniques sur chaque transaction

---

## 4. Recharges vendeurs — procédure de validation

### Étapes pour l'administrateur

1. **Réception** : le vendeur soumet via `/vendeur/portefeuille → Recharger`.
2. **Vérification** : contrôler le virement sur le tableau de bord de l'opérateur (Wave Business, Orange Business).
3. **Match** : comparer le montant, la date et la référence de transaction.
4. **Validation** : cliquer "Valider" dans `/admin/wallets`.
5. **Effet** : la fonction SQL `credit_wallet_topup` est appelée en transaction atomique.

### Rejets possibles

- Référence introuvable chez l'opérateur.
- Montant ne correspondant pas à la demande.
- Virement émis depuis un compte non enregistré au nom du vendeur.

> **Règle absolue** : Aucun solde ne peut être crédité sans vérification externe du virement.

---

## 5. Gestion des litiges financiers

| Situation | Procédure |
|-----------|-----------|
| Client non livré | Ouvrir un litige → commission reste bloquée |
| Article non conforme | Litige → décision arbitrale → capture ou libération |
| Remboursement total | Libération commission + écriture corrective dans `wallet_transactions` |
| Remboursement partiel | Recalcul prorata + écriture corrective |

---

## 6. Journal financier immuable

Chaque opération crée une ligne dans `wallet_transactions` avec :
- `type` : `topup`, `commission_reserve`, `commission_capture`, `commission_release`, `adjustment`
- `reference` : identifiant externe (N° virement, ID sous-commande)
- `idempotency_key` : garantit l'unicité de l'opération
- `created_at` : timestamp Africa/Abidjan

> Les entrées du journal ne peuvent jamais être modifiées ou supprimées. Les corrections se font par des écritures compensatoires.

---

## 7. Seuils et alertes

| Paramètre | Valeur par défaut | Configuration |
|-----------|------------------|---------------|
| Seuil alerte vendeur | 5 000 FCFA | `app_settings.wallet_alert_threshold_xof` |
| Délai capture post-livraison | 72 heures | `app_settings.commission_capture_delay_hours` |
| Taux commission | 12% | `app_settings.commission_rate_pct` |

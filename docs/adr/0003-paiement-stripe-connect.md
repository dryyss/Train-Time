# ADR 0003 : paiement avec Stripe Connect, en mode test

## Statut

Proposé, à valider par Andrys. **Un point est à trancher avant d'écrire le code de paiement réel : le flux de fonds (voir « Avis de l'architecte »).** Rédigé le 18 décembre 2026.

## Contexte

L'élève paie à la réservation. Le coach est payé après la séance, une fois celle-ci validée (par l'élève, ou automatiquement après le délai des réglages). La plateforme garde sa commission, dont le taux dépend de l'origine du client. Un remboursement suit la politique d'annulation ou la décision d'un litige.

Le risque 3 de `docs/juridique/risques.md` pose la question centrale : quel montage garantit que Train Time ne détient jamais lui-même l'argent des élèves. Ni l'avocat ni Stripe n'ont encore répondu.

Ce que dit la documentation de Stripe aujourd'hui :

| Flux | Où le paiement est créé | Où l'argent attend | Remboursements et contestations | Usage conseillé par Stripe |
| --- | --- | --- | --- | --- |
| Paiement direct | Sur le compte du coach | Solde du coach | Débités du solde du coach | Plateformes logicielles, dont le client final ignore souvent l'existence |
| Paiement indirect (« destination charge ») | Sur la plateforme, avec transfert **immédiat** vers le coach | Solde du coach | Débités du solde de la plateforme, qui peut annuler le transfert pour se rembourser | Places de marché (exemples cités : Airbnb, Lyft) |
| Paiements et transferts distincts | Sur la plateforme, transfert créé plus tard par notre code | **Solde de la plateforme** | Débités du solde de la plateforme | Paiement partagé entre plusieurs vendeurs, ou vendeur inconnu au moment du paiement. « Utilisez-les uniquement si votre cas d'usage l'exige » |

Autres faits vérifiés :

- Les trois flux sont disponibles pour une plateforme française avec des comptes connectés français (même région).
- Dans les deux flux où le paiement est créé sur la plateforme, **c'est la plateforme qui supporte les frais Stripe, les remboursements, les contestations et leurs frais**, avec ou sans `on_behalf_of`. Stripe recommande alors que la plateforme soit responsable des soldes négatifs des comptes connectés.
- Le paramètre `on_behalf_of` fait du coach l'entreprise de référence du paiement (son nom sur le relevé bancaire de l'élève). Sans lui, c'est la plateforme. Il exige que le compte du coach puisse accepter des paiements par carte.
- Les virements manuels permettent de retenir l'argent sur le solde du compte connecté, **90 jours au plus** en France. Stripe précise que ce n'est pas un séquestre : « Stripe ne fournit pas ce type de services ». Il conseille les virements différés « lorsqu'une livraison est retardée ou si vous pensez qu'un remboursement est possible ».
- Stripe propose une « ségrégation des fonds » pour les paiements et transferts distincts : l'argent en attente est isolé du solde de la plateforme. Elle est en version bêta privée, sur demande auprès de Stripe, disponible en France, pour les cartes seulement.
- **Types de compte** : Express, Standard et Custom sont des types hérités, marqués obsolètes. Pour une nouvelle intégration, Stripe recommande l'API Accounts v2 (configurations `merchant` et `recipient`, propriété `dashboard`, responsabilités `fees_collector` et `losses_collector`). À défaut, l'API v1 avec les propriétés du contrôleur.

## Décision (proposée par le chef de projet)

1. **Stripe Connect en mode test uniquement.** Toute clé qui ne commence pas par `sk_test_` est refusée au démarrage. Tout événement de webhook marqué `livemode: true` est ignoré.
2. **Flux : paiements et transferts distincts.** L'élève paie sur la page hébergée par Stripe (Checkout). Le paiement est créé sur le compte de la plateforme. Après validation de la séance, notre code crée le transfert vers le coach, commission déduite, relié au paiement d'origine par `source_transaction`.
3. **Moyens de paiement : carte, Apple Pay, Google Pay.** Pas de prélèvement ni d'autre moyen à confirmation différée au MVP.
4. **Compte connecté du coach** : ouverture et vérification d'identité sur les pages hébergées par Stripe. Création par l'API Accounts v2, tableau de bord Express, plateforme responsable des frais et des soldes négatifs. Jamais `type: 'express'`.
5. **Interface `PrestatairePaiement`** dans `src/lib/paiement`, avec une implémentation Stripe et une simulation locale (ADR 0004). Elle expose des opérations métier : ouvrir le compte du coach, créer le paiement d'une réservation, libérer le versement, rembourser. Elle ne montre ni transfert ni virement : le flux peut changer sans toucher au reste du code.
6. **Journal** : chaque mouvement est écrit dans `paiements`. Chaque événement Stripe n'est traité qu'une fois (identifiant de l'événement enregistré).

## Avis de l'architecte : flux à trancher

Le flux proposé fait attendre l'argent de l'élève **sur le solde Stripe de la plateforme**, mêlé à ses commissions, jusqu'à la fin de la séance. C'est exactement la situation que le risque 3 demande d'éviter ou de faire valider. Stripe réserve par ailleurs ce flux aux cas qui l'exigent, et le nôtre (un élève, un coach connu au moment du paiement) n'en fait pas partie.

**Je recommande plutôt : paiement indirect avec virements manuels.**

- Checkout avec `payment_intent_data[transfer_data][destination]` (le compte du coach) et `application_fee_amount` (la commission).
- L'argent part aussitôt sur le solde Stripe du coach. Le compte du coach est en virements manuels : rien n'arrive sur son compte bancaire tant que la séance n'est pas validée. Notre code déclenche alors le virement.
- Remboursement : `reverse_transfer` reprend l'argent sur le solde du coach, `refund_application_fee` rend la commission.
- Variante avec `on_behalf_of` : le coach devient l'entreprise de référence du paiement. Cohérent si l'avocat confirme que le vendeur de la séance est le coach (risque 7).

Ce que cela change : l'argent en attente est sur le compte Stripe du coach, pas sur celui de la plateforme. C'est le flux que Stripe décrit pour les places de marché, et l'intégration est plus simple. Limites : une réservation ne peut pas être prise plus de 90 jours avant le versement, et la plateforme reste débitée des remboursements et des contestations.

**Ce que je ne peux pas affirmer** : qu'un de ces montages suffit au regard du Code monétaire et financier. La page de Stripe sur les places de marché en France ne dit ni si la plateforme détient les fonds, ni si elle a besoin d'un statut. La réponse appartient à l'avocat et à Stripe, par écrit.

Si le flux proposé est maintenu, deux garde-fous sont indispensables : virements de la plateforme vers sa banque en mode manuel (sinon l'argent des séances à venir part sur le compte bancaire de la société), et demande d'accès à la ségrégation des fonds.

## Alternative écartée

**Paiement direct sur le compte du coach.** Le coach supporterait lui-même remboursements et contestations, ce qui éloigne le plus la plateforme de l'argent. Écarté : l'élève achète sur Train Time, pas chez un marchand qu'il connaît, et Stripe destine ce flux aux plateformes logicielles. À rouvrir si l'avocat l'exige.

**Formulaire de paiement intégré au site.** Écarté au profit de la page hébergée : moins de code, authentification forte et portefeuilles gérés par Stripe, aucune donnée de carte sur notre site.

## Conséquences

Bonnes :

- Aucun paiement réel possible tant que le garde-fou sur la clé est en place.
- L'interface `PrestatairePaiement` rend le choix du flux réversible et permet de tout tester sans compte Stripe.
- La vérification d'identité du coach est faite par Stripe, pas par nous.

Mauvaises :

- Quel que soit le flux retenu, **la plateforme porte les contestations bancaires et leurs frais**, et le risque d'un solde négatif chez un coach déjà payé.
- Avec le flux proposé, l'argent des élèves séjourne sur le solde de la plateforme : risque juridique ouvert.
- L'API Accounts v2 est récente : certains exemples de la documentation utilisent encore un en-tête de version « preview », et la ligne de commande Stripe ne sait pas rejouer en local les événements v2. Repli prévu : API v1 avec propriétés du contrôleur.
- Deux points d'entrée de webhook à déclarer (portée « Votre compte » et portée « Comptes connectés »).

## Événements de webhook à écouter

Portée « Votre compte » (paiements créés sur la plateforme) :

- `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` : confirmer ou non la réservation.
- `checkout.session.expired` : libérer le créneau (nom à vérifier).
- `payment_intent.succeeded`, `payment_intent.payment_failed`.
- `charge.refunded`, `refund.failed`.
- `charge.dispute.created`, `charge.dispute.updated`, `charge.dispute.closed` : ouvrir et suivre un litige, geler le versement.
- `charge.updated` : repérer un transfert qui n'a pas pu être créé (paiement indirect).
- `balance.available`.
- Comptes v2 : `v2.core.account.updated`, `v2.core.account.closed`, `v2.core.account[configuration.recipient].capability_status_updated` (et `merchant` si `on_behalf_of`).

Portée « Comptes connectés » :

- `account.updated` : suivre l'état de vérification du coach.
- `account.application.deauthorized`, `account.external_account.updated`.
- `payout.failed` : virement vers la banque du coach refusé.

À vérifier avant usage : `transfer.created`, `transfer.reversed`, `payout.paid`, `charge.dispute.funds_withdrawn`, `charge.dispute.funds_reinstated`.

## Ce qu'il faudra revoir et quand

- **Avant d'écrire l'implémentation Stripe** : trancher le flux. Tant que ce n'est pas fait, seule la simulation locale est construite.
- **Avant toute clé réelle** : avis de l'avocat sur le risque 3, confirmation écrite de Stripe, choix des mots (« séquestre », « garantie » et « paiement protégé » restent interdits).
- **Au premier essai en mode test** : vérifier que la création de comptes v2 fonctionne sans en-tête « preview », que les virements manuels se règlent sur un compte à tableau de bord Express, et si une clé de bac à sable commence bien par `sk_test_`.
- **Avant le lancement** : qui supporte les frais Stripe d'un paiement remboursé (à vérifier), et la règle de reprise sur le coach après une contestation perdue.
- **Avec les abonnements (V2) et l'eSport** : paiements récurrents et petits montants, à traiter dans un nouvel ADR.

## Sources (consultées le 18 décembre 2026)

- Types de paiement, remboursements, contestations : <https://docs.stripe.com/connect/charges>
- Paiements et transferts distincts : <https://docs.stripe.com/connect/separate-charges-and-transfers>
- Paiements indirects : <https://docs.stripe.com/connect/destination-charges>
- Virements manuels et durée de retenue : <https://docs.stripe.com/connect/manual-payouts>
- Ségrégation des fonds : <https://docs.stripe.com/connect/funds-segregation>
- Configurations recommandées : <https://docs.stripe.com/connect/integration-recommendations>
- Types de compte hérités : <https://docs.stripe.com/connect/accounts>
- Accounts v2 : <https://docs.stripe.com/connect/accounts-v2> et <https://docs.stripe.com/connect/accounts-v2/connected-account-configuration>
- Contestations : <https://docs.stripe.com/connect/disputes>
- Webhooks Connect : <https://docs.stripe.com/connect/webhooks>
- Places de marché en France (page commerciale, mise à jour le 30 juin 2026) : <https://stripe.com/fr/resources/more/payment-solutions-marketplace-france>

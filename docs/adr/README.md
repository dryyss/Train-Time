# Décisions d'architecture (ADR)

Un fichier par choix structurant. Chaque ADR suit le même plan : statut, contexte, décision, alternative écartée, conséquences, ce qu'il faudra revoir et quand.

Tous sont au statut **« Proposé, à valider par Andrys »**. La description d'ensemble est dans `ARCHITECTURE.md`. Les décisions prises sans le propriétaire sont dans `DECISIONS.md`.

| N° | Sujet | En une phrase | Point à trancher |
| --- | --- | --- | --- |
| [0001](0001-authentification-auth0.md) | Authentification | Auth0 pour les élèves et les coachs, Payload pour l'administration, profil `utilisateurs` relié par l'identifiant Auth0 | La double authentification des coachs demande une offre Auth0 payante |
| [0002](0002-base-de-donnees-et-distance.md) | Base de données et distance | PostgreSQL chez Neon par `@payloadcms/db-postgres`, UUID, migrations Payload, distance par formule de haversine sans PostGIS | Créer les migrations et prévoir une connexion directe pour les appliquer |
| [0003](0003-paiement-stripe-connect.md) | Paiement | Stripe Connect en mode test, page de paiement hébergée, interface `PrestatairePaiement` | **Le flux de fonds** : l'architecte recommande le paiement indirect avec virements manuels plutôt que les paiements et transferts distincts |
| [0004](0004-remplacants-locaux.md) | Remplaçants locaux | Chaque service externe derrière une interface, avec un remplaçant local jamais actif en production | Le stockage privé des justificatifs en production |
| [0005](0005-preparer-esport-sans-le-construire.md) | Préparer la suite | Champ `univers`, rôles multiples, taux dans les réglages, origine de la réservation | Aucun |

## Comment lire les vérifications

Les affirmations sur un service externe ont été relues dans sa documentation officielle le 18 décembre 2026. L'adresse figure à la fin de chaque ADR. Ce qui n'a pas pu être vérifié porte la mention « à vérifier ». Les prix cités sont ceux lus ce jour-là : à relire avant toute décision.

## Ajouter un ADR

Numéro suivant sur quatre chiffres, nom court en minuscules, même plan. Un ADR validé n'est pas réécrit : s'il est remplacé, on l'indique dans son statut et on renvoie au nouveau.

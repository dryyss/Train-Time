# ADR 0004 : chaque service externe derrière une interface, avec un remplaçant local

## Statut

Proposé, à valider par Andrys. Le stockage des fichiers en production reste ouvert (voir la dernière rubrique). Rédigé le 18 décembre 2026.

## Contexte

Le projet dépend de quatre services externes : la base Neon, Auth0, Stripe et un stockage de fichiers. Aucune clé n'était disponible pendant la construction, et aucun compte ne doit être créé sans le propriétaire. Il faut pourtant pouvoir lancer, tester et faire relire l'application, y compris dans l'intégration continue.

Le danger d'un remplaçant local est connu : qu'il se retrouve actif en production. Une connexion sans mot de passe ou un paiement simulé en ligne seraient graves.

## Décision

1. **Une interface par service**, dans `src/lib`. Le reste du code ne parle jamais directement à Auth0 ni à Stripe.
2. **Un remplaçant local par service**, choisi au démarrage selon les variables d'environnement, dans `src/lib/env.ts` et nulle part ailleurs.
3. **Un remplaçant n'est jamais actif en production.** Si la clé manque quand `NODE_ENV` vaut `production`, l'application s'arrête ou refuse l'opération. Elle ne bascule pas en silence.

| Service | Interface | Remplaçant local | Garde-fou |
| --- | --- | --- | --- |
| Base Neon | `DATABASE_URL` | PostgreSQL 17 dans Docker (`pnpm db:up`, port 54329) | En production, démarrage refusé sans `DATABASE_URL`. Les tests d'intégration refusent une base qui n'est pas locale |
| Auth0 | `utilisateurCourant()` dans `src/lib/auth` | Connexion de démonstration : identités d'essai, cookie signé | Refusée en production. Identifiants de démonstration reconnaissables à leur préfixe, refusés en production (ADR 0001) |
| Stripe | `PrestatairePaiement` dans `src/lib/paiement` | Paiement simulé : mêmes étapes, aucun appel réseau | Simulation refusée en production. Clé refusée si elle ne commence pas par `sk_test_` (ADR 0003) |
| Fichiers | Adaptateur de stockage de Payload | Disque local : `media/` et `justificatifs/`, hors de Git | À brancher avant la mise en ligne (point B02 de `BLOCAGES.md`) |

4. **Chaque garde-fou a son test** : un test unitaire vérifie le refus quand `NODE_ENV` vaut `production`.
5. **Le remplaçant imite le vrai service, sans l'embellir.** Le paiement simulé passe par les mêmes états que Stripe (en attente, réussi, échoué, remboursé) et par le même traitement d'événements. Il permet de tester un échec.
6. **L'interface affiche clairement le mode d'essai** : un bandeau « démonstration » sur la connexion et le paiement simulés.

## Alternative écartée

**Exiger de vrais comptes de test dès le départ** (base Neon de développement, locataire Auth0 de test, Stripe en mode test), sans remplaçant. C'est plus fidèle à la production. Écarté : cela bloque tout travail tant que le propriétaire n'a pas créé les comptes, cela met des secrets dans l'intégration continue, et les tests dépendraient du réseau.

**Simuler au niveau du réseau** (intercepter les appels HTTP vers Stripe et Auth0). Écarté : fragile à chaque changement d'API, et cela ne donne pas une application utilisable à la main.

## Conséquences

Bonnes :

- Le projet se lance avec `pnpm db:up` puis `pnpm dev`, sans aucune clé.
- Les tests sont rapides et ne dépendent d'aucun service extérieur.
- Changer de prestataire ne touche qu'un dossier.

Mauvaises :

- **Ce qui passe avec un remplaçant n'est pas prouvé avec le vrai service.** Tant que les clés de test manquent, les implémentations Auth0 et Stripe ne sont pas vérifiées. Le rapport doit le dire.
- Deux implémentations à maintenir par service, et un risque d'écart entre les deux.
- Les parcours Playwright tournent sur le serveur de développement, puisque la démonstration n'existe pas en mode production (décision D19).
- Les déploiements Vercel de prévisualisation sont en mode production : ils demandent de vraies clés de test.

## Sujet ouvert : le stockage des fichiers en production

Sur Vercel, le disque n'est pas conservé. Il faut un stockage externe pour deux usages très différents :

- `media` : photos de profil, publiques ;
- `justificatifs` : diplôme, carte professionnelle, assurance. **Ils ne doivent jamais avoir d'adresse publique.**

Adaptateurs officiels de Payload et fichiers privés :

| Adaptateur | Fichiers privés | Remarque |
| --- | --- | --- |
| `@payloadcms/storage-s3` | Oui | Pas de droit public par défaut (`acl` à ne pas régler sur `public-read`). Option `signedDownloads` pour des liens temporaires. Sert aussi Cloudflare R2, dont les espaces sont privés par défaut |
| `@payloadcms/storage-azure` | Oui | `containerAccess` vaut `private` par défaut : les fichiers ne sortent que par la route contrôlée de Payload |
| `@payloadcms/storage-gcs` | Oui | `acl` privé par défaut |
| `@payloadcms/storage-vercel-blob` | À vérifier | Vercel Blob propose des espaces privés, mais la documentation de l'adaptateur Payload ne décrit aucune option d'accès |
| `@payloadcms/storage-uploadthing` | Non par défaut | `acl` vaut `public-read` par défaut |
| `@payloadcms/storage-r2` | Non étudié | En bêta, réservé à Cloudflare Workers |

Règles à tenir, quel que soit le choix :

- Payload applique son contrôle d'accès aux fichiers qu'il sert. Ne jamais activer `disablePayloadAccessControl` sur `justificatifs` : cette option fait pointer les adresses directement vers l'hébergeur.
- Deux espaces de stockage séparés : un public pour `media`, un privé pour `justificatifs`.
- Hébergement des justificatifs dans l'Union européenne.
- Sur Vercel, un téléversement qui passe par le serveur est limité à 4,5 Mo : limiter la taille des pièces, ou activer le téléversement direct (`clientUploads`).

**Recommandation** : `@payloadcms/storage-s3` sur un espace privé hébergé dans l'Union européenne pour `justificatifs`. C'est la seule voie dont le caractère privé est documenté sans réserve et qui ne lie pas à un hébergeur. Vercel Blob reste le plus simple pour `media`. Le fournisseur n'est pas choisi : aucun compte n'a été créé.

## Ce qu'il faudra revoir et quand

- **Avant la mise en ligne, même de la seule liste d'attente si des fichiers sont téléversés** : choisir et brancher le stockage, puis vérifier à la main qu'un justificatif est inaccessible sans session d'administrateur, par son adresse directe comme par la route de Payload.
- **Dès que les clés de test arrivent** : rejouer les parcours avec les vrais services et corriger les écarts avec les remplaçants.
- **À chaque nouveau service externe** (e-mails, SMS, cartographie) : même règle, interface, remplaçant local, garde-fou testé. Le remplaçant d'un service d'envoi écrit dans un journal et n'envoie rien.
- **Durée de conservation des justificatifs** : à fixer avec l'avocat (risque 17), puis à automatiser.

## Sources (consultées le 18 décembre 2026)

- Adaptateurs de stockage de Payload : <https://payloadcms.com/docs/upload/storage-adapters>
- Adaptateur Vercel Blob de Payload : <https://github.com/payloadcms/payload/blob/main/packages/storage-vercel-blob/README.md>
- Vercel Blob, espaces privés et publics, choix de la région : <https://vercel.com/docs/vercel-blob> (page mise à jour le 16 décembre 2026)

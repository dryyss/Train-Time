# ADR 0002 : PostgreSQL chez Neon, migrations Payload et recherche par distance sans PostGIS

## Statut

Proposé, à valider par Andrys. Rédigé le 18 décembre 2026.

## Contexte

Le schéma est porté par les collections Payload. Il faut une base PostgreSQL pour la production (Neon, imposé par le socle), une base locale sans compte ni clé, des identifiants qui ne se devinent pas dans les adresses, une façon sûre de faire évoluer le schéma, et une recherche « coachs autour de moi » dès le MVP, limitée à l'Île-de-France.

## Décision

1. **Adaptateur `@payloadcms/db-postgres`** (Drizzle et pilote `pg`) pour toutes les bases : Neon en production, PostgreSQL 17 dans Docker en local (`pnpm db:up`, port 54329), bases séparées pour les tests.
2. **Identifiants en UUID** (`idType: 'uuid'`).
3. **Évolution du schéma** :
   - en développement, Payload synchronise la base avec le code à chaque démarrage (mode « push », actif par défaut) ;
   - pour la production, on écrit des fichiers de migration (`pnpm migrate:create`), on les relit, on les versionne dans `src/migrations/`, et on les applique avec `pnpm migrate` **avant** la compilation ;
   - on ne mélange pas les deux sur une même base : une base locale synchronisée en « push » ne reçoit pas de migrations, et la base Neon n'est jamais synchronisée en « push ».
4. **Neon** : projet en région européenne (Francfort, `aws-eu-central-1`). L'application en production passe par la connexion mutualisée (nom d'hôte avec `-pooler`). **Les migrations passent par la connexion directe**, pas par la connexion mutualisée.
5. **Distance** : chaque coach porte une latitude et une longitude, prises dans le référentiel des communes (`src/data/communes-idf.json`). La recherche filtre d'abord sur un rectangle de coordonnées (index classiques), puis calcule la distance avec la formule de haversine en SQL. Pas d'extension requise.

## Alternatives écartées

**PostGIS.** L'extension est disponible chez Neon (`CREATE EXTENSION postgis`, version 3.5.7 pour PostgreSQL 17). Elle apporte des index géographiques et des recherches par zone. Écartée pour l'instant parce que :

- le besoin du MVP est un rayon autour d'un point, sur quelques centaines de coachs : un calcul direct suffit ;
- l'image Docker locale (`postgres:17-alpine`) n'a pas PostGIS : il faudrait changer d'image en local, dans les tests et dans l'intégration continue ;
- le champ « point » de Payload impose son propre format de stockage, et sa dépendance à PostGIS n'est pas dite dans la documentation (à vérifier).

**Adaptateur `@payloadcms/db-vercel-postgres`.** Présenté comme optimisé pour Vercel, il repose sur `@vercel/postgres` et repasse de lui-même sur `pg` quand l'adresse est locale. Écarté : il ferait deux voies de connexion (une en local, une en production) au lieu d'une, sans gain démontré pour nous. L'état de maintenance de `@vercel/postgres` est à vérifier.

**Identifiants numériques.** Écartés : un numéro de réservation qui s'incrémente se devine dans une adresse.

## Conséquences

Bonnes :

- Une seule voie de connexion, la même en local, en test et en production.
- Le projet tourne sans compte Neon. La base locale est jetable.
- Aucune extension à installer : le schéma fonctionne sur n'importe quel PostgreSQL.
- Les migrations sont relues et versionnées : un déploiement échoue avant la mise en ligne si une migration casse.

Mauvaises :

- Deux façons de faire évoluer le schéma à ne pas confondre. Le mode « push » peut supprimer une colonne sans prévenir : il est réservé aux bases jetables.
- **Aucun fichier de migration n'existe encore** : `src/migrations/` est à créer avant le premier branchement sur Neon, depuis un schéma stabilisé.
- La connexion directe est nécessaire pour les migrations : il faut donc deux chaînes de connexion Neon (mutualisée pour l'application, directe pour `pnpm migrate`). `.env.example` n'en prévoit qu'une aujourd'hui.
- La connexion mutualisée de Neon fonctionne par transaction : les réglages de session (`SET`), les verrous de session et `LISTEN/NOTIFY` n'y fonctionnent pas. Sans effet connu sur Payload en usage normal, à vérifier au premier déploiement.
- Sur Vercel, chaque fonction ouvre ses propres connexions : garder un petit nombre de connexions par instance.
- La formule de haversine calcule une distance à vol d'oiseau, sans index géographique. Elle ne sait pas répondre à « ce coach couvre-t-il cette zone dessinée sur une carte ».
- Les UUID prennent plus de place que des entiers et ne donnent pas l'ordre de création : on trie sur la date de création.

## Ce qu'il faudra revoir et quand

- **Avant le premier branchement sur Neon** : créer la première migration, ajouter une variable pour la connexion directe, et décider où `pnpm migrate` s'exécute (étape de compilation sur Vercel, ou commande manuelle). Appliquer les migrations au démarrage de l'application (`prodMigrations`) est déconseillé ici : cela ralentit le démarrage des fonctions sur Vercel.
- **Dans l'intégration continue, dès que des migrations existent** : les rejouer sur une base vide pour vérifier qu'elles reconstruisent le schéma.
- **Au-delà de quelques milliers de coachs, ou à l'ouverture hors Île-de-France** : mesurer la recherche. Si elle ralentit, ou si l'on veut des zones d'intervention dessinées, passer à PostGIS (ou à `cube` et `earthdistance`, aussi disponibles chez Neon). Les colonnes latitude et longitude restent : le passage ne casse rien.
- **Au lancement national** : remplacer le référentiel des communes d'Île-de-France par le référentiel complet.
- **La région Neon ne se change pas** après la création du projet : la choisir avec soin.

## Sources (consultées le 18 décembre 2026)

- Migrations Payload : <https://payloadcms.com/docs/database/migrations> (« push » en développement, `payload migrate` avant la compilation, ne pas mélanger les deux, `prodMigrations` pour les serveurs qui tournent en continu).
- Adaptateurs PostgreSQL de Payload : <https://payloadcms.com/docs/database/postgres> (`idType`, `push`, `migrationDir`, adaptateur Vercel).
- Champ « point » de Payload : <https://payloadcms.com/docs/fields/point>.
- PostGIS chez Neon : <https://neon.com/docs/extensions/postgis> et <https://neon.com/docs/extensions/pg-extensions>.
- Connexion mutualisée de Neon : <https://neon.com/docs/connect/connection-pooling> (PgBouncer en mode transaction, connexion directe recommandée pour les migrations).
- Régions Neon : <https://neon.com/docs/introduction/regions> (Francfort et Londres en Europe, Londres avec une offre réduite, région non modifiable).

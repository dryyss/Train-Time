# Décisions prises sans le propriétaire

Chaque ligne est à valider par Andrys. Quand un choix se présentait, l'option la plus sûre a été prise.

## Dépôt et fichiers

| N° | Décision | Raison | Pour revenir en arrière |
| --- | --- | --- | --- |
| D01 | Le travail part du commit déjà présent sur `main` (`CLAUDE.md`, `docs/`, `public/logo/`). Aucun historique réécrit. | Le dépôt distant n'était pas vide. | Rien à faire |
| D02 | **Le dépôt GitHub est public.** Les documents de `docs/` y sont poussés, comme l'avait déjà fait le propriétaire pour `docs/00` à `docs/05`. | La mission demande de pousser, et le dossier était déjà public. | Passer le dépôt en privé dans les réglages GitHub si le business plan et les brouillons commerciaux ne doivent pas être lisibles par tous |
| D03 | Les fichiers de travail jamais poussés par le propriétaire restent hors de Git : `pdf/`, les PDF à la racine, `LISEZ-MOI.md`, `train-time-reperes.md`, l'image `.webp`, le dossier `logo/` (sources). | Ne pas publier ce que le propriétaire n'avait pas publié. | Retirer les lignes correspondantes de `.gitignore` |
| D04 | Les versions SVG du logo (`logo/src/`) sont copiées dans `public/logo/`. | Le site a besoin d'un logo net sur fond clair et sur fond noir. | Supprimer les SVG de `public/logo/` |

## Poste de travail

| N° | Décision | Raison | Pour revenir en arrière |
| --- | --- | --- | --- |
| D05 | Docker Desktop a été démarré, et un conteneur `traintime-db` (PostgreSQL 17, port 54329) créé. | Pas de `DATABASE_URL`. La mission demande une base locale par Docker. | `pnpm db:down`, puis `docker volume rm train-time_traintime-db` |
| D06 | Le PostgreSQL 18 déjà installé sur la machine n'a pas été touché. | Il héberge sans doute les bases d'autres projets, et aucun identifiant n'était fourni. | Rien à faire |
| D07 | Node.js 24 est téléchargé par pnpm pour ce projet seulement (champ `devEngines` de `package.json`). Rien n'est installé pour toute la machine. | Payload 3.97 exige Node 22.23.5 ou plus, la machine a Node 22.12. | Mettre à jour Node sur la machine, puis retirer `devEngines` |
| D08 | L'installation du navigateur de test Playwright a supprimé une ancienne version de Chromium du cache Playwright de la machine (comportement normal de l'outil). | Effet de bord de `playwright install`. | `pnpm exec playwright install` dans le projet qui en a besoin |

## Technique

| N° | Décision | Raison |
| --- | --- | --- |
| D09 | Next.js 15.4.11 et non Next.js 16. | La mission demande Next.js 15. C'est la dernière ligne 15 acceptée par Payload 3.97. |
| D10 | Playwright 1.63.0 et non 1.66.1. | La version 1.66.1 avait moins de 24 h. pnpm la refuse par sécurité (délai minimum après publication). La protection n'a pas été désactivée. |
| D11 | Adaptateur `@payloadcms/db-postgres` (pilote `pg`) pour le local et pour Neon. | Une seule voie de connexion, compatible avec la chaîne de connexion Neon. |
| D12 | Identifiants en UUID. | Les identifiants de réservation apparaissent dans les adresses : ils ne doivent pas se deviner. |
| D13 | Distance calculée avec latitude, longitude et une formule SQL, sans PostGIS. | Marche partout, y compris sur une base Neon sans extension. PostGIS reste possible plus tard (ADR 0002). |
| D14 | Référentiel des communes d'Île-de-France embarqué dans le code (`src/data/communes-idf.json`, 1 286 communes et arrondissements, source geo.api.gouv.fr, Licence Ouverte). | Pas d'appel à un service extérieur pour transformer une ville en coordonnées. Le lancement est en Île-de-France. |
| D15 | Polices : fichiers `woff2` d'Archivo et d'Inter (sous-ensemble latin, licence OFL) plutôt que les `ttf` de 700 Ko du dossier `logo/fonts`. | Mêmes polices, sept fois plus légères. |
| D16 | Les noms du domaine métier sont en français dans le code (`coachs`, `reservations`, `reglages`). | Même vocabulaire que les documents du projet et que l'administration. |
| D17 | La télémétrie de Payload est coupée, celle de Next.js aussi dans l'intégration continue. | Aucune donnée envoyée sans décision du propriétaire. |
| D18 | Les agents sont décrits dans `.claude/agents/`. Cette nuit, ils ont été lancés comme agents généralistes à qui l'on fait lire leur fiche de rôle. | Les types d'agents personnalisés ne sont chargés qu'au démarrage d'une session. |
| D19 | Les parcours Playwright tournent sur le serveur de développement (port 3100), avec une base et un dossier de compilation à part. | La connexion de démonstration n'existe pas en mode production : c'est voulu. |

## Produit (propositions à confirmer)

Les décisions de produit prises pendant la nuit sont ajoutées ci-dessous au fil des phases.

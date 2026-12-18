# Architecture de Train Time

Ce document décrit comment le projet est construit. Les raisons des choix sont dans `docs/adr/`. Les décisions prises sans le propriétaire sont dans `DECISIONS.md`.

## 1. Vue d'ensemble

Une seule application Next.js 15 (App Router) qui contient :

- le site public et les parcours élève et coach : `src/app/(frontend)/` ;
- l'administration Payload CMS 3 : `src/app/(payload)/` (adresse `/admin`) ;
- la logique métier, sans dépendance à l'interface : `src/lib/` ;
- le schéma de la base : les collections Payload de `src/collections/` et les réglages de `src/globals/`.

```
Navigateur
   │
   ▼
Next.js (pages serveur, actions serveur, routes /api)
   │                       │                     │
   ▼                       ▼                     ▼
src/lib (règles métier)  Authentification     Paiement
   │                     Auth0 ou démo        Stripe ou simulation
   ▼
Payload (API locale) ──► PostgreSQL (Neon, ou Docker en local)
```

Règle de dépendance : les pages appellent `src/lib`, qui appelle Payload par son API locale. Les pages n'écrivent jamais directement en base. L'API REST de Payload est fermée au public pour toutes les collections sensibles : elle sert à l'administration.

## 2. Socle technique

| Brique | Choix | Remarque |
| --- | --- | --- |
| Application | Next.js 15.4, React 19, TypeScript strict | Dernière ligne 15 acceptée par Payload 3.97 |
| Styles | Tailwind CSS 4, thème dans `src/app/(frontend)/globals.css` | Couleurs et polices de `docs/05-design.md` |
| Administration et schéma | Payload CMS 3.97 | Interface en français |
| Base | PostgreSQL 17, adaptateur `@payloadcms/db-postgres` | Neon en production, Docker en local |
| Authentification | Auth0 (élèves, coachs), Payload (administrateurs) | ADR 0001 |
| Paiement | Stripe Connect, mode test | ADR 0003 |
| Tests | Vitest (unitaires, intégration), Playwright (parcours) | Bases séparées |
| Intégration continue | GitHub Actions, `.github/workflows/ci.yml` | Types, lint, tests, compilation, parcours |
| Node.js | 24 (téléchargé par pnpm pour ce projet, champ `devEngines`) | Payload 3.97 exige Node 22.23.5 ou plus |

## 3. Services externes et remplaçants locaux

Chaque service externe est derrière une interface. Quand sa clé manque, un remplaçant local prend le relais, uniquement hors production.

| Service | Variables | Si la clé manque | Garde-fou |
| --- | --- | --- | --- |
| Base Neon | `DATABASE_URL` | Base Docker locale (`pnpm db:up`, port 54329) | En production, l'application refuse de démarrer sans `DATABASE_URL` |
| Auth0 | `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `AUTH0_SECRET`, `APP_BASE_URL` | Connexion de démonstration (cookie signé) | La démonstration est refusée quand `NODE_ENV=production` |
| Stripe | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Prestataire de paiement simulé | Toute clé qui ne commence pas par `sk_test_` est refusée. La simulation est refusée en production |
| Fichiers téléversés | (à choisir) | Disque local : `media/`, `justificatifs/` | Voir `BLOCAGES.md` : stockage privé à brancher avant la mise en ligne |

## 4. Schéma de données

Les identifiants sont des UUID. Les montants sont des entiers en centimes d'euro. Les dates sont stockées en UTC et affichées dans le fuseau `Europe/Paris`.

| Collection (adresse) | Rôle | Lecture publique |
| --- | --- | --- |
| `admins` | Comptes de l'administration Payload | Non |
| `media` | Images publiques (photos de profil) | Oui |
| `utilisateurs` | Profil d'un compte Auth0 : identifiant Auth0, e-mail, prénom, nom, rôles (`eleve`, `coach`), majorité confirmée, acceptation des conditions, suspension | Non |
| `sports` | Catalogue des disciplines : nom, adresse, catégorie, synonymes, univers (`sport` ou `esport`) | Oui |
| `coachs` | Profil coach : présentation, sports, publics, langues, tarif, durée, lieux déclarés, ville et coordonnées, disponibilités, politique d'annulation, statut de vérification, compte Stripe, note moyenne | Seulement si `statut = verifie` |
| `justificatifs` | Diplôme, carte professionnelle, assurance (fichiers privés) | Non, administrateurs seulement |
| `liste-attente` | Inscriptions à la liste d'attente, avec la trace de l'accord | Non |
| `reservations` | Séance réservée : élève, coach, sport, début, fin, lieu, prix, origine, taux et montant de commission, statut | Non |
| `paiements` | Journal des mouvements : encaissement, versement, remboursement | Non |
| `avis` | Avis d'un élève après une séance payée, réponse du coach | Seulement si publié |
| `litiges` | Litige ouvert sur une réservation, décision de l'administrateur | Non |
| Réglages (`reglages`) | Taux de commission, délais, règles d'annulation, version du texte d'accord | Non |

Relations principales :

```
utilisateurs 1 ── 0..1 coachs 1 ── n justificatifs
utilisateurs (élève) 1 ── n reservations n ── 1 coachs
reservations 1 ── n paiements
reservations 1 ── 0..1 avis
reservations 1 ── 0..n litiges
coachs n ── n sports
```

### Statuts

- Coach : `brouillon` → `en_attente` → `verifie` (ou `refuse`), puis `suspendu` si besoin. Seul un administrateur passe un coach à `verifie`.
- Réservation : `en_attente_paiement` → `confirmee` → `terminee`. Sorties : `expiree` (jamais payée), `annulee_eleve`, `annulee_coach`, `litige`.
- Paiement : `en_attente` → `reussi` ou `echoue`.

### Ce qui prépare la suite sans la construire

- `sports.univers` vaut `sport` aujourd'hui et acceptera `esport` : même catalogue, même réservation.
- Les taux de commission sont lus dans les réglages au moment de la réservation, puis figés sur la réservation. Une grille différente pour l'eSport ou un minimum par séance s'ajoute dans les réglages.
- Un compte a plusieurs rôles (`eleve`, `coach`). Le rôle `specialiste` et le compte parent s'ajouteront sans changer la structure.
- La réservation porte une `origine` (`plateforme` ou `coach`) : c'est elle qui choisit le taux.

## 5. Authentification

1. L'élève ou le coach se connecte avec Auth0 (`/auth/login`). Auth0 renvoie un identifiant stable (`sub`).
2. `src/lib/auth` lit la session et cherche le profil `utilisateurs` qui porte cet identifiant. Il le crée à la première connexion.
3. Les pages protégées appellent `utilisateurCourant()`. Sans session, elles renvoient vers la connexion.
4. Les administrateurs se connectent sur `/admin` avec l'authentification de Payload. Ce sont deux mondes séparés.

Sans clés Auth0, une connexion de démonstration propose des identités d'essai. Elle n'existe qu'en développement et en test.

## 6. Paiement

Modèle retenu : paiement indirect (« destination charge ») avec virements manuels vers la banque du coach. C'est le flux que Stripe décrit pour les places de marché. Le détail et l'alternative sont dans l'ADR 0003.

1. Le coach ouvre son compte connecté Stripe (vérification d'identité faite par Stripe).
2. L'élève réserve : la réservation est créée en `en_attente_paiement`, le taux de commission est figé.
3. L'élève paie sur la page de paiement hébergée par Stripe. L'argent va sur le solde Stripe du coach, la commission sur celui de la plateforme. Le webhook confirme : la réservation passe à `confirmee`.
4. Après la séance, l'élève confirme ou la validation est automatique après le délai des réglages (48 h). La réservation passe à `terminee` et le versement vers la banque du coach est libéré.
5. Annulation : remboursement selon la politique du coach (réglages), avec reprise du transfert et de la commission. Si le coach annule, l'élève est remboursé en totalité.
6. Un avis n'est possible que sur une réservation `terminee`.

Le code ne parle jamais de « transfert » ou de « virement » : l'interface `PrestatairePaiement` (`src/lib/paiement/`) expose des opérations métier (ouvrir le compte du coach, créer le paiement, libérer le versement, rembourser, lire un événement). Le choix du flux Stripe reste donc réversible.

Tous les mouvements sont écrits dans `paiements`. Les webhooks sont idempotents : un même événement n'est traité qu'une fois.

À savoir : Stripe précise que ce montage n'est pas un séquestre, et la plateforme reste débitée des contestations bancaires. Le montage est à valider par l'avocat et par Stripe (voir `docs/juridique/risques.md`, risque 3).

## 7. Recherche par distance

Chaque coach a une ville, une latitude et une longitude, prises dans le référentiel des communes d'Île-de-France (`src/data/communes-idf.json`, données ouvertes de geo.api.gouv.fr). La distance est calculée en SQL avec la formule de haversine. PostGIS n'est pas requis (voir ADR 0002).

## 8. Variables d'environnement

La liste à jour est dans `.env.example`. Aucune valeur n'est écrite dans Git.

## 9. Qualité

| Commande | Rôle |
| --- | --- |
| `pnpm typecheck` | Vérification des types |
| `pnpm lint` | ESLint |
| `pnpm test` | Tests unitaires et d'intégration (base `traintime_test`) |
| `pnpm build` | Compilation de production |
| `pnpm test:e2e` | Parcours Playwright (port 3100, base `traintime_e2e`) |
| `pnpm check` | Types, lint, tests et compilation à la suite |

Les tests d'intégration refusent de tourner sur une base qui n'est pas locale.

## 10. Arborescence

```
src/
  app/(frontend)/     site public, parcours élève et coach
  app/(payload)/      administration Payload (fichiers générés)
  collections/        schéma : une collection par fichier
  globals/            réglages
  components/ui/      composants de base du système de design
  components/         composants d'écran
  lib/                règles métier, authentification, paiement
  data/               référentiels (communes)
  fonts/              polices hébergées avec le site
  migrations/         migrations Payload
tests/unit  tests/int  tests/e2e
docs/                 dossier du projet, ADR, marché, juridique, SEO
```

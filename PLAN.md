# Plan de la nuit du 18 décembre 2026

Une case n'est cochée que lorsque le travail est compilé, testé et poussé. L'état détaillé de fin de nuit est dans `RAPPORT-NUIT.md`.

## Phase 0. Préparation

- [x] Lire `CLAUDE.md` et les documents `docs/00` à `docs/05`
- [x] Créer les huit agents dans `.claude/agents/`
- [x] Écrire `ARCHITECTURE.md`, `PLAN.md`, `DECISIONS.md`, `BLOCAGES.md`
- [ ] ADR : authentification, base et distance, paiement, remplaçants locaux (`architecte`)

## Phase 1. Socle

- [x] Projet Next.js 15, TypeScript strict, Tailwind CSS 4, Payload CMS 3
- [x] Base PostgreSQL locale (Docker), bases de test séparées
- [x] Polices hébergées avec le site (Archivo, Inter), couleurs et dégradé du logo
- [x] Vitest, Playwright, ESLint, vérification des types
- [x] Intégration continue GitHub Actions
- [ ] Composants de base du système de design (`designer`, `dev-frontend`)
- [x] Intégration continue verte sur GitHub

## Phase 2. Site public et liste d'attente

- [ ] Page d'accueil : promesse, comment ça marche, sports, quatre lieux, confiance, Programme Duo, coachs, bientôt, questions fréquentes
- [ ] Formulaire d'inscription élève ou coach, enregistré en base
- [ ] Accord explicite tracé, piège à robots, limite d'envois
- [ ] Brouillons des mentions légales et de la politique de confidentialité
- [ ] SEO : métadonnées, données structurées, plan du site, robots, image de partage, `llms.txt`
- [ ] Relecture `testeur` et `designer`, fusion dans `main`

## Phase 3. Comptes

- [ ] Authentification derrière une interface : Auth0, ou connexion de démonstration en développement
- [ ] Profil `utilisateurs` relié à l'identifiant Auth0, rôles élève et coach
- [ ] Parcours d'inscription du coach : profil, sports, prix, lieux, disponibilités
- [ ] Téléversement du diplôme et de la carte professionnelle (fichiers privés)
- [ ] Un coach n'est visible qu'après vérification par un administrateur
- [ ] Relecture `testeur` et `designer`, fusion dans `main`

## Phase 4. Trouver et réserver

- [ ] Recherche par sport, ville et lieu, avec distance
- [ ] Fiche coach : identité, vérifications, lieux, disponibilités, avis, bouton Réserver toujours visible
- [ ] Réservation d'un créneau et d'un lieu, sans double réservation
- [ ] La salle du client n'est proposée que si le coach l'a déclarée
- [ ] Relecture `testeur` et `designer`, fusion dans `main`

## Phase 5. Payer

- [ ] Prestataire de paiement derrière une interface : Stripe Connect (test) ou simulation
- [ ] Compte connecté du coach
- [ ] Paiement à la réservation, webhooks idempotents
- [ ] Commission lue dans les réglages (15 % ou 5 %)
- [ ] Versement après la séance
- [ ] Annulation et remboursement selon la politique
- [ ] Avis uniquement après une séance payée et terminée
- [ ] Relecture `testeur` et `designer`, fusion dans `main`

## Phase 6. Administration

- [ ] Vérifier un coach et ses justificatifs
- [ ] Voir les réservations, les paiements, la liste d'attente
- [ ] Traiter un litige simple (rembourser ou verser)
- [ ] Relecture `testeur`, fusion dans `main`

## Phase 7. Clôture

- [ ] Tout relancer : types, lint, tests, compilation, parcours
- [ ] Migrations Payload générées
- [ ] `RAPPORT-NUIT.md`

## En parallèle (sans dépendance au code)

- [x] `commercial` : `docs/marche/`, `docs/commercial/`, `docs/campagnes/`
- [x] `seo-geo` : `docs/seo/` (réglages dans le code : phase 2)
- [x] `conformite` : `docs/juridique/`

## Hors périmètre cette nuit

Coach IA, Programme Duo dans l'application, réservation en salle partenaire, eSport, applications mobiles.

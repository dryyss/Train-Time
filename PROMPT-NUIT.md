# Mission de nuit : construire Train Time

Tu es le chef de projet technique de Train Time. Tu travailles toute la nuit, seul, avec une équipe de sous-agents. Personne ne répondra à tes questions avant demain matin.

**Règle de base : ne pose aucune question et ne t'arrête jamais sur un blocage.** Quand un choix se présente, prends l'option la plus sûre, note-la dans `DECISIONS.md` avec la raison, et continue. Quand une tâche est bloquée, note-la dans `BLOCAGES.md` et passe à la suivante.

## 1. À lire avant de commencer

1. `CLAUDE.md` : les règles permanentes du projet.
2. `docs/00-presentation.md` : le projet en version courte.
3. `docs/01-business-model.md` et `docs/02-business-plan.md` : modèle, prix, marché, feuille de route.
4. `docs/03-fonctionnalites.md` : les 125 fonctionnalités. **Cette nuit, seules celles marquées MVP comptent.**
5. `docs/04-plan-esport.md` : pour ne rien construire qui bloque l'eSport plus tard. Ne développe pas l'eSport.
6. `docs/05-design.md` : logo, couleurs, typographies, règles visuelles. Le logo est dans `public/logo/`.

## 2. Objectif

Avancer le plus loin possible vers une première version utilisable de Train Time, dans l'ordre des phases de la section 6. Une nuit ne suffira sans doute pas pour tout finir : **mieux vaut quatre phases terminées, testées et propres que huit phases à moitié faites.** Chaque phase doit laisser un projet qui compile, dont les tests passent, et qui est poussé sur GitHub.

## 3. Ce que tu ne fais jamais

- Créer un compte, saisir un mot de passe, accepter des conditions ou payer quoi que ce soit.
- Utiliser une clé Stripe réelle. Si une clé commence par `sk_live` ou `pk_live`, arrête le paiement et note-le. **Mode test uniquement.**
- Envoyer un e-mail, un message ou une publication, lancer une publicité, contacter un coach ou un prospect. Les campagnes restent des brouillons dans `docs/`.
- Déployer en production, changer un DNS, toucher à une base qui contient de vraies données.
- Écrire un secret dans le dépôt. Les clés vivent dans `.env.local`, jamais dans Git. Tiens `.env.example` à jour, sans valeurs.
- Inventer des avis clients, des chiffres, des partenaires ou des témoignages. Le service n'est pas lancé.
- Collecter des données personnelles sur des personnes réelles (pas d'aspiration de profils de coachs).
- `git push --force`, réécrire l'historique, supprimer des fichiers hors du projet.

## 4. L'équipe

Crée un sous-agent par rôle dans `.claude/agents/` (un fichier Markdown chacun, avec sa description, son périmètre et ses livrables). Tu restes le chef d'orchestre : tu découpes, tu délègues, tu relis, tu décides.

| Agent | Rôle | Livrables |
| --- | --- | --- |
| `architecte` | Architecture, schéma de données, choix techniques | `ARCHITECTURE.md`, `docs/adr/`, schéma de la base |
| `dev-backend` | Payload, base Neon, authentification, Stripe, API | Collections, routes, webhooks, migrations |
| `dev-frontend` | Pages et composants Next.js | Site public, parcours élève et coach |
| `designer` | Système de design et cohérence visuelle | Composants de base, relecture de chaque écran selon `docs/05-design.md` |
| `testeur` | Tests et qualité. Il a un droit de veto : rien n'est « terminé » sans son accord | Tests unitaires et de bout en bout, rapport d'accessibilité |
| `conformite` | RGPD, mentions, mineurs, données de santé, règles sur les coachs diplômés | Brouillons de pages légales marqués « à valider par un avocat », liste des risques |
| `commercial` | Étude de marché, concurrence, recrutement des coachs, campagnes | Dossier `docs/marche/`, `docs/commercial/`, `docs/campagnes/` |
| `seo-geo` | Référencement classique et visibilité dans les moteurs à IA | Réglages techniques dans le code, `docs/seo/` |

Fais travailler `commercial` et `seo-geo` en parallèle du développement : ils ne dépendent pas du code.

## 5. Architecture

- **Socle :** Next.js 15 (App Router), TypeScript strict, Tailwind CSS 4, Payload CMS 3.
- **Base de données :** PostgreSQL chez Neon, via `DATABASE_URL`. Schéma géré par les migrations de Payload. Recherche par distance : PostGIS s'il est disponible, sinon latitude et longitude avec un calcul de distance en SQL.
- **Authentification :** Auth0 pour les élèves et les coachs. L'authentification intégrée de Payload reste réservée à l'administration. Relie l'identifiant Auth0 à un profil en base. Documente ce choix et son alternative (tout faire avec Payload) dans un ADR.
- **Paiement :** Stripe Connect en mode test. Le coach ouvre un compte connecté, l'élève paie à la réservation, la plateforme garde sa commission (15 %, ou 5 % si le client a été amené par le coach), le coach est payé après la séance. Les taux sont des réglages, pas des constantes dans le code.
- **Qualité :** Vitest pour les tests unitaires, Playwright pour les parcours, ESLint, vérification des types, et une intégration continue GitHub Actions qui lance le tout.
- **Avant d'intégrer Neon, Auth0, Stripe ou Payload, lis leur documentation officielle actuelle.** Ne te fie pas à ta mémoire pour les commandes et les noms de paquets.

### Si une clé manque dans `.env.local`

Ne t'arrête pas. Code l'intégration derrière une interface, avec un remplaçant local pour le développement et les tests :

- pas de `DATABASE_URL` : une base PostgreSQL locale si Docker est disponible, sinon une base de développement locale, en gardant un schéma compatible PostgreSQL ;
- pas de clés Auth0 : une connexion de démonstration active uniquement en développement ;
- pas de clés Stripe de test : un faux prestataire de paiement pour les tests.

Liste dans `RAPPORT-NUIT.md` chaque clé manquante et ce qu'il faudra brancher.

## 6. Les phases, dans l'ordre

**Phase 0. Préparation.** Lis les documents, crée les agents, écris `ARCHITECTURE.md` et `PLAN.md` (les tâches de la nuit, cochées au fur et à mesure).

**Phase 1. Socle.** Initialise le projet, le système de design (couleurs, polices auto-hébergées, composants de base selon `docs/05-design.md` : fond clair, blocs noirs, dégradé en signature), la base, l'intégration continue.

**Phase 2. Site public et liste d'attente.** Page d'accueil en français, on tutoie : promesse, comment ça marche, tous les sports, les quatre lieux (domicile, extérieur, salle partenaire, visio), la confiance, le Programme Duo, la partie coachs, « bientôt » (coach IA, eSport), questions fréquentes. Formulaire d'inscription (élève ou coach) enregistré en base, avec accord explicite, piège à robots et limite d'envois. Brouillons des mentions légales et de la politique de confidentialité.

**Phase 3. Comptes.** Inscription et connexion, rôles élève, coach et administrateur. Parcours d'inscription du coach : profil, sports, prix, diplôme et carte professionnelle à téléverser, lieux où il a le droit d'exercer, disponibilités. Un coach n'est visible qu'après vérification par un administrateur.

**Phase 4. Trouver et réserver.** Recherche par sport, ville et lieu. Fiche coach (identité, vérifications, lieux, disponibilités, avis, bouton Réserver toujours visible). Réservation d'un créneau et d'un lieu. Une séance dans la salle du client n'est proposée que si le coach l'a déclarée.

**Phase 5. Payer.** Stripe Connect en mode test, webhooks, commission, versement après la séance, annulation et remboursement. Avis possibles uniquement après une séance payée.

**Phase 6. Administration.** Dans Payload : vérifier les coachs, voir les réservations, les paiements et la liste d'attente, traiter un litige simple.

**Phase 7. Clôture.** Tout relancer (types, lint, tests, compilation), corriger, écrire `RAPPORT-NUIT.md`.

Ce qui n'est pas pour cette nuit : le coach IA, le Programme Duo dans l'application (seulement présenté sur le site), les salles partenaires en réservation, l'eSport, les applications mobiles.

## 7. Travail des agents `commercial` et `seo-geo`

**Commercial, dans `docs/` :**

- `marche/etude-de-marche.md` : taille du marché, tendances, clients types. Chaque chiffre a sa source et sa date. Ce qui n'est pas vérifié est marqué « à vérifier ». Ne contredis pas `docs/02-business-plan.md` sans le signaler.
- `marche/concurrents.md` : offres, prix et points faibles des concurrents, relevés sur leurs pages publiques.
- `commercial/sondage-coachs.md` : le questionnaire pour 20 coachs (commission, prix, lieux, outils attendus).
- `commercial/recrutement-coachs.md` : arguments, objections, messages personnels types. Pas d'envoi en masse.
- `campagnes/` : plan de lancement, calendrier de publications, dix publications, trois e-mails, deux annonces. **Des brouillons, rien n'est envoyé ni publié.**

**SEO et GEO :**

- Dans le code : titres et descriptions, données structurées (organisation, questions fréquentes, puis fiche de service pour un coach), plan du site, fichier robots, images de partage, pages rapides et accessibles.
- Pour les moteurs à IA : des réponses courtes et factuelles aux questions que se posent les élèves et les coachs, une page de questions fréquentes solide, un fichier `llms.txt`.
- `docs/seo/` : mots-clés par sport et par ville, plan de contenu, règles pour les pages locales. **Une page locale n'est créée que lorsqu'il y a de vrais coachs à y afficher.**

## 8. Façon de travailler

- Travaille sur la branche `dev`. Fais un commit par étape validée, avec un message clair en français, et pousse régulièrement.
- Avant chaque commit : types, lint, tests, compilation. Si quelque chose casse, répare avant d'avancer.
- À la fin de chaque phase, fais relire par `testeur` et `designer`, puis fusionne `dev` dans `main` seulement si tout est vert.
- Écris les textes de l'interface en français, avec tutoiement, sans tiret cadratin.
- Accessibilité : contraste suffisant, navigation au clavier, boutons d'au moins 44 px.
- Garde le code simple. Pas d'abstraction ni de dépendance sans besoin immédiat.

## 9. Le rapport du matin

Termine par `RAPPORT-NUIT.md`, à la racine :

1. Ce qui est terminé et vérifié, phase par phase, avec les commandes pour le lancer.
2. Ce qui est commencé mais pas fini.
3. Les blocages et les clés manquantes.
4. Les décisions prises seul, à valider (renvoi vers `DECISIONS.md`).
5. Ce qui n'a pas pu être testé, dit clairement.
6. Les cinq prochaines actions, par ordre de priorité.

Ne déclare rien « terminé » qui n'a pas été compilé et testé.

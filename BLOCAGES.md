# Blocages et clés manquantes

Aucun blocage n'a arrêté le travail : chaque service manquant a un remplaçant local. Cette liste dit ce qu'il faudra brancher.

## Clés manquantes (`.env.local` n'existait pas)

| Clé | Remplaçant utilisé cette nuit | Ce qu'il faudra faire |
| --- | --- | --- |
| `DATABASE_URL` (Neon) | Base PostgreSQL locale dans Docker, port 54329 | Créer le projet Neon (région européenne), coller la chaîne de connexion dans `.env.local`, lancer `pnpm migrate` |
| `AUTH0_DOMAIN`, `AUTH0_CLIENT_ID`, `AUTH0_CLIENT_SECRET`, `AUTH0_SECRET`, `APP_BASE_URL` | Connexion de démonstration (développement seulement) | Créer l'application Auth0 (type « Regular Web Application »), renseigner les adresses de retour, coller les clés |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (mode test) | Prestataire de paiement simulé | Activer Connect sur le compte Stripe en mode test, coller les clés `sk_test_`, déclarer le webhook |

## Points bloqués ou à trancher

| N° | Sujet | État | Suite |
| --- | --- | --- | --- |
| B01 | Envoi vers GitHub en HTTPS refusé (erreur 403) | Les identifiants HTTPS enregistrés sont ceux du compte `bys-dev`. Contourné sans mot de passe : envoi par SSH avec la clé du compte `dryyss` (décision D20). L'outil `gh` n'est pas connecté. | Vérifier que ce réglage te convient |
| B02 | Stockage des fichiers en production | Les photos et les justificatifs sont écrits sur le disque local. Sur Vercel, le disque n'est pas conservé. | Choisir un stockage privé (les justificatifs ne doivent jamais avoir d'adresse publique) et brancher l'adaptateur Payload |

## Blocages rencontrés pendant la nuit

| N° | Sujet | État | Suite |
| --- | --- | --- | --- |
| B03 | Légifrance inaccessible aux agents (erreur 403) | Aucun article de loi n'a été relu dans son texte officiel. Chaque référence de `docs/juridique/risques.md` porte la mention « Lu », « Extrait » ou « À vérifier ». | Relecture par l'avocat |
| B04 | Société non créée | Raison sociale, SIRET, siège, directeur de la publication et médiateur sont en `[À COMPLÉTER]` dans les pages légales. **La liste d'attente ne doit pas être mise en ligne avant.** | Créer la société, compléter les mentions |
| B05 | Nom de domaine non choisi | Le site utilise `NEXT_PUBLIC_SITE_URL`. | Choisir le domaine |
| B06 | Pages de Superprof illisibles par les agents (erreur 403), page de tarifs de TrainMe introuvable | Les chiffres Superprof sont repris du dossier et marqués « non relus ». | Relecture manuelle |
| B07 | Aucune statistique publique n'isole le coaching individuel | La taille du marché reste une estimation. | Sondage des coachs, puis mesure sur la bêta |
| B08 | Double authentification des coachs (exigée par le cahier des charges) | Absente de l'offre gratuite d'Auth0 d'après l'ADR 0001 (prix relevés par l'agent, à relire). | Trancher : offre payante, exigence reportée, ou authentification Payload |
| B09 | Base Neon pour Vercel | Sans `DATABASE_URL` dans Vercel, aucun aperçu n'est compilé. Neon recommande une connexion directe pour les migrations et une connexion mutualisée pour l'application. | Créer la base Neon (région européenne), renseigner `DATABASE_URL` dans Vercel, lancer `pnpm migrate` |
| B10 | Spécialistes de santé (diététicien, psychologue) | Construit à la demande d'Andrys, mais le cadre n'est pas validé : encaissement d'une consultation de santé par une plateforme, partage d'honoraires, publicité des professions réglementées, contrôle du RPPS. | **Ne vérifier aucun spécialiste dans l'administration avant l'avis de l'avocat.** Tant qu'aucun n'est vérifié, aucun n'est visible |
| B11 | Séance en visio sans lien de connexion | Une séance en visio se réserve et se paie, mais aucun champ ne porte le lien de la visio : après paiement, la page dit seulement que le lien « ne s'affiche pas encore ici ». | Décider où vit le lien : un lien fixe sur le profil du professionnel (le plus simple), ou un lien par séance saisi dans son espace. **Avant l'ouverture, sinon retirer la visio des lieux proposés.** |
| B12 | Docker Desktop se fige sur ce poste | Le 18 décembre au soir, la ligne de commande Docker a cessé de répondre deux fois (la base, elle, continuait de répondre sur son port). Mémoire du poste presque pleine. | Fermer les applications lourdes avant `pnpm db:up`, ou redémarrer Docker Desktop. Sans effet sur la production (Neon). |

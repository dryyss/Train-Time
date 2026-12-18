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
| B01 | Outil GitHub (`gh`) non connecté | Sans effet sur le travail : `git push` passe par les identifiants enregistrés de Git. | Rien à faire, sauf pour ouvrir des demandes de fusion depuis la ligne de commande |
| B02 | Stockage des fichiers en production | Les photos et les justificatifs sont écrits sur le disque local. Sur Vercel, le disque n'est pas conservé. | Choisir un stockage privé (les justificatifs ne doivent jamais avoir d'adresse publique) et brancher l'adaptateur Payload |

Les blocages rencontrés pendant les phases sont ajoutés ci-dessous.

# ADR 0001 : Auth0 pour les élèves et les coachs, Payload pour l'administration

## Statut

Proposé, à valider par Andrys. Rédigé le 18 décembre 2026.

## Contexte

Le cahier des charges demande au MVP : inscription par e-mail, Google, Apple et numéro de téléphone vérifié, un compte à plusieurs rôles, et la double authentification pour les coachs et l'administration. Le socle du projet (`CLAUDE.md`) impose Auth0 pour les élèves et les coachs.

Deux populations se connectent :

- les élèves et les coachs, nombreux, sur le site public ;
- quelques administrateurs, sur `/admin`.

## Décision

1. **Élèves et coachs : Auth0**, avec le SDK `@auth0/nextjs-auth0` et la page de connexion hébergée par Auth0. Le SDK monte les routes `/auth/login`, `/auth/logout`, `/auth/callback`, `/auth/profile`, `/auth/access-token` et `/auth/backchannel-logout` par un fichier `middleware.ts` (Next.js 15). La session est un cookie chiffré avec `AUTH0_SECRET`. L'application Auth0 est de type « Regular Web Application ».
2. **Administrateurs : authentification intégrée de Payload** (collection `admins`). Les deux mondes ne se mélangent pas : un compte Auth0 n'ouvre jamais `/admin`.
3. **Lien avec la base** : Auth0 renvoie un identifiant stable (`sub`). `src/lib/auth` cherche le profil `utilisateurs` qui porte ce `sub` et le crée à la première connexion. Les rôles (`eleve`, `coach`), la majorité confirmée, l'acceptation des conditions et la suspension vivent dans notre base, pas dans Auth0. Les pages n'utilisent qu'une fonction : `utilisateurCourant()`.
4. **Locataire Auth0 en région Europe**, à choisir à la création.
5. **Connexion de démonstration**, tant que les clés Auth0 manquent : une page propose des identités d'essai (un élève, un coach) et pose un cookie signé. Garde-fous :
   - elle n'existe que si les variables Auth0 sont absentes **et** que `NODE_ENV` ne vaut pas `production` ;
   - en production sans clés Auth0, l'application refuse la connexion au lieu de basculer sur la démonstration ;
   - les identités de démonstration ont un `sub` préfixé `demo|`, qu'aucune session Auth0 ne peut produire, et que le code refuse en production ;
   - un test automatique vérifie le refus en production.

   Conséquence voulue : les déploiements Vercel, y compris de prévisualisation, tournent en mode production et n'ont donc pas de connexion de démonstration.

## Alternative écartée : tout faire avec l'authentification de Payload

Une collection `utilisateurs` avec `auth: true` remplacerait Auth0.

| Critère | Auth0 | Payload seul |
| --- | --- | --- |
| Coût | Offre gratuite jusqu'à 25 000 utilisateurs actifs par mois, **sans double authentification**. Offre Essentials : à partir de 35 $ par mois pour 500 utilisateurs actifs, 70 $ pour 1 000, 175 $ pour 2 500, 350 $ pour 5 000 (facturation mensuelle). Relevé sur la page des prix, à relire avant toute décision | Aucun abonnement. Coût en temps de développement et de maintenance |
| Google et Apple | Connexions sociales incluses dans toutes les offres. Apple demande un compte développeur Apple (coût à vérifier) | Non fourni. À écrire soi-même (stratégie personnalisée) ou par une extension non officielle |
| Téléphone vérifié | Connexion par code SMS possible, avec un fournisseur de SMS à brancher (Twilio ou fournisseur personnalisé). Coût des SMS à vérifier. Attention : cette connexion crée un profil séparé, rattaché au numéro | Non fourni. À écrire, avec un fournisseur de SMS |
| Double authentification | Fournie (code à usage unique, SMS, notification, clé de sécurité), mais **absente de l'offre gratuite**. Peut être exigée pour certains comptes seulement par une Action après connexion | Non fournie. À écrire |
| Oubli de mot de passe, blocage après échecs, vérification d'e-mail | Fourni | Fourni |
| Dépendance et données hors UE | Un tiers de plus. Okta (Auth0) est une société américaine : les données sont hébergées dans la région choisie, mais le contrat de sous-traitance et les accès hors UE restent à vérifier (risque 17 de `docs/juridique/risques.md`) | Les identifiants restent dans notre base, en Europe |
| Complexité | Deux systèmes (Auth0 et Payload), un profil à synchroniser, un remplaçant local à maintenir | Un seul système, moins de code de liaison |
| Réversibilité | Quitter Auth0 : les comptes sociaux se rebranchent, l'export des mots de passe demande une démarche auprès d'Auth0 (à vérifier) | Passer plus tard à Auth0 : import des comptes possible (à vérifier) |

Pourquoi elle est écartée : Google, Apple, le téléphone et surtout la double authentification seraient à écrire et à maintenir nous-mêmes. C'est du code de sécurité sensible pour un développeur seul. Auth0 est par ailleurs imposé par le socle du projet.

Cette alternative reste sérieuse si le coût d'Auth0 est jugé trop élevé : voir la dernière rubrique.

## Conséquences

Bonnes :

- Connexion Google, Apple et double authentification sans écrire de code de sécurité.
- Les mots de passe des élèves et des coachs ne sont jamais stockés dans notre base.
- Le reste de l'application ne connaît que `utilisateurCourant()` : changer de fournisseur ne touche que `src/lib/auth`.
- Sans clés, le projet se lance et se teste grâce à la connexion de démonstration.

Mauvaises :

- **La double authentification des coachs impose une offre payante dès le lancement.** Le prix dépend du nombre de comptes actifs, élèves compris.
- Un prestataire américain de plus à déclarer dans le registre et la politique de confidentialité.
- Le « téléphone vérifié » ne se résume pas à une case à cocher : la connexion par SMS d'Auth0 crée un compte distinct du compte e-mail. Proposition : au MVP, connexion par e-mail, Google et Apple, et le numéro de téléphone vérifié plus tard, soit comme second facteur, soit par un code envoyé par notre propre code.
- Exiger la double authentification des seuls coachs demande qu'Auth0 sache qui est coach (marqueur à écrire dans le profil Auth0 quand le rôle est attribué), alors que les rôles vivent dans notre base.
- La gestion des rôles d'Auth0 n'est pas disponible dans l'offre gratuite : sans effet ici, puisque les rôles sont dans notre base.

## Ce qu'il faudra revoir et quand

- **Avant de créer le locataire Auth0** : choisir la région Europe. Le changement de région après création n'est pas documenté (à vérifier, probablement impossible).
- **Avant l'ouverture des comptes coachs** : trancher le budget. Soit une offre payante Auth0 pour la double authentification, soit le report de cette exigence, soit le retour à l'alternative Payload.
- **Avant la mise en ligne** : relire le contrat de sous-traitance d'Auth0 et la liste de ses sous-traitants (risque 17).
- **À 1 000 comptes actifs par mois** : refaire le calcul du coût avec la grille du moment.
- **Avec le compte parent (V2)** : vérifier que le lien entre un parent et un enfant se fait dans notre base, sans compte Auth0 pour le mineur.

## Sources (consultées le 18 décembre 2026)

- Prix Auth0 : <https://auth0.com/pricing>. La page se contredit sur un point (facteurs « Enterprise MFA » inclus ou en option dans l'offre Essentials).
- SDK Next.js : <https://github.com/auth0/nextjs-auth0/blob/main/README.md> (Next.js 15 et 16, Node.js 20 ou plus, `APP_BASE_URL` facultative).
- Régions des locataires : <https://auth0.com/docs/get-started/auth0-overview/create-tenants> (Australie, Canada, Europe, Japon, Royaume-Uni, États-Unis).
- Double authentification : <https://auth0.com/docs/secure/multi-factor-authentication> et <https://auth0.com/docs/secure/multi-factor-authentication/customize-mfa>.
- Connexion par SMS : <https://auth0.com/docs/authenticate/passwordless/authentication-methods/sms-otp>.
- Authentification de Payload : <https://payloadcms.com/docs/authentication/overview> (aucune mention de connexion sociale, de SMS ni de double authentification).

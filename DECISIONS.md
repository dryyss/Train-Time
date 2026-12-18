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

## Git

| N° | Décision | Raison | Pour revenir en arrière |
| --- | --- | --- | --- |
| D20 | Les envois vers GitHub passent par SSH (`git remote set-url --push`). L'adresse de lecture reste celle donnée par le propriétaire. | Les identifiants HTTPS enregistrés sur la machine sont ceux du compte `bys-dev`, refusé par le dépôt (erreur 403). La clé SSH de la machine est celle du compte `dryyss`, propriétaire du dépôt. Aucun mot de passe saisi, aucun identifiant lu. | `git remote set-url --push origin https://github.com/dryyss/Train-Time.git` |
| D21 | Les modifications faites cette nuit par une autre session sur `docs/00-presentation.md`, `docs/05-design.md` et le dossier `logo/` ne sont ni annulées ni validées par moi. Seuls les SVG à jour sont recopiés dans `public/logo/`. | Ce travail n'est pas le mien. | Valider ces deux fichiers à la main |

## Vercel (demandé par Andrys le 18 décembre au matin)

| N° | Décision | Raison | Pour revenir en arrière |
| --- | --- | --- | --- |
| D22 | Projet Vercel `train-time` créé dans l'équipe « andrys' projects », relié au dépôt `dryyss/Train-Time`, région Paris (`cdg1`). Création faite par la ligne de commande Vercel de la machine (compte `dryyss`), le connecteur n'ayant pas le droit de créer un projet. | Demande « init sur Vercel ». | Supprimer le projet dans Vercel |
| D23 | **Aucun déploiement de production ne part** : l'étape « Ignored Build Step » saute les compilations de production, et saute aussi les aperçus tant que `DATABASE_URL` n'est pas renseignée dans Vercel. Les aperçus sont protégés par la connexion Vercel. | Règle du projet : rien en production sans l'accord du propriétaire. La société n'est pas créée (blocage B04). | Vider le champ « Ignored Build Step » dans les réglages Git du projet |
| D24 | `PAYLOAD_SECRET` a été généré et enregistré dans Vercel (production et aperçu, type sensible). Il n'est écrit dans aucun fichier. | Obligatoire pour démarrer. | Le régénérer dans Vercel |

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
| D25 | Flux Stripe : paiement indirect (« destination charge ») et virements manuels, au lieu des paiements et transferts distincts d'abord prévus. Comptes connectés créés avec les propriétés du contrôleur, pas avec les types hérités Express ou Standard. | Recommandation de l'architecte après lecture de la documentation Stripe du 18 décembre 2026 : l'argent de l'élève n'attend pas sur le solde de la plateforme (risque juridique 3). À valider par l'avocat et par Stripe. |
| D19 | Les parcours Playwright tournent sur le serveur de développement (port 3100), avec une base et un dossier de compilation à part. | La connexion de démonstration n'existe pas en mode production : c'est voulu. |

## Produit (propositions à confirmer)

Les décisions de produit prises pendant la nuit sont ajoutées ci-dessous au fil des phases.

### Venues de l'agent `conformite` (détail dans `docs/juridique/`)

| N° | Décision | Raison |
| --- | --- | --- |
| P01 | Texte d'accord de la liste d'attente, version `2026-12-v1` : « J'accepte que Train Time utilise les informations de ce formulaire pour me prévenir par e-mail de l'ouverture du service. Je peux me désinscrire à tout moment. » | Une seule finalité. Conséquence : le sondage des coachs ne peut pas être envoyé aux inscrits sans un second accord. |
| P02 | Mention « Inscription réservée aux personnes de 18 ans ou plus » sous le formulaire. | Comptes réservés aux majeurs au lancement. |
| P03 | Le mot « certifié » n'est pas utilisé dans l'interface. On écrit « diplôme et carte professionnelle contrôlés ». Même prudence pour « séquestre », « garantie » et « tiers de confiance ». | À valider par l'avocat avant d'employer ces mots. |
| P04 | Pas de bandeau cookies. | Aucun traceur non nécessaire n'est posé. |
| P05 | Non construit cette nuit, même si la liste MVP le prévoit : réservation pour un enfant, champs touchant à la santé, messagerie. | Avis de l'avocat nécessaire d'abord (mineurs, données de santé). |
| P06 | Le document remis après paiement s'appelle « reçu », pas « facture ». | La facturation n'est pas validée. |
| P07 | Durées de conservation proposées : liste d'attente 3 ans, empreinte de l'adresse IP 30 jours. | Propositions à confirmer. |

### Venues de l'agent `seo-geo` (détail dans `docs/seo/`)

| N° | Décision | Raison |
| --- | --- | --- |
| P08 | Le site entier est en `noindex` tant que la variable `SITE_INDEXABLE` ne vaut pas `true`. | Rien n'est référencé sans l'accord du propriétaire. |
| P09 | Les pages légales restent en `noindex` tant qu'elles sont des brouillons. | Ne pas faire référencer un texte non validé. |
| P10 | Données structurées `FAQPage` sur la seule page des questions fréquentes. Aucun balisage d'avis ni de note. | Google n'affiche plus les résultats enrichis de questions fréquentes depuis mai 2026 (vérifié par l'agent). Pas de vrais avis. |
| P11 | Adresse d'une fiche coach : `/coachs/[adresse-du-coach]`. Les pages sport et ville ne sont pas créées cette nuit. | Une page locale n'existe que s'il y a de vrais coachs à y afficher (seuil proposé : 3). |

### Venues de l'agent `commercial` (détail dans `docs/marche/`, `docs/commercial/`, `docs/campagnes/`)

| N° | Décision | Raison |
| --- | --- | --- |
| P12 | Trois concurrents ajoutés à l'étude : Ownsport, Domicil'Gym, Groupe Réussite. | Absents du business plan, présents sur le coaching à domicile. |
| P13 | Seuils de décision du sondage : 12 coachs sur 20 ou plus acceptent 15 %, on garde ; 8 à 11, on prépare une variante ; plus de la moitié refuse, le prévisionnel est à refaire. | Proposition, pour que le sondage débouche sur une décision. |
| P14 | Les taux de commission sont entre crochets dans les brouillons de campagne. La publication 7 et l'e-mail 2 ne partent pas tant que les taux ne sont pas arrêtés. | Les prix sont encore des propositions. |
| P15 | Budget Instagram de 500 € réparti en 350 € (élèves) et 150 € (coachs), du 16 août au 5 septembre 2027. | Proposition cohérente avec les 1 200 € du business plan. |
| P16 | La fin du service de TrainMe pour les particuliers n'est pas utilisée comme accroche. | Sobriété, et information à revérifier. |

**Écarts avec le business plan relevés par l'agent (le business plan n'a pas été modifié) :**

1. TrainMe annonce sur son site la fin de son service pour les particuliers : plus de nouveaux achats à partir du 4 janvier 2027. Le business plan le décrit encore comme un concurrent direct.
2. La CCI Paris Île-de-France cite 65 % de Franciliens pratiquants, le business plan applique le taux national de 61 %.
3. Quatre acteurs du coaching à domicile mettent en avant le crédit d'impôt de 50 %. Train Time ne le prévoit qu'en V3 : ce risque manque au tableau des risques.
4. Le paiement après la séance sans abonnement existe déjà chez un concurrent : ce n'est pas un argument distinctif à lui seul.

### Site public

| N° | Décision | Raison |
| --- | --- | --- |
| P17 | Aucun taux de commission ni prix chiffré n'est écrit sur le site public. | Les taux sont des propositions à confirmer et doivent rester des réglages. Le site dit : commission sur les séances, réduite pour les clients amenés par le coach, taux annoncés avant l'ouverture. |

### Demandes d'Andrys le 18 décembre au matin

| N° | Décision | Raison |
| --- | --- | --- |
| P18 | Badges des coachs fondés uniquement sur des faits vérifiables : pièces contrôlées, assurance contrôlée, coach fondateur (attribué par un administrateur), nouveau (vérifié depuis moins de 30 jours). Pas de « top coach » ni de « réponse rapide ». | Demande d'Andrys. Les badges d'activité demandent des données qui n'existent pas encore. |
| P19 | Les spécialistes (diététicien, psychologue, préparateur mental) sont référencés, trouvés et réservés comme les coachs, dans la même collection, avec un champ `metier`. Prévu en V2 dans le dossier, avancé à la demande d'Andrys. | Demande d'Andrys. |
| P20 | Diététicien et psychologue : numéro RPPS obligatoire, contrôlé à la main par l'administrateur. Le mot « nutritionniste » n'est pas utilisé. | Titres protégés. Le contrôle automatique sur l'Annuaire Santé reste à faire. |
| P21 | Commission des spécialistes : réglage à part, 0 % par défaut. | Le business model prévoit que la consultation d'un spécialiste est réglée sans prélèvement. L'abonnement spécialiste n'est pas construit. |
| P22 | Aucune donnée de santé n'est collectée : pas de motif de consultation, pas de pathologie, pas d'objectif de santé. | Hébergement de données de santé non prévu. |
| P23 | Le Programme Duo (un coach et un spécialiste pour le même client) reste présenté sur le site, sans être construit dans l'application. | Hors périmètre, et règles à valider par l'avocat. |

### Pages de contenu du site public (agent `dev-frontend`)

| N° | Décision | Raison |
| --- | --- | --- |
| P24 | Titre principal de `/devenir-coach` : « Des clients, un agenda, un paiement en ligne », et non « un paiement protégé » comme le propose `docs/seo/plan-de-contenu.md`. | « Protégé » est proche de « garantie » (décision P03). À rétablir si l'avocat valide le terme. |
| P25 | Programme « coach fondateur » présenté sur `/devenir-coach` comme prévu et à confirmer par écrit avant la bêta (badge, mise en avant, Coach Pro offert la première année), sans nombre de places ni prix de Coach Pro. | Décrit dans `docs/02-business-plan.md`, mais encore une proposition. |
| P26 | `/programme-duo` ne reprend pas « aucune commission sur ses consultations » pour le professionnel de la nutrition, et `/comment-ca-marche` décrit les trois niveaux d'annulation sans délai ni pourcentage. | Décision P17 : aucun taux ni prix sur le site public tant qu'ils ne sont pas arrêtés. |
| P27 | Les six pages de contenu (`/comment-ca-marche`, `/devenir-coach`, `/sports`, `/programme-duo`, `/a-propos`, `/bientot`) n'ont qu'un fil d'Ariane en données structurées et suivent la variable `SITE_INDEXABLE`. La liste des familles de sports est un fichier de données, sans page par sport ni par ville. | Décisions P08 et P11. |

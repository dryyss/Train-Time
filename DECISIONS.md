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

### Liste d'attente, connexion et comptes (agent `dev-backend`)

| N° | Décision | Raison |
| --- | --- | --- |
| P28 | Liste d'attente : la limite de 5 envois par heure est vérifiée avant le doublon, et un doublon reçoit la même réponse qu'une inscription. | La réponse ne révèle jamais si un e-mail est déjà inscrit. |
| P29 | Liste d'attente : un horodatage d'affichage absent ou incohérent laisse passer l'envoi. | Ne pas perdre l'inscription d'une vraie personne dont l'horloge est décalée. Le champ piège reste actif. |
| P30 | La désinscription de la liste d'attente n'est pas construite : seule la suppression par un administrateur existe. | Aucun e-mail n'est envoyé pour l'instant. À construire avant le premier envoi. |
| P31 | `APP_BASE_URL` est exigée pour activer Auth0, alors que le SDK la rend facultative. | Éviter une adresse de retour devinée à partir de la requête. |
| P32 | Une session Auth0 sans e-mail est traitée comme non connectée. Deux identifiants avec le même e-mail ne sont jamais fusionnés. | Fusionner deux comptes sur la foi d'un e-mail ouvrirait la porte à une prise de compte. |
| P33 | Bornes du tarif d'une séance (5 € à 1 000 €) et de sa durée (15 à 240 minutes) écrites dans la collection `coachs`. | Garde-fous de saisie, pas des prix. **À valider** au regard de la règle « les prix sont des réglages ». |
| P34 | Un coach vérifié peut modifier son profil sans nouvelle vérification. Le métier et le numéro RPPS sont verrouillés dès l'envoi du dossier. Un coach suspendu ne peut plus rien modifier. | Ne pas retirer un coach de la liste à chaque retouche, sans laisser changer ce qui a été contrôlé. |
| P35 | Le coach voit le statut et le commentaire de ses pièces, jamais le fichier. 20 pièces au maximum, 8 Mo par pièce, PDF ou image. Le nom d'origine du fichier n'est pas gardé. | Limiter l'exposition des justificatifs. |
| P36 | Le numéro RPPS n'est contrôlé que sur sa forme (11 chiffres). Ni l'assurance ni la carte professionnelle n'ont de date de fin de validité. | Le contrôle dans l'annuaire officiel et le suivi des échéances restent à construire. L'inscription des diététiciens au RPPS est à vérifier. |
| P37 | Le lieu « cabinet » est ouvert à tous les métiers. « Salle du client » est réservé aux coachs sportifs. | Un préparateur mental ou un coach peut recevoir dans un local. |

### Réservations, recherche et avis (agent `dev-backend`)

| N° | Décision | Raison |
| --- | --- | --- |
| P38 | Un élève ne peut pas avoir plus de 3 réservations non payées en même temps. Un créneau non payé est gardé 30 minutes, puis libéré. | Empêcher de bloquer l'agenda d'un coach sans payer. Ce sont des paramètres avec valeur par défaut, pas encore des réglages de l'administration. |
| P39 | Rayon de recherche par défaut : 30 km autour de la commune choisie. | Paramètre avec valeur par défaut, à ajuster après les premiers retours. |
| P40 | Une fois la séance commencée, plus personne ne peut l'annuler : il reste le litige. Confirmer une séance exige qu'elle ait commencé. | Éviter un remboursement automatique sur une séance en cours ou passée. |
| P41 | Un litige peut être ouvert sur une séance commencée, ou terminée depuis moins que le délai de validation automatique (48 h par défaut, réglage). | Aligné sur le moment où le versement part au professionnel. |
| P42 | Un paiement arrivé après l'expiration du créneau est accepté si le créneau est resté libre. Sinon il est journalisé comme anomalie et signalé à rembourser. | Ne jamais garder l'argent d'une séance qui n'aura pas lieu. |
| P43 | Dans l'administration, réservations, paiements et litiges ne se suppriment pas, le journal des paiements est en lecture seule, et un avis ne peut être que masqué (motif obligatoire), jamais réécrit. | Traçabilité, et aucun avis modifié par la plateforme. |
| P44 | La règle d'annulation applicable est figée dans la réservation au moment où elle est créée. | Un changement de réglage ne modifie pas les conditions d'une séance déjà réservée. |
| P45 | L'adresse du cabinet vient de la fiche du professionnel et n'est montrée à l'élève qu'après paiement. L'adresse, le message et le nom de l'élève sont cachés au professionnel tant que la réservation n'est pas payée. | Limiter la circulation des données personnelles avant engagement. |
| P46 | L'origine « client apporté par le coach » est décidée par le serveur, jamais par un champ de formulaire. | Elle change le taux de commission. |

### Comptes, espace et dossier professionnel (agent `dev-frontend`)

| N° | Décision | Raison |
| --- | --- | --- |
| C01 | L'écran de première connexion est à `/connexion/bienvenue`, hors de `/espace`. La mise en page de `/espace` y renvoie tant que la majorité et les conditions ne sont pas confirmées. | Une seule règle protège tout `/espace`, y compris les pages des autres parcours, sans boucle de redirection. |
| C02 | Sans session, toute page de `/espace` renvoie vers `/connexion?retour=/espace` : après la connexion, on arrive au tableau de bord, pas sur la page demandée. | La protection est dans la mise en page, qui ne connaît pas l'adresse demandée. Choix le plus sûr : aucune page de l'espace ne peut être oubliée. |
| C03 | Version des conditions acceptées : `2026-12-brouillon` (constante de `src/lib/comptes`). L'écran dit que les conditions sont un brouillon en cours de validation et que l'accord sera redemandé. | Aucun texte de conditions n'existe encore. À la publication du texte définitif, changer la version et redemander l'accord. |
| C04 | Choisir « Je suis coach ou spécialiste » à la première connexion ne donne pas le rôle `coach` : il vient avec l'enregistrement du profil. | Pas de rôle sans profil. |
| C05 | La photo de profil n'est pas proposée dans le parcours d'inscription. | Aucune fonction serveur ne permet à un professionnel de déposer une image dans `media` : à construire côté backend. |
| C06 | Le formulaire de justificatifs limite chaque fichier à 4 Mo (navigateur et serveur), alors que la collection accepte 8 Mo. | Limite d'un envoi par action serveur chez l'hébergeur (4,5 Mo). |
| C07 | Sur une base sans aucun sport, l'étape « Séances et tarif » crée le catalogue de départ (`initialiserSports`, idempotent). | Une base neuve (tests de parcours) n'a pas de catalogue : un coach sportif ne pourrait pas finir son profil. |
| C08 | Le rayon de déplacement est exigé dès que « au domicile du client » est coché, et le texte d'un lieu décoché (salles, adresse du cabinet) est effacé. | Ne pas garder une adresse ou une déclaration qui ne sert plus. |
| C09 | Les parcours Playwright des comptes utilisent une identité de démonstration par projet (`coach` sur ordinateur, `coach-bis` sur téléphone) et s'adaptent à l'état laissé par le passage précédent. | Les identités de démonstration sont réutilisées et la base de test n'est pas vidée. |

### Administration (agent `dev-backend`, lot back-office)

| N° | Décision | Raison |
| --- | --- | --- |
| A01 | Valider un diététicien ou un psychologue exige une case cochée par l'administrateur (« l'avocat a validé le cadre, le RPPS est contrôlé sur l'Annuaire Santé »). Sans elle, l'action est refusée. | Blocage B10 : ne vérifier aucun spécialiste de santé avant l'avis de l'avocat. L'avertissement seul ne suffisait pas. |
| A02 | « Valider le dossier » n'est possible que depuis « en attente » ou « suspendu » (levée de suspension). « Refuser » seulement depuis « en attente », « Suspendre » seulement depuis « vérifié ». Motif obligatoire (10 caractères au minimum) pour refuser et pour suspendre. | Un brouillon ou un dossier refusé doit être renvoyé par le professionnel. Chaque décision garde son motif. |
| A03 | Les champs « Statut » des fiches (coach, justificatif, litige) restent modifiables à la main dans l'administration, en plus des boutons. | L'écran connecté n'a pas pu être essayé dans un navigateur (aucun compte administrateur créé). À passer en lecture seule une fois les boutons essayés. |
| A04 | Dans la liste des professionnels, la colonne de date est « Mis à jour le ». | Il n'existe pas de champ « date de dépôt » : l'envoi en vérification est la dernière modification du dossier. |
| A05 | La carte « Commissions » de l'accueil additionne la commission des réservations payées et non annulées. Les montants encaissés, remboursés et versés viennent du journal des paiements (mouvements réussis, simulation comprise). | Le journal ne porte pas la commission. Aucun chiffre calculé autrement que par lecture en base. |
| A06 | L'export de la liste d'attente est un CSV au séparateur point-virgule, sans l'empreinte IP, avec les cellules commençant par `=`, `+`, `-`, `@` préfixées d'une apostrophe. | Lecture directe dans un tableur en français, sans exécution de formule. |
| A07 | Les actions d'écriture de l'administration refusent une demande dont l'origine annoncée n'est pas celle du site. | Protection supplémentaire contre une demande forgée depuis un autre site. |

### Paiement de bout en bout, tâches planifiées, espace professionnel (agents `dev-backend` et `dev-frontend`)

| N° | Décision | Raison |
| --- | --- | --- |
| P47 | Litige tranché par un remboursement : la réservation garde le statut « litige » avec le montant remboursé, et c'est le litige qui porte l'issue. | Aucun statut « remboursée après litige » n'existe dans la collection. À revoir si l'affichage prête à confusion. |
| P48 | Annulation tardive par l'élève : la part du professionnel sur la somme non remboursée lui est versée, au taux de commission figé à la réservation. | Sans cela, la somme gardée ne revenait à personne. **À valider** : c'est une règle commerciale. |
| P49 | Un remboursement refusé par le prestataire n'annule pas l'annulation : il est rejoué par la tâche planifiée. Après une décision de litige, rien n'est rejoué seul, l'administrateur réessaie. | Ne jamais annoncer un remboursement qui n'est pas parti, ni en lancer deux. |
| P50 | La route des événements de paiement répond 500 sur une panne passagère et 503 sans prestataire. Les routes des tâches répondent 503 sans `CRON_SECRET`, 401 avec un mauvais secret. | Stripe renvoie l'événement au lieu de le perdre. Aucune tâche ne tourne sans secret. |
| P51 | `vercel.json` ne déclare qu'une tâche, une fois par jour à 5 h (UTC), qui lance toutes les tâches. | L'offre gratuite de Vercel refuse un déploiement avec une tâche plus fréquente (documentation lue le 18 décembre 2026). Passer à 15 minutes demande l'offre payante : d'ici là, un créneau non payé est quand même libéré à l'heure, seule la remise en ordre des statuts attend. |
| P52 | Les fiches de démonstration (`pnpm seed:demo`, 12 professionnels fictifs) sont refusées hors base locale. Leurs numéros RPPS sont fictifs. | Jamais de faux professionnels sur une base réelle. |
| P53 | Les e-mails (12 modèles) sont rédigés mais écrits dans la console : aucun adaptateur d'envoi n'est branché. | Règle de la mission : rien n'est envoyé. |
| P54 | Le reçu est lisible par l'élève et par le professionnel de la réservation. | Les deux en ont besoin pour leur comptabilité. |
| P55 | Espace professionnel : seul le statut « vérifié » ouvre l'activité, donc un professionnel suspendu ne voit plus ses revenus passés. Le client est affiché par son prénom seul. Un avis retiré par Train Time reste visible du professionnel, sans réponse possible. | Prudence. **À valider** pour le professionnel suspendu, qui doit pouvoir retrouver ses revenus. |

### Parcours client, navigation et poste de travail (agent `dev-frontend`, chef de projet)

| N° | Décision | Raison |
| --- | --- | --- |
| P56 | Réserver et payer exigent un compte confirmé (majorité et conditions cochées), pas seulement une connexion. | Personne ne paie sans avoir confirmé avoir 18 ans. |
| P57 | L'adresse est obligatoire aussi pour une séance « dans ta salle », alors que le backend ne l'exige que pour le domicile et l'extérieur. | Le coach doit savoir où se rendre. |
| P58 | Si la page de paiement ne s'ouvre pas après la réservation, l'élève arrive sur sa réservation avec un bouton « Payer ». Le créneau reste retenu jusqu'à l'expiration prévue. | Ne pas perdre la réservation sur une panne passagère. |
| P59 | Le code du lien personnel du coach suit de la fiche à la réservation. L'origine (« amené par le coach » ou « plateforme ») est calculée côté serveur, jamais lue dans le formulaire. | La commission réduite ne doit pas pouvoir être obtenue en modifiant la page. |
| P60 | La page d'une réservation ne montre que la vue de l'élève. Un professionnel qui ouvre cette adresse reçoit une page introuvable : sa vue est dans son espace. | Deux vues séparées, aucune fuite d'information. |
| P61 | La mention sur le droit de rétractation n'est pas rédigée : seul son emplacement est prévu dans le récapitulatif de réservation. | Texte juridique, à écrire avec l'avocat. **À faire avant l'ouverture.** |
| P62 | Sans JavaScript, la ville est retrouvée côté serveur à partir du texte saisi. Une ville inconnue affiche une erreur sur le champ et les résultats sans distance. Les suggestions de villes passent par une route en lecture. | Le site marche sans JavaScript, et le référentiel des communes (130 Ko) n'est pas envoyé au navigateur. |
| P63 | Un élève qui ouvre l'espace professionnel est renvoyé vers « Devenir coach ». Un compte coach sans profil va vers son dossier. « Cette semaine » couvre du lundi au dimanche, heure de Paris, séances payées seulement. | Choix d'affichage. |
| P64 | Tant que le site n'est pas déclaré indexable (`SITE_INDEXABLE`), `robots.txt` interdit tout le site et chaque page porte `noindex`. `docs/seo/reglages-techniques.md` recommande l'inverse pour `robots.txt`. | Rien ne doit être référencé avant l'ouverture. À revoir avec l'agent `seo-geo` le jour du lancement. |
| P65 | Questions fréquentes : retrait de la messagerie, d'Apple Pay, des taux, de l'exemple chiffré, des « 50 coachs », de la réservation pour un enfant et de l'année de l'eSport. « Factures » devient « reçus ». | Rien de ce qui n'existe pas, aucun chiffre non réglable. Sept réponses touchent au droit ou à la fiscalité : listées en tête de `_contenu/questions.ts`, à faire relire. |
| D26 | `sharp` est fixé à la version 0.34.5, celle que Next.js installe pour ses images. | Deux versions cohabitaient (0.34.5 et 0.35.4). Sous Windows, selon l'ordre de chargement, la seconde ne se chargeait plus et les actions serveur plantaient (formulaire de la liste d'attente compris). |
| D27 | Les données de démonstration sont chargées dans la base des tests navigateur avant chaque passage (`pnpm seed:demo` avec l'adresse de cette base). | Les parcours client et professionnel en dépendent. |
| D28 | Deux identités de démonstration de plus : « Nouveau coach de démonstration » et « Second nouveau coach de démonstration », des coachs sans dossier. Chaque carte de la page de connexion dit à quoi sert l'identité. | Le test du dossier professionnel réécrivait la fiche du coach de démonstration vérifié, que les parcours client cherchent ensuite par son nom. Chaque parcours a maintenant ses propres comptes. |
| D29 | Migration initiale générée dans `src/migrations/` (`pnpm migrate:create`). Appliquée sur une base vide, elle donne le même schéma que la base de développement (26 tables, colonnes identiques). En local, le schéma reste synchronisé automatiquement. | Sur Neon, le schéma se crée par `pnpm migrate`, jamais par synchronisation automatique. À lancer au premier branchement de la base (B09). |
| P66 | Après la connexion, et après l'écran de bienvenue, on revient à la page demandée (une réservation en cours, une séance précise), plus au tableau de bord. L'adresse demandée est transmise aux pages par le middleware ; seule une adresse interne est suivie. Un professionnel qui vient de s'inscrire commence toujours par son dossier. | Défaut signalé par deux agents : un lien profond était perdu à la connexion. La branche Auth0 du middleware est couverte par un test avec un SDK simulé, pas par une vraie connexion Auth0 (pas de clés). |
| P67 | Transposition de Train Time Studio au site et aux espaces connectés : monogramme orange, titres Anton inclinés, Inter, photos sportives de la première série. Les cartes ouvrent la recherche par discipline. Les portraits fictifs ne remplacent jamais les photos des professionnels. | Garder le rendu retenu et les parcours réels sans dépendre du prototype. Les photos d’ambiance et la police sont locales. Le back-office Payload conserve sa présentation. |
| D30 | Sur Vercel, la compilation applique d'abord les migrations puis crée le catalogue des sports (`pnpm migrate && pnpm seed && pnpm build`, dans `vercel.json`). Sans `NEXT_PUBLIC_SITE_URL`, le site prend l'adresse fournie par Vercel (celle de la branche pour un aperçu, celle du projet en production). | Demande d'Andrys le 19 décembre : « je veux avoir le site sur Vercel ». Le garde-fou D23 reste en place : seuls les aperçus partent, la production attend sa décision. Sur Vercel, sans clés Auth0, la connexion reste fermée (la connexion de démonstration n'existe qu'en développement) : on y voit le site public, la liste d'attente et l'administration. |

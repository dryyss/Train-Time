# Plan de contenu

*Document de travail SEO. Rédigé le 18 décembre 2026. Les adresses, titres et textes sont des propositions pour les développeurs et le rédacteur.*

## 1. Règles communes à toutes les pages

- **Dire la vérité sur l'état du service.** Tant que Train Time n'est pas ouvert, chaque page le dit : bêta prévue en juin 2027, ouverture en Île-de-France prévue en septembre 2027, inscription sur la liste d'attente. Deux jeux de textes sont donc prévus : « avant ouverture » et « après ouverture ».
- **Prix et taux : jamais écrits en dur.** Les textes qui citent la commission (15 %, 5 %) lisent les réglages et précisent qu'il s'agit de propositions tant que le propriétaire ne les a pas confirmées.
- **Titre** : 50 à 60 caractères environ, unique par page. Le nom « Train Time » est ajouté par le modèle `%s | Train Time`, sauf sur l'accueil.
- **Description** : 140 à 160 caractères environ, unique, factuelle, au tutoiement. Google peut la réécrire.
- **Un seul h1 par page.** Les h1 sont affichés en capitales par le design (Archivo), mais écrits normalement dans le code.
- **Pas de tiret cadratin, pas de superlatif, pas de chiffre sans source.**
- **Domaine** : non choisi. Toutes les adresses absolues partent de la variable `NEXT_PUBLIC_SITE_URL`, notée `[DOMAINE]` ici.
- **Rien n'est publié sans l'accord du propriétaire.**

### État des données structurées chez Google (vérifié en ligne le 18 décembre 2026)

| Balisage | Constat | Décision proposée |
| --- | --- | --- |
| `Organization` | Pris en charge. Aucune propriété obligatoire. À placer sur l'accueil. Logo d'au moins 112 × 112 px, explorable | Oui, sur l'accueil |
| `WebSite` | Sert à indiquer le nom du site. `name` et `url` obligatoires, sur l'accueil uniquement, dans un seul bloc | Oui, sur l'accueil |
| `FAQPage` | **Google n'affiche plus les résultats enrichis de questions fréquentes depuis le 7 mai 2026**, et a retiré la documentation en juin 2026. Le type reste valide sur schema.org. Google indique qu'il n'y a rien à changer et qu'on peut le laisser ou le retirer | Oui, sur la seule page des questions fréquentes, à coût faible, **sans en attendre aucun affichage dans Google**. Pas sur l'accueil ni sur les pages locales |
| `ProfilePage` | Pris en charge, pour une page centrée sur une seule personne ou organisation liée au site. `mainEntity` et `name` obligatoires. Aucun affichage garanti | Oui, pour la fiche coach |
| `Service` | Absent de la galerie de Google : aucun résultat enrichi associé | Seulement imbriqué dans la fiche coach pour décrire l'offre, sans attente d'affichage |
| `BreadcrumbList` | Pris en charge | Oui, sur toutes les pages sauf l'accueil |
| `AggregateRating`, `Review` | Pris en charge, mais interdits ici tant qu'il n'y a pas de vrais avis | **Non.** À réétudier après les premiers avis réels, en relisant d'abord les règles de Google sur les avis publiés par le site lui-même |
| `SearchAction` (champ de recherche dans les résultats) | Fonction retirée par Google (information de mémoire, non revérifiée aujourd'hui) | Non |

Pour les moteurs à IA : Google indique qu'aucun balisage particulier n'est nécessaire pour apparaître dans ses réponses générées. Les données structurées servent à décrire les pages proprement, pas à obtenir une faveur.

## 2. Ordre de priorité

| Rang | Page | Adresse proposée | Quand |
| --- | --- | --- | --- |
| 1 | Accueil | `/` | Maintenant (site de liste d'attente) |
| 2 | Questions fréquentes | `/questions-frequentes` | Maintenant |
| 3 | Devenir coach | `/devenir-coach` | Maintenant |
| 4 | Comment ça marche | `/comment-ca-marche` | Maintenant si le temps le permet, sinon section de l'accueil |
| 5 | Programme Duo (présentation, « à venir ») | `/programme-duo` | Maintenant si le temps le permet |
| 6 | Pages légales | `/mentions-legales`, `/conditions-generales`, `/confidentialite` | Maintenant, sans travail SEO |
| 7 | Fiche coach | `/coachs/[slug]` | Dès le premier coach vérifié (bêta) |
| 8 | Recherche | `/coachs` | Avec les premiers coachs |
| 9 | Page sport | `/sports/[sport]` | Quand le seuil est atteint (voir `pages-locales.md`) |
| 10 | Page sport et ville | `/sports/[sport]/[ville]` | Quand le seuil est atteint |
| 11 | Articles | `/conseils/[slug]` | Après les pages ci-dessus |

## 3. Détail par page

### 3.1 Accueil `/`

| Élément | Avant ouverture | Après ouverture |
| --- | --- | --- |
| Titre | Train Time : trouve un coach sportif vérifié en Île-de-France | Identique |
| Description | Train Time met en relation élèves et coachs sportifs vérifiés, dans tous les sports. Ouverture en Île-de-France en septembre 2027. Rejoins la liste d'attente. | Trouve un coach sportif vérifié à Paris et en Île-de-France. Réserve ton créneau et paie en ligne : le coach est payé après la séance, sans frais ajoutés. |
| h1 | Le bon coach, au bon créneau, au bon endroit | Identique |

Contenu attendu : la promesse, les trois étapes (je trouve, je réserve, je m'entraîne), les lieux possibles, la vérification des coachs, le paiement protégé, un bloc coach avec lien vers `/devenir-coach`, le formulaire de liste d'attente, puis les 10 à 12 questions marquées d'une étoile dans `questions-reponses.md`, avec un lien vers la page complète.

À ne pas mettre : compteurs (« X coachs », « X séances »), avis, logos de partenaires, notes. Le service n'est pas lancé.

Données structurées : `Organization` et `WebSite` dans un seul bloc `@graph`. Pas de `FAQPage` ici (les mêmes questions sont balisées une seule fois, sur la page dédiée).

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "[DOMAINE]/#organisation",
      "name": "Train Time",
      "url": "[DOMAINE]/",
      "logo": "[DOMAINE]/logo/logo-icon.png",
      "description": "Plateforme de mise en relation entre élèves et coachs sportifs vérifiés. Ouverture prévue en Île-de-France en septembre 2027."
    },
    {
      "@type": "WebSite",
      "@id": "[DOMAINE]/#site",
      "name": "Train Time",
      "url": "[DOMAINE]/",
      "inLanguage": "fr-FR",
      "publisher": { "@id": "[DOMAINE]/#organisation" }
    }
  ]
}
```

Ne pas ajouter tant que ce n'est pas réel : `legalName`, `address`, `telephone`, `sameAs` (la société n'est pas créée et aucun compte social n'est confirmé), `foundingDate`.

### 3.2 Questions fréquentes `/questions-frequentes`

| Élément | Proposition |
| --- | --- |
| Titre | Questions fréquentes : coachs, prix, paiement, ouverture |
| Description | Prix, vérification des coachs, lieux de séance, paiement, date d'ouverture : les réponses courtes aux questions des élèves et des coachs sur Train Time. |
| h1 | Questions fréquentes |

Contenu : toutes les questions de `questions-reponses.md`, en deux groupes (« Tu cherches un coach », « Tu es coach »), chaque question en titre h3 sous un h2 de groupe. Les réponses sont dans le HTML dès le chargement (pas chargées au clic). Une ancre par question pour pouvoir pointer dessus.

Données structurées : `FAQPage` + `BreadcrumbList`. Le texte balisé doit être exactement le texte visible. Généré à partir de la même source que l'affichage, jamais recopié à la main.

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Quand est-ce que Train Time ouvre ?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "(texte exact de la réponse affichée)"
      }
    }
  ]
}
```

### 3.3 Devenir coach `/devenir-coach`

| Élément | Avant ouverture | Après ouverture |
| --- | --- | --- |
| Titre | Devenir coach sur Train Time : clients, agenda, paiement | Identique |
| Description | Coach sportif diplômé en Île-de-France ? Fixe ton prix, reçois des réservations payées en ligne, gère ton agenda. Bêta en juin 2027 : rejoins la liste d'attente. | Coach sportif diplômé ? Fixe ton prix, reçois des réservations payées en ligne et gère ton agenda et tes factures au même endroit. Inscris-toi sur Train Time. |
| h1 | Des clients, un agenda, un paiement protégé | Identique |

Contenu : ce que le coach obtient (page publique, agenda, encaissement, factures), ce qu'il paie (commission lue dans les réglages, présentée comme proposition), l'exemple chiffré des documents (séance à 45 €), les pièces demandées (diplôme, carte professionnelle, assurance), le paiement après la séance, les questions du groupe « coachs », le formulaire de liste d'attente coach.

À ne pas promettre : un nombre de clients, un revenu, une date ferme, les outils prévus plus tard (fichier clients, statistiques, offre Coach Pro).

Données structurées : `WebPage` + `BreadcrumbList`. Pas de `FAQPage` (déjà sur la page dédiée).

### 3.4 Comment ça marche `/comment-ca-marche`

| Élément | Proposition |
| --- | --- |
| Titre | Comment ça marche : trouver, réserver, s'entraîner |
| Description | Tu cherches un coach par sport, ville et lieu, tu réserves un créneau, tu paies en ligne. Le coach est payé après la séance. Le fonctionnement de Train Time en trois étapes. |
| h1 | Je trouve, je réserve, je m'entraîne |

Contenu : les trois étapes, les lieux (à domicile, en extérieur, en visio, selon ce que le coach déclare ; salles partenaires présentées comme un projet), le cas de la salle de sport du client (jamais promise), la vérification, l'annulation (trois niveaux), les avis réservés aux séances payées.

Données structurées : `WebPage` + `BreadcrumbList`. Pas de `HowTo` (résultat enrichi retiré par Google en 2023, information de mémoire, non revérifiée aujourd'hui).

### 3.5 Programme Duo `/programme-duo`

| Élément | Proposition |
| --- | --- |
| Titre | Programme Duo : sport et nutrition, à venir |
| Description | Un coach sportif et un professionnel de la nutrition autour du même client : le Programme Duo de Train Time est en préparation. Découvre le principe. |
| h1 | Programme Duo |

Contenu : le principe, clairement marqué « à venir », sans prix ni date. Les règles (aucune somme entre le coach et le professionnel de la nutrition, accord du client pour le partage du suivi) sont à valider par un avocat : le dire. Aucune promesse de résultat sur la santé ou le poids.

Données structurées : `WebPage` + `BreadcrumbList`.

### 3.6 Pages légales

Aucun travail de mots-clés. Titres simples (« Mentions légales », « Conditions générales », « Politique de confidentialité »). Tant que ces textes sont des brouillons « à valider par un avocat », proposition : les laisser accessibles mais en `noindex`, et les sortir du plan du site. À repasser en indexable après validation.

### 3.7 Fiche coach `/coachs/[slug]`

Condition : la page n'existe et n'est indexable que pour un coach vérifié (diplôme et carte professionnelle contrôlés), publié, non suspendu. Sinon : 404.

| Élément | Modèle |
| --- | --- |
| Titre | [Prénom Nom], coach de [sport] à [ville] |
| Description | [Prénom], coach de [sport] vérifié, intervient à [ville] : [lieux déclarés]. Séance à partir de [prix] €. Diplôme et carte professionnelle contrôlés par Train Time. |
| h1 | [Prénom Nom] (avec, juste dessous, « Coach de [sport] à [ville] ») |

Contenu : présentation rédigée par le coach, diplômes vérifiés, disciplines, publics acceptés, langues, lieux déclarés et zone d'intervention, prix, politique d'annulation, créneaux, lien de réservation. Avis : seulement les vrais, quand il y en aura. Tant qu'il n'y en a pas, un texte simple (« Pas encore d'avis : les avis sont réservés aux élèves qui ont payé une séance »), sans étoiles vides.

Vie privée : jamais d'adresse postale, de téléphone ni d'e-mail sur la page ou dans les données structurées. Seulement ce que le coach a choisi de rendre public.

Données structurées : `ProfilePage` dont l'entité principale est une `Person`. L'offre est décrite par un `Service` imbriqué. `BreadcrumbList` en plus.

```json
{
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "dateCreated": "[date de publication du profil]",
  "dateModified": "[date de dernière modification par le coach]",
  "mainEntity": {
    "@type": "Person",
    "@id": "[DOMAINE]/coachs/[slug]#coach",
    "name": "[Prénom Nom]",
    "description": "[présentation du coach]",
    "image": "[DOMAINE]/[photo]",
    "jobTitle": "Coach de [sport]",
    "knowsLanguage": ["fr"],
    "url": "[DOMAINE]/coachs/[slug]",
    "makesOffer": {
      "@type": "Offer",
      "price": "[prix de la séance]",
      "priceCurrency": "EUR",
      "itemOffered": {
        "@type": "Service",
        "name": "Séance de [sport]",
        "serviceType": "[sport]",
        "areaServed": "[ville ou arrondissement déclaré]"
      }
    }
  }
}
```

Interdits tant qu'il n'y a pas de vrais avis : `aggregateRating`, `review`, `interactionStatistic` inventé. Le prix vient de la fiche, jamais d'une constante.

### 3.8 Recherche `/coachs`

| Élément | Proposition |
| --- | --- |
| Titre | Trouver un coach sportif vérifié |
| Description | Cherche un coach par sport, ville et lieu de séance. Tous les coachs affichés ont un diplôme et une carte professionnelle vérifiés. |
| h1 | Trouve ton coach |

Indexation : seule l'adresse sans paramètre est indexable, et seulement quand il y a des coachs à afficher. Toute adresse avec filtres, tri ou page est canonisée vers l'adresse propre. Avant l'arrivée des coachs : page absente ou en `noindex`.

Données structurées : `CollectionPage` + `BreadcrumbList`.

### 3.9 Page sport `/sports/[sport]`

Condition : seuil de coachs vérifiés atteint (voir `pages-locales.md`).

| Élément | Modèle |
| --- | --- |
| Titre | Coach de [sport] à Paris et en Île-de-France |
| Description | [n] coachs de [sport] vérifiés à Paris et en Île-de-France. Compare les prix et les lieux de séance, réserve ton créneau et paie en ligne, sans frais ajoutés. |
| h1 | Coachs de [sport] en Île-de-France |

`[n]` est calculé à chaque génération. La mention « Paris et Île-de-France » n'est gardée que si des coachs couvrent réellement ces zones.

Données structurées : `CollectionPage` + `ItemList` (adresses des fiches) + `BreadcrumbList`.

### 3.10 Page sport et ville `/sports/[sport]/[ville]`

Condition : seuil atteint pour ce sport dans cette ville. Toutes les règles sont dans `pages-locales.md`.

| Élément | Modèle |
| --- | --- |
| Titre | Coach de [sport] à [ville] : coachs vérifiés |
| Description | [n] coachs de [sport] vérifiés interviennent à [ville] : [lieux réellement proposés]. Séances de [prix min] à [prix max] €. Réserve et paie en ligne. |
| h1 | Coachs de [sport] à [ville] |

Pour les arrondissements : « Paris 11e » dans le titre et le h1, et le code postal cité une fois dans le texte.

Données structurées : `CollectionPage` + `ItemList` + `BreadcrumbList`. Pas de `LocalBusiness`, pas de note.

### 3.11 Articles `/conseils/[slug]`

Règles : un article répond à une vraie question, cite ses sources avec leur date, ne donne aucun conseil médical, ne promet rien que le produit ne fait pas. Les sujets juridiques ou fiscaux sont relus avant publication. L'auteur affiché est une personne réelle qui a donné son accord, sinon « L'équipe Train Time ». Données structurées : `Article` (titre, dates de publication et de modification, auteur, image) + `BreadcrumbList`.

| Rang | Sujet | Titre proposé | Intention | Remarque |
| --- | --- | --- | --- | --- |
| 1 | Prix | Combien coûte un coach sportif à Paris ? | PRIX | Avant le lancement : uniquement des sources publiques citées et datées. Après : la fourchette réelle des prix affichés sur Train Time |
| 2 | Confiance | Comment vérifier le diplôme et la carte professionnelle d'un coach | CONFIANCE | À écrire à partir des sources officielles (ministère des Sports), à vérifier |
| 3 | Lieu | Coach à domicile, en extérieur ou en visio : comment choisir | LIEU | Sans promesse de salle |
| 4 | Lieu | Peut-on venir avec son coach dans sa salle de sport ? | LIEU | Réponse honnête : cela dépend de la salle, et beaucoup refusent |
| 5 | Coachs | Coach indépendant : comment trouver ses premiers clients | DEVENIR | Conseils généraux, sans chiffres inventés |
| 6 | Coachs | Diplômes et carte professionnelle : ce qu'il faut pour coacher contre rémunération | DEVENIR | Sujet réglementaire : sources officielles et relecture obligatoires |
| 7 | Choix | Comment choisir son coach : les questions à poser avant la première séance | TROUVER | |
| 8 | Sport | Un guide par discipline de lancement (première séance, matériel, fréquence) | TROUVER | Seulement pour les disciplines retenues, idéalement avec un coach vérifié comme relecteur |

À ne pas écrire pour l'instant : articles sur le coach IA, l'eSport, le crédit d'impôt, les comparatifs avec des concurrents nommés.

## 4. Liens entre les pages

- L'accueil pointe vers : questions fréquentes, devenir coach, comment ça marche, puis (quand elles existent) les pages sport indexables.
- Chaque page sport pointe vers ses pages ville indexables et vers les fiches des coachs.
- Chaque fiche coach pointe vers ses pages sport et sport et ville, si elles sont indexables.
- Le pied de page ne liste que des pages qui existent réellement. Pas de liste de villes « pour le référencement ».
- Les articles pointent vers la page sport ou la question fréquente qui correspond.

## 5. Ce qui reste à décider par le propriétaire

1. Le nom de domaine (et la forme avec ou sans `www`).
2. Les adresses proposées ici (`/coachs`, `/sports`, `/conseils`), à valider avec l'architecte.
3. Le maintien du balisage `FAQPage` malgré l'arrêt de l'affichage par Google.
4. L'indexation ou non des pages légales tant qu'elles sont des brouillons.
5. La signature des articles.

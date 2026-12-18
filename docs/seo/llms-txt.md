# Fichier `llms.txt` : contenu proposé et note d'honnêteté

*Document de travail SEO et GEO. Rédigé le 18 décembre 2026.*

## 1. Ce que c'est

`llms.txt` est une proposition de format (site llmstxt.org) : un fichier Markdown placé à la racine du site, qui résume le site et liste les pages utiles pour un modèle de langage. Ce n'est pas un standard officiel du web, et aucun moteur n'est tenu de le lire.

Format relevé sur llmstxt.org le 18 décembre 2026 (la page se présente comme la version 2.1 de la proposition) :

1. Un titre de niveau 1 avec le nom du site. C'est le seul élément obligatoire.
2. Un résumé court, en citation (`>`).
3. Une ligne facultative `Base URL: https://…/` pour résoudre les liens relatifs.
4. Des paragraphes ou des listes de détail, sans titre de niveau 1 ou 2.
5. Des sections de niveau 2, chacune avec une liste de liens au format `- [nom](adresse): note`.

Point non confirmé : la première version de la proposition (2024) donnait un sens particulier à une section nommée « Optional » (liens que l'on peut ignorer). La lecture faite aujourd'hui n'a pas retrouvé cette règle. Par prudence, le fichier proposé n'utilise pas de section de ce nom.

## 2. Règles pour Train Time

- Le fichier dit la même chose que le site : service pas encore ouvert, dates en objectifs, prix en propositions, coach IA et eSport à venir.
- Il ne liste que des pages qui existent réellement et qui sont indexables. Pas de lien vers une page à venir.
- Aucun chiffre de coachs, aucun avis, aucun partenaire.
- Les faits repris viennent de `questions-reponses.md`. Quand une réponse change, le fichier change le même jour.
- Le domaine n'est pas choisi : `[DOMAINE]` est remplacé à la génération par `NEXT_PUBLIC_SITE_URL`. Le plus simple est une route `app/llms.txt/route.ts` qui renvoie du texte en UTF-8, plutôt qu'un fichier figé dans `public/`.
- Les taux (15 %, 5 %) sont lus dans les réglages, comme partout ailleurs.
- En dehors de la production, le fichier peut exister, mais le site entier est en `noindex` (voir `reglages-techniques.md`).

## 3. Contenu proposé : version avant ouverture

```markdown
# Train Time

> Train Time est une plateforme française de mise en relation entre des élèves et des coachs sportifs vérifiés, dans tous les sports. L'élève réserve un créneau et paie en ligne, le coach fixe son prix et il est payé après la séance. Le service n'est pas encore ouvert : bêta prévue en juin 2027, ouverture au public en Île-de-France prévue en septembre 2027.

Base URL: [DOMAINE]/

Faits utiles, à jour au [date de mise à jour] :

- État : service en préparation. Une liste d'attente est ouverte pour les élèves et pour les coachs. Aucune séance n'est réservable aujourd'hui.
- Dates : bêta prévue en juin 2027, ouverture en Île-de-France prévue en septembre 2027. Ce sont des objectifs, pas des engagements.
- Zone : Paris et petite couronne d'abord, puis le reste de l'Île-de-France.
- Vérification : un coach n'est visible qu'après contrôle de son diplôme et de sa carte professionnelle. Son attestation d'assurance est aussi contrôlée.
- Prix : chaque coach fixe son prix. L'élève ne paie aucun frais ajouté : le prix affiché est le prix payé.
- Commission (proposition, à confirmer) : 15 % du prix de la séance, à la charge du coach, ou 5 % quand le coach amène son propre client avec son lien de réservation.
- Paiement : en ligne à la réservation. L'argent reste bloqué jusqu'à la séance et le coach est payé après.
- Lieux : à domicile, en extérieur ou en visio, selon ce que chaque coach déclare. Une séance dans la salle de sport du client n'est possible que si le coach l'a déclarée. Le réseau de salles partenaires est en projet.
- Avis : réservés aux élèves qui ont payé une séance sur la plateforme. Il n'y a aucun avis pour l'instant.
- Comptes : réservés aux personnes majeures au lancement. Un parent peut réserver pour son enfant.
- À venir, pas encore disponibles : coach IA par abonnement, espace pour les spécialistes (nutrition, préparation mentale), Programme Duo, applications mobiles, Train Time eSport.

## Pages principales

- [Accueil](/): présentation du service et inscription sur la liste d'attente
- [Questions fréquentes](/questions-frequentes): réponses courtes sur les prix, la vérification des coachs, le paiement, les lieux et les dates
- [Comment ça marche](/comment-ca-marche): trouver un coach, réserver, s'entraîner

## Pour les coachs

- [Devenir coach](/devenir-coach): conditions pour être référencé, commission proposée, outils fournis, liste d'attente coach

## Informations légales

- [Mentions légales](/mentions-legales): éditeur du site et contact
```

Notes sur cette version :

- Retirer la ligne « Comment ça marche » si la page n'existe pas. Même chose pour les mentions légales tant qu'elles sont en `noindex`.
- `[date de mise à jour]` est la date réelle de dernière modification des faits, pas la date du jour.

## 4. Ce qui change après l'ouverture

À ajouter seulement quand c'est vrai :

- Dans le résumé : remplacer « n'est pas encore ouvert » par l'état réel et la zone réellement couverte.
- Une section `## Trouver un coach` avec la page de recherche et les pages sport indexables (seulement celles qui passent le seuil de `pages-locales.md`). Pas la liste de toutes les fiches coach : le plan du site sert à cela.
- Une section `## Conseils` avec les articles publiés.
- Les prix et les taux confirmés, sans la mention « proposition ».

À ne jamais ajouter : un nombre de coachs ou de séances écrit à la main, une note moyenne, des avis, des fonctions qui ne sont pas livrées.

## 5. Versions Markdown des pages

La proposition recommande aussi une version Markdown de chaque page utile (même adresse avec `.md`). Proposition : ne pas le faire au départ. Si on le fait plus tard, commencer par la seule page des questions fréquentes, générée depuis la même source que la page HTML, pour ne pas entretenir deux textes.

## 6. Ce qu'on sait et ce qu'on ne sait pas de l'effet réel

Aucune promesse ne peut être faite. État des connaissances au 18 décembre 2026 :

**Ce qu'on sait**

- Google dit ne pas l'utiliser. Sa documentation sur les fonctions d'IA de la recherche indique qu'il n'est pas nécessaire de créer de nouveaux fichiers lisibles par les machines, de fichiers texte pour l'IA, de balisage ou de Markdown pour apparaître dans Google, que Google ne s'en sert pas, et que ces fichiers ne nuisent ni n'aident à la visibilité. (Page lue le 18 décembre 2026 : developers.google.com/search/docs/appearance/ai-features.)
- Le fichier est très peu lu en pratique. Une étude d'Ahrefs publiée le 15 juin 2026, sur les journaux de 137 000 domaines, relève que 97 % des fichiers `llms.txt` valides n'ont reçu aucune requête en mai 2026. Parmi les requêtes observées, les robots d'IA sont minoritaires, derrière les outils d'audit SEO. Les auteurs précisent qu'une requête ne prouve pas que le fichier a été utilisé. (Page lue le 18 décembre 2026 : ahrefs.com/blog/llmstxt-study.)
- Le site llmstxt.org indique que des éditeurs de modèles publient un `llms.txt` pour leur propre documentation destinée aux développeurs. Cela montre un usage pour la documentation technique, pas pour la recherche grand public.

**Ce qu'on ne sait pas**

- Si un moteur à IA (ChatGPT, Claude, Perplexity, Gemini ou un autre) lit ce fichier pour composer ses réponses au grand public. Aucune confirmation officielle n'a été trouvée lors de la recherche du 18 décembre 2026.
- Si sa présence change le nombre de citations ou le trafic. Aucune mesure fiable n'a été trouvée.
- Si cela changera d'ici l'ouverture de septembre 2027.

**Conclusion pratique**

- Le coût est faible (un petit fichier généré), le risque est nul si le contenu est exact, le gain est incertain. On le fait, sans y passer de temps et sans rien en attendre.
- Ce qui compte vraiment pour être cité : des pages indexables, rapides, avec des réponses courtes, factuelles et visibles dans le HTML (la page des questions fréquentes), des informations cohérentes d'une page à l'autre, et un `robots.txt` qui ne bloque pas les robots que l'on veut laisser passer.
- À mesurer une fois en ligne : les requêtes sur `/llms.txt` dans les journaux du serveur. Si personne ne le lit après six mois, ne pas y investir davantage.

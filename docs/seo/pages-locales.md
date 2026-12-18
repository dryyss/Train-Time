# Règles des pages locales

*Document de travail SEO. Rédigé le 18 décembre 2026. Les seuils sont des propositions, à valider par le propriétaire.*

## 1. La règle absolue

> Une page locale n'est créée et indexée que lorsqu'il y a de vrais coachs vérifiés à y afficher.

Conséquences directes :

- Avant l'arrivée des premiers coachs vérifiés, **il n'existe aucune page locale**, ni page sport, ni page ville.
- On ne crée jamais une page « coach yoga à Montreuil » parce que le mot-clé existe. On la crée parce que des coachs de yoga vérifiés interviennent à Montreuil.
- Aucune page vide, aucune page « bientôt disponible » indexée, aucun coach fictif, aucun texte de remplissage.

## 2. Les types de pages concernés

| Type | Adresse proposée | Exemple |
| --- | --- | --- |
| Page sport | `/sports/[sport]` | `/sports/yoga` |
| Page sport et ville | `/sports/[sport]/[ville]` | `/sports/yoga/paris-11` |
| Page ville (tous sports), en option, plus tard | `/villes/[ville]` | `/villes/boulogne-billancourt` |

Les mêmes règles s'appliquent aux trois types. Les adresses sont une proposition à aligner avec l'architecte. La fiche d'un coach (`/coachs/[slug]`) n'est pas une page locale : elle suit ses propres règles (voir `plan-de-contenu.md`).

## 3. Quel coach compte

Un coach est compté sur une page locale si toutes ces conditions sont vraies :

1. Son diplôme et sa carte professionnelle ont été vérifiés (badge « certifié »).
2. Son profil est publié et son compte n'est ni suspendu ni supprimé.
3. Il a déclaré la discipline de la page.
4. Pour une page avec ville : il a déclaré intervenir dans cette commune ou cet arrondissement (à domicile, en extérieur, ou dans un lieu qu'il a déclaré). Un coach qui ne propose que la visio ne compte pour aucune ville.
5. Ce n'est pas un compte de test ou de démonstration. Les données de démonstration ne doivent jamais exister en production.

Pour la page « Paris » d'un sport, on compte les coachs qui couvrent au moins un arrondissement.

Choix de simplicité : la disponibilité dans l'agenda n'entre pas dans le calcul. Un coach en congé reste compté, ce qui évite qu'une page change d'état à chaque période de vacances. À revoir si des pages affichent durablement des coachs sans créneaux.

## 4. Le seuil proposé

| Nombre de coachs comptés | État de la page | Indexation | Plan du site | Liens internes vers la page |
| --- | --- | --- | --- | --- |
| 0 | Absente : réponse 404 | Sans objet | Non | Non |
| 1 ou 2 | Affichée pour l'utilisateur | `noindex, follow` | Non | Non (accessible par la recherche interne seulement) |
| 3 ou plus | Affichée | Indexable | Oui | Oui |

Pourquoi 3 : c'est une proposition, pas un chiffre mesuré.

- Avec un seul coach, la page locale est un double de sa fiche, sans valeur ajoutée.
- Le business plan demande que « chaque recherche renvoie plusieurs coachs ». À partir de trois, l'élève peut réellement comparer.
- Un seuil bas reste atteignable pendant la bêta. Il pourra être relevé quand la densité augmente.

Le seuil doit être **un réglage** (une seule valeur, modifiable sans toucher au code des pages), comme les prix et les commissions.

## 5. Une seule fonction pour tout décider

Pour éviter les incohérences, une seule fonction calcule l'état d'une page à partir du nombre de coachs comptés. Elle est utilisée partout :

| Endroit | Usage |
| --- | --- |
| La page elle-même | 0 coach : `notFound()`. Sinon, affichage |
| `generateMetadata` de la page | 1 ou 2 coachs : `robots: { index: false, follow: true }`. 3 ou plus : indexable |
| `sitemap.ts` | N'inclut que les pages à l'état « indexable » |
| Les liens internes (accueil, pages sport, fiches coach, pied de page) | Ne pointent que vers des pages à l'état « indexable » |

Signature indicative : `etatPageLocale(nombreDeCoachs, seuil) → 'absente' | 'noindex' | 'indexable'`. Elle doit être couverte par un test unitaire sur les trois cas.

## 6. Gestion du `noindex`

- Le `noindex` passe par la balise meta robots, générée par `generateMetadata`.
- **Ne jamais bloquer ces adresses dans `robots.txt`.** Si l'exploration est bloquée, Google ne voit pas le `noindex` et peut garder l'adresse indexée.
- `follow` reste actif pour que les liens vers les fiches des coachs soient suivis.
- Une page en `noindex` n'apparaît pas dans le plan du site et ne reçoit pas de lien interne.
- Une page en `noindex` garde une balise canonique vers elle-même. On ne la canonise pas vers une autre page : `noindex` et canonique vers une autre adresse sont deux signaux contradictoires.

## 7. Quand le nombre de coachs repasse sous le seuil

Version simple, sans état stocké (recommandée pour le MVP) :

| Situation | Ce qui se passe |
| --- | --- |
| La page passe de 3 à 2 ou 1 coach | Elle reste accessible et utile aux visiteurs. Elle passe en `noindex, follow`, sort du plan du site, et les liens internes vers elle disparaissent. Google la retire de son index à son prochain passage |
| La page passe à 0 coach | Elle renvoie une vraie réponse 404. Pas de page vide, pas de message « aucun coach pour le moment » indexable, pas de redirection vers l'accueil (une redirection vers une page sans rapport est traitée comme une fausse 404) |
| Le seuil est de nouveau atteint | La page redevient indexable et revient dans le plan du site automatiquement |

Ce qu'on ne fait pas :

- Garder la page indexée « pour ne pas perdre la position » alors qu'elle n'a plus assez de coachs.
- Remplir la page avec des coachs d'autres villes ou d'autres sports pour atteindre le seuil. On peut en revanche proposer, sous la liste, un lien vers la page sport ou vers une commune voisine indexable.
- Afficher des coachs non vérifiés, suspendus ou fictifs.

Risque connu : une page qui oscille autour du seuil (3, 2, 3, 2) change souvent d'état, ce qui peut ralentir son indexation. Si cela se voit dans Search Console, ajouter plus tard un délai de grâce (par exemple : ne passer en `noindex` qu'après 14 jours consécutifs sous le seuil). Cela demande de stocker une date, donc pas au MVP.

## 8. Le plan du site

- `sitemap.ts` interroge la base et n'ajoute que : les pages fixes indexables, les fiches des coachs vérifiés et publiés, les pages locales à l'état « indexable ».
- `lastModified` reflète un vrai changement : dernière modification de la liste des coachs de la page (ajout, retrait, changement de prix), pas la date du jour.
- Aucune adresse avec paramètres (`?prix=`, `?tri=`, `?page=`) dans le plan du site.
- Pas besoin de `priority` ni de `changefreq`.

## 9. Les adresses

- Tout en minuscules, sans accent, mots séparés par un trait d'union : `/sports/course-a-pied/saint-maur-des-fosses`.
- Sport : le slug vient du catalogue des disciplines (un slug par discipline, les synonymes pointent vers la même page).
- Ville : le slug vient d'une table de référence des communes, identifiées par leur code Insee, pas d'un texte saisi librement. Cela évite les doublons (« St-Denis », « Saint Denis »).
- Arrondissements de Paris : `paris-1` à `paris-20`. `paris` désigne la ville entière.
- Homonymes : sans objet tant que le service se limite à l'Île-de-France. Avant d'ouvrir d'autres régions, prévoir d'ajouter le département au slug des communes homonymes.
- Une adresse ne change plus une fois indexée. Si un slug doit changer, redirection permanente de l'ancienne vers la nouvelle.
- Filtres et tri (prix, lieu, langue, public, disponibilité) : en paramètres d'adresse, jamais indexés, canonique vers l'adresse sans paramètre. On ne crée pas de page par combinaison de filtres.
- Pas d'adresse par code postal, par quartier ou par parc au départ.

### Adresses postales et vie privée

- Aucune adresse postale de coach ou d'élève n'apparaît sur une page publique, dans les données structurées ou dans le plan du site. L'adresse d'une séance n'est partagée qu'après le paiement.
- Les pages affichent seulement la commune ou l'arrondissement et la zone d'intervention déclarée.

## 10. Le contenu unique

Chaque page locale doit apporter quelque chose que les autres n'ont pas. Ce contenu vient des **données réelles**, pas d'un texte où l'on remplace le nom de la ville.

| Bloc | Source | Règle |
| --- | --- | --- |
| Titre et h1 | Modèle + sport + ville | Voir `plan-de-contenu.md` |
| Phrase d'ouverture | Données | Nombre réel de coachs vérifiés affichés, discipline, commune. Exemple : « 4 coachs de yoga vérifiés interviennent à Paris 11e. » Le nombre est calculé, jamais écrit à la main |
| Liste des coachs | Fiches | Nom, photo, disciplines, lieux proposés, prix affiché, lien vers la fiche |
| Fourchette de prix | Prix réellement affichés par les coachs de la page | Du prix le plus bas au plus haut. Seulement à partir de 3 coachs. Pas de « prix moyen du marché » sans source |
| Lieux proposés | Déclarations des coachs | « À domicile », « en extérieur », « en visio », et les lieux extérieurs seulement si un coach les a déclarés |
| Publics et langues | Déclarations des coachs | Seulement ce qui est réellement proposé sur la page |
| Texte sur la discipline | Rédigé une fois par sport | 2 ou 3 phrases, identiques sur toutes les villes du même sport. C'est assumé : le contenu unique vient des autres blocs |
| Questions fréquentes | `questions-reponses.md` | 3 ou 4 questions au plus, en lien avec la page. Pas de balisage FAQPage ici |
| Liens voisins | Pages indexables | Arrondissements ou communes proches, autres sports dans la même ville, seulement si ces pages sont indexables |

Interdits : texte généré en masse par ville, superlatifs (« les meilleurs coachs de… »), faux avis, notes moyennes inventées, mention de salles ou d'enseignes non partenaires, promesse d'une séance dans la salle du client.

Tant qu'il n'y a pas de vrais avis : aucune note, aucune étoile, aucun compteur d'avis sur ces pages.

## 11. Données structurées des pages locales

- `CollectionPage` avec un `ItemList` dont chaque élément pointe vers l'adresse d'une fiche coach, plus un `BreadcrumbList` (Accueil, Sport, Ville).
- Pas de `LocalBusiness` : Train Time n'a pas d'établissement dans chaque ville, et les adresses des coachs ne sont pas publiques.
- Pas de `AggregateRating` ni de `Review`.
- Ce balisage aide à décrire la page. Il ne garantit aucun affichage particulier dans Google.

## 12. Avant le lancement et hors production

- Pendant la période de liste d'attente : aucune page locale. Les mots-clés locaux sont servis par l'accueil et les questions fréquentes, qui disent honnêtement que le service ouvre en Île-de-France en septembre 2027.
- Environnements de test et de prévisualisation : tout le site est en `noindex` (voir `reglages-techniques.md`). Les coachs de démonstration n'y créent donc aucune page indexable.
- Bêta (juin 2027) : les pages locales peuvent apparaître dès que le seuil est atteint avec de vrais coachs vérifiés.

## 13. Contrôles réguliers (une fois le site en ligne)

- Chaque mois dans Search Console : pages locales « explorées, actuellement non indexées », fausses 404, pages indexées alors qu'elles sont sous le seuil.
- Vérifier que le nombre de pages locales du plan du site correspond au nombre de pages à l'état « indexable » en base.
- Relire au hasard cinq pages locales : le nombre de coachs affiché, la fourchette de prix et les lieux doivent correspondre aux fiches.

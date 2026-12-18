# Réglages techniques SEO : liste de contrôle pour les développeurs

*Document de travail SEO. Rédigé le 18 décembre 2026 pour Next.js 15 (App Router). Chaque ligne est une case à cocher.*

## 0. Deux réglages avant tout

- [ ] `NEXT_PUBLIC_SITE_URL` : adresse publique du site, sans barre finale. Le domaine n'est pas encore choisi : aucune adresse en dur dans le code. À ajouter dans `.env.example`, sans valeur.
- [ ] `SITE_INDEXABLE` : vaut `true` seulement en production, et seulement quand le propriétaire a donné son accord. Par défaut, absente ou `false` : **tout le site est en `noindex`**. Cela protège les environnements de test, les prévisualisations et les données de démonstration. À ajouter dans `.env.example`.
- [ ] Une seule fonction lit ces deux variables (par exemple `src/lib/seo/site.ts`). Elle est utilisée par les métadonnées, `sitemap.ts`, `robots.ts`, les données structurées et `llms.txt`.

## 1. Métadonnées (`app/layout.tsx` et pages)

- [ ] `<html lang="fr">`.
- [ ] Dans le layout public racine : `metadataBase: new URL(NEXT_PUBLIC_SITE_URL)`.
- [ ] `title: { default: 'Train Time : trouve un coach sportif vérifié en Île-de-France', template: '%s | Train Time' }`.
- [ ] `description` par défaut, puis une description unique par page.
- [ ] `openGraph` : `siteName: 'Train Time'`, `locale: 'fr_FR'`, `type: 'website'`. `twitter: { card: 'summary_large_image' }`.
- [ ] `robots` : si `SITE_INDEXABLE` n'est pas `true`, `{ index: false, follow: false }` pour tout le site.
- [ ] Chaque page publique exporte `metadata` ou `generateMetadata` avec son titre, sa description et `alternates: { canonical: '/son-chemin' }`. Les textes sont dans `plan-de-contenu.md`.
- [ ] Pages dynamiques : `params` est une promesse en Next.js 15, à attendre dans `generateMetadata`.
- [ ] Toujours en `noindex` : espace élève, espace coach, connexion, réservation, paiement, messagerie, résultats avec filtres, administration Payload.
- [ ] Vérification Search Console : prévoir `verification: { google: process.env.GOOGLE_SITE_VERIFICATION }`. La création du compte Search Console revient au propriétaire.
- [ ] Une seule langue : pas de balises `hreflang`.

## 2. Balises canoniques et adresses

- [ ] Chaque page indexable a une canonique vers elle-même, en adresse absolue (calculée par `metadataBase`).
- [ ] Les paramètres d'adresse (filtres, tri, page, suivi de campagne) ne changent jamais la canonique.
- [ ] Adresses en minuscules, sans accent, avec traits d'union, sans barre finale.
- [ ] Un seul hôte : choisir avec ou sans `www` quand le domaine sera connu, et rediriger l'autre de façon permanente.
- [ ] Une page absente renvoie un vrai statut 404 (`notFound()` et `app/not-found.tsx`). Jamais de page vide en statut 200, jamais de redirection vers l'accueil.
- [ ] Un slug qui change : redirection permanente de l'ancien vers le nouveau.

## 3. `app/sitemap.ts`

- [ ] Si `SITE_INDEXABLE` n'est pas `true` : renvoyer une liste vide.
- [ ] Contenu : pages fixes indexables, fiches des coachs vérifiés et publiés, pages sport et sport et ville à l'état « indexable » (fonction unique décrite dans `pages-locales.md`).
- [ ] Exclure : pages en `noindex`, pages privées, adresses avec paramètres, pages légales tant qu'elles sont des brouillons.
- [ ] `lastModified` vient d'une vraie date de modification (`updatedAt`). Si elle n'est pas connue, ne rien mettre plutôt que la date du jour.
- [ ] Pas de `priority` ni de `changeFrequency` : Google les ignore.
- [ ] Adresses absolues construites avec `NEXT_PUBLIC_SITE_URL`.
- [ ] Test : aucune adresse du plan du site ne répond autre chose que 200, et aucune ne porte `noindex`.

## 4. `app/robots.ts`

- [ ] Règle générale : `allow: '/'`, `disallow: ['/admin', '/api']`, et la ligne `sitemap: NEXT_PUBLIC_SITE_URL + '/sitemap.xml'`.
- [ ] **Ne pas bloquer dans `robots.txt` une page que l'on veut désindexer.** Le `noindex` passe par les métadonnées : si l'exploration est bloquée, le moteur ne voit pas la consigne.
- [ ] Hors production : on garde le même `robots.txt`, c'est le `noindex` global qui protège.
- [ ] Robots des moteurs à IA : par défaut, aucun blocage, puisque l'objectif est d'être cité. Si le propriétaire veut en bloquer, ajouter une règle par robot. Les noms exacts (par exemple GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended) sont à relire dans la documentation de chaque éditeur au moment de l'écrire : liste donnée de mémoire, non revérifiée.

## 5. Images de partage et icônes

- [ ] `app/opengraph-image.tsx` : image par défaut de 1200 × 630 px générée avec `ImageResponse` (`next/og`), avec `alt`, `size` et `contentType` exportés.
- [ ] Design : fond noir, logo, titre en Archivo, dégradé en trait ou en forme. **Pas de petit texte sur le dégradé.** Polices chargées depuis les fichiers locaux du projet, sans appel à un service extérieur.
- [ ] Texte de l'image : court, vrai, sans chiffre (pas de « X coachs »).
- [ ] Plus tard : `app/coachs/[slug]/opengraph-image.tsx` avec le nom, le sport et la ville du coach. Pas de note ni d'étoiles.
- [ ] `app/icon.png`, `app/apple-icon.png` à partir de `public/logo/logo-icon.png`. `app/manifest.ts` pour l'installation sur téléphone (nom, couleurs `#000000` et `#F4F3EF`, icônes).
- [ ] Vérifier que l'image de partage répond en 200 sans connexion.

## 6. Données structurées (JSON-LD)

- [ ] Un seul composant serveur `JsonLd` qui rend `<script type="application/ld+json">`, avec une balise `<script>` native (pas `next/script`).
- [ ] Sécurité : `JSON.stringify(donnees).replace(/</g, '\\u003c')`. Les textes saisis par les coachs passent par là. C'est la recommandation de la documentation Next.js (relue le 18 décembre 2026).
- [ ] Des fonctions pures construisent chaque objet (`organisation()`, `siteWeb()`, `pageFaq(questions)`, `profilCoach(coach)`, `filAriane(etapes)`), testées à l'unité.
- [ ] Accueil : `Organization` + `WebSite` dans un seul `@graph`. Questions fréquentes : `FAQPage`. Fiche coach : `ProfilePage` avec `Person` et l'offre en `Service`. Listes : `CollectionPage` + `ItemList`. Partout sauf l'accueil : `BreadcrumbList`. Les modèles sont dans `plan-de-contenu.md`.
- [ ] Toutes les adresses sont absolues. Le logo fait au moins 112 × 112 px et est explorable.
- [ ] Le contenu balisé est identique au contenu visible. `FAQPage` et la page lisent la même source.
- [ ] **Interdit tant qu'il n'y a pas de vrais avis : `aggregateRating`, `review`, `ratingValue`.** Ajouter un test qui échoue si l'une de ces clés apparaît dans un objet généré.
- [ ] Aucune adresse postale, aucun téléphone, aucun e-mail de coach ou d'élève.
- [ ] Prix : lus dans les données du coach ou les réglages, jamais en constante.
- [ ] Ne pas ajouter `legalName`, `address`, `sameAs` tant que la société et les comptes sociaux n'existent pas.
- [ ] Contrôle manuel : validator.schema.org pour tous les types. Le test des résultats enrichis de Google ne couvre plus `FAQPage` (résultat enrichi arrêté en mai 2026).

## 7. `llms.txt`

- [ ] Route `app/llms.txt/route.ts` qui renvoie le texte de `llms-txt.md` (partie 3), en `text/plain; charset=utf-8`, avec `NEXT_PUBLIC_SITE_URL` injectée.
- [ ] Ne lister que des pages existantes et indexables.
- [ ] Les faits viennent de la même source que la page des questions fréquentes.

## 8. Performances

- [ ] Pages publiques en composants serveur, générées en statique ou régénérées à intervalle (`revalidate`). Pas de rendu côté client pour le contenu principal.
- [ ] Le texte important (réponses des questions fréquentes, présentation du coach, liste des coachs) est dans le HTML initial, pas chargé au clic ni après un appel côté client.
- [ ] Images : `next/image`, dimensions connues, attribut `sizes`, `priority` uniquement sur l'image principale visible au chargement.
- [ ] Polices : `next/font/local` avec Archivo et Inter hébergées dans le projet, seulement les graisses utilisées, `display: 'swap'`.
- [ ] Carte interactive : chargée à la demande (`dynamic`), jamais dans le chargement initial de la page.
- [ ] Aucun script tiers non indispensable sur les pages publiques. La mesure d'audience respecte le RGPD.
- [ ] Seuils « bons » des signaux web essentiels de Google à viser : LCP inférieur ou égal à 2,5 s, INP inférieur ou égal à 200 ms, CLS inférieur ou égal à 0,1. À mesurer avec Lighthouse en local, puis avec les données réelles une fois en ligne.

## 9. Accessibilité

- [ ] Un seul `h1` par page, puis des niveaux de titres sans saut.
- [ ] Lien « Aller au contenu » en premier élément focalisable. Repères `header`, `nav`, `main`, `footer`.
- [ ] Tout est utilisable au clavier. Focus toujours visible (contour bleu `#2388FA` prévu par le design).
- [ ] Boutons et liens d'action d'au moins 44 px de haut.
- [ ] Contraste du texte d'au moins 4,5 pour 1. Jamais de petit texte sur le dégradé.
- [ ] Texte alternatif sur les images porteuses de sens (photo du coach : son nom), `alt=""` sur les images décoratives.
- [ ] Formulaires : étiquette visible reliée à chaque champ, erreurs annoncées en texte, pas seulement par la couleur.
- [ ] Questions fréquentes : `<details>` et `<summary>`, ou boutons avec `aria-expanded`. Le texte reste dans le HTML.
- [ ] Respect de `prefers-reduced-motion`.

## 10. Vérifications à lancer

En local, serveur démarré (`pnpm dev` ou `pnpm build` puis `pnpm start`) :

```bash
curl -s http://localhost:3000/robots.txt
curl -s http://localhost:3000/sitemap.xml
curl -s http://localhost:3000/llms.txt
curl -s http://localhost:3000/ | grep -o '<link rel="canonical"[^>]*>'
curl -s http://localhost:3000/ | grep -o '<meta name="robots"[^>]*>'
curl -s http://localhost:3000/ | grep -c 'application/ld+json'
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/page-qui-n-existe-pas
```

Attendu : avec `SITE_INDEXABLE` absente, la balise robots contient `noindex` et le plan du site est vide. Avec `SITE_INDEXABLE=true`, la canonique est présente, le plan du site liste les pages fixes, la dernière commande renvoie `404`.

Tests automatiques à prévoir :

- [ ] Unitaires : constructeurs JSON-LD (aucune clé d'avis, adresses absolues), fonction d'état des pages locales (0, 1 à 2, 3 et plus), contenu du plan du site selon `SITE_INDEXABLE`.
- [ ] De bout en bout : chaque page publique a un seul `h1`, un titre, une description et une canonique.

## 11. Ce qui ne peut pas être fait par un agent

- Choisir et acheter le nom de domaine.
- Créer la propriété Search Console et y soumettre le plan du site.
- Passer `SITE_INDEXABLE` à `true` en production : décision du propriétaire.

## 12. Ce qui a été vérifié en ligne pour ce document

| Point | État |
| --- | --- |
| Rendu du JSON-LD dans l'App Router et remplacement de `<` | Vérifié le 18 décembre 2026 (documentation Next.js, guide JSON-LD) |
| Arrêt des résultats enrichis `FAQPage` dans Google | Vérifié le 18 décembre 2026 (journal des mises à jour de la documentation Google Search) |
| Propriétés `Organization`, `WebSite`, `ProfilePage` | Vérifié le 18 décembre 2026 (documentation Google Search) |
| Conventions `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `manifest.ts`, `generateMetadata` | Non revérifié en ligne : connaissance de Next.js 15, à confirmer à la compilation |
| `priority` et `changefreq` ignorés par Google, seuils LCP, INP, CLS | Non revérifié en ligne aujourd'hui |
| Noms des robots des moteurs à IA | Non revérifié en ligne |

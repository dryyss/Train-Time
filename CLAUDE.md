# Train Time

Marketplace qui met en relation des élèves et des coachs vérifiés, dans tous les sports. L'élève réserve et paie en ligne, le coach fixe son prix, la plateforme prend une commission. Train Time eSport suivra plus tard sur la même base.

## Documents de référence

- `docs/00-presentation.md` : le projet en version courte
- `docs/01-business-model.md`, `docs/02-business-plan.md` : modèle, prix, marché, feuille de route
- `docs/03-fonctionnalites.md` : les 125 fonctionnalités (MVP, V2, V3)
- `docs/04-plan-esport.md` : plan eSport, à ne pas développer pour l'instant
- `docs/05-design.md` : logo, couleurs, typographies, règles visuelles
- `PROMPT-NUIT.md` : la mission de construction en autonomie
- `public/logo/` : le logo retenu

## Base technique

Next.js 15 (App Router), TypeScript strict, Tailwind CSS 4, Payload CMS 3, PostgreSQL chez Neon, Auth0 pour les élèves et les coachs, Stripe Connect pour les paiements, hébergement Vercel.

## Règles permanentes

- Interface en français, on tutoie, pas de tiret cadratin dans les textes.
- Design : fond clair `#F4F3EF`, grands blocs noirs, dégradé du logo en signature. Le dégradé ne porte jamais de petit texte.
- Aucun secret dans le dépôt. Les clés vivent dans `.env.local`.
- Stripe en mode test uniquement tant que le propriétaire ne l'a pas décidé autrement.
- Pas de faux avis, de faux chiffres ni de faux partenaires.
- Rien n'est envoyé, publié ou déployé en production sans l'accord du propriétaire.
- Un coach n'est visible qu'après vérification de son diplôme et de sa carte professionnelle.
- Les textes juridiques sont des brouillons « à valider par un avocat ».
- Avant chaque commit : types, lint, tests, compilation.
- Les prix et les taux de commission sont des réglages, jamais des constantes dans le code.

## Propriétaire

Andrys Magar (Magar Développement). Les décisions prises sans lui sont notées dans `DECISIONS.md`.

# ADR 0005 : préparer l'eSport, le compte parent, les abonnements et le rôle spécialiste, sans les construire

## Statut

Proposé, à valider par Andrys. Rédigé le 18 décembre 2026. Les collections métier n'étaient pas encore écrites à cette date : cet ADR fixe ce qu'elles doivent respecter.

## Contexte

Quatre évolutions sont prévues après le MVP :

- **Train Time eSport** (lancement visé en avril 2029) : même plateforme, tout en ligne, prix deux fois plus bas, grille de commission différente avec un minimum par séance, preuve de compétence par le rang en jeu et non par un diplôme, formats nouveaux (analyse de replay, coaching d'équipe).
- **Le compte parent** (V2, avant l'eSport) : un adulte ouvre le compte, paie et suit les séances d'un mineur.
- **Les abonnements** (V2) : Coach Pro, coach IA, forfait des spécialistes.
- **Le rôle spécialiste** (Programme Duo) : un professionnel de la nutrition ou de la préparation mentale, sur le même compte.

La mission interdit de les développer maintenant. Mais un schéma pensé pour le seul coaching sportif en présentiel obligerait à tout reprendre.

## Décision

Le schéma du MVP garde quatre portes ouvertes, et rien de plus.

1. **Un champ `univers` sur `sports`.** Il vaut `sport` aujourd'hui et acceptera `esport`. Un jeu vidéo sera une discipline du même catalogue, réservée par la même collection `reservations`. Aucune table parallèle.
2. **Des rôles multiples sur `utilisateurs`.** Le champ `roles` est une liste (`eleve`, `coach`). Ajouter `specialiste` ou `parent` sera une valeur de plus. Le profil propre à un rôle vit dans sa collection (`coachs` aujourd'hui, une collection de spécialistes demain), reliée au compte.
3. **Les taux de commission dans les réglages, figés sur la réservation.** Le code lit le taux dans `reglages` au moment de la réservation et écrit le taux et le montant sur la réservation. Aucun taux en constante. Une grille par univers et un minimum par séance s'ajouteront dans les réglages, sans toucher aux réservations passées.
4. **Une `origine` sur la réservation** (`plateforme` ou `coach`). C'est elle qui choisit le taux. La règle existe déjà en sport et sert telle quelle en eSport.

Cinq règles d'écriture accompagnent ces champs :

- **La vérification d'un coach est un statut, pas un diplôme.** La visibilité dépend de `statut = verifie`. Ce qui permet d'obtenir ce statut (diplôme et carte professionnelle en sport) est une règle à part, qui pourra dépendre de l'univers. En sport, la règle permanente ne change pas : pas de diplôme et de carte contrôlés, pas de fiche visible.
- **Une séance n'a pas toujours une adresse.** Le lieu est un choix parmi domicile, extérieur, salle ou en ligne. Aucun code ne suppose une adresse ou une distance.
- **Celui qui réserve et paie n'est pas forcément celui qui s'entraîne.** Sur la réservation, `eleve` désigne le compte qui réserve et paie. Un champ pour le participant s'ajoutera avec le compte parent.
- **Le journal `paiements` porte un type de mouvement** (encaissement, versement, remboursement), extensible. Son lien avec une réservation ne doit pas être supposé partout dans le code : un abonnement n'a pas de réservation.
- **Les montants sont des entiers en centimes**, sans montant minimal en dur : une séance eSport à 12 € doit passer.

## Ce qu'on ne construit volontairement pas

- Aucune discipline eSport dans le catalogue, aucun affichage de l'univers dans l'interface.
- Pas de liaison de compte de jeu, pas de rang vérifié, pas de démarche auprès d'un éditeur.
- Pas de compte mineur ni de compte parent. Les comptes restent réservés aux majeurs. La réservation pour un enfant n'est pas construite non plus (décision P05).
- Pas d'abonnement, pas de pack de séances, pas de paiement récurrent.
- Pas de rôle `specialiste`, pas de Programme Duo dans l'application.
- Pas de visio, pas d'analyse de replay, pas de coaching d'équipe.
- Pas de grille de commission eSport ni de minimum par séance dans les réglages.

## Alternative écartée

**Ne rien prévoir**, et adapter le schéma le moment venu. C'est le plus simple aujourd'hui. Écarté : séparer plus tard un rôle unique en rôles multiples, ou retirer des taux écrits dans le code, obligerait à migrer des comptes et des réservations réels. Les quatre champs retenus ne coûtent presque rien maintenant.

**Tout modéliser dès maintenant** (collections pour les abonnements, les parents, les équipes, les formats). Écarté : ce serait du schéma mort, à maintenir et à migrer sans savoir si le besoin sera celui-là. Le plan eSport lui-même est fait d'hypothèses à confirmer.

## Conséquences

Bonnes :

- L'eSport pourra démarrer par des ajouts (valeurs, champs, réglages), sans réécrire les réservations ni les comptes.
- Les règles de commission sont déjà testables avec deux origines et deux taux.
- Rien d'inutile n'apparaît dans l'interface ni dans l'administration.

Mauvaises :

- Un champ `univers` qui n'a qu'une valeur, et un champ `roles` en liste pour deux rôles : un peu de généralité sans usage immédiat.
- Les règles d'écriture ne sont tenues que par la relecture : rien n'empêche un développeur de supposer « une réservation a toujours une adresse ».
- Ajouter une valeur à une liste de choix demande une migration de la base (ADR 0002). C'est simple, mais ce n'est pas gratuit.

## Ce qu'il faudra revoir et quand

- **À la relecture de chaque collection, cette nuit et ensuite** : vérifier les quatre champs et les cinq règles.
- **À l'ouverture de la V2** (compte parent, abonnements, visio, packs) : un ADR par sujet, après l'avis de l'avocat sur les mineurs.
- **À l'été 2028, avant la construction de l'eSport** : relire cet ADR contre le plan eSport du moment (jeux retenus, réponse de l'éditeur, grille de commission confirmée, statut des coachs).
- **Avant les abonnements** : décider si les paiements récurrents entrent dans le journal `paiements` ou dans une collection à part, et où vit l'identifiant client Stripe.

## Sources

Documents du projet : `docs/03-fonctionnalites.md`, `docs/04-plan-esport.md`, `ARCHITECTURE.md` (section 4), `DECISIONS.md` (P05). Aucun service externe n'est concerné.

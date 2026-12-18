# Business model

*Comment Train Time gagne de l'argent, séance par séance*

Train Time se rémunère sur trois lignes : une commission de 15 % sur chaque séance payée dans l'app, un abonnement IA à 9,99 € par mois côté élève, et des abonnements pour les coachs et les spécialistes. Dans le scénario central, les commissions font 87 % du chiffre d'affaires de 2029.

## Le modèle en une page

| Bloc | Contenu |
| --- | --- |
| Clients | Élèves particuliers en Île-de-France, du débutant au compétiteur. Coachs sportifs diplômés indépendants. Puis spécialistes : diététiciens, psychologues, préparateurs mentaux |
| Proposition de valeur | Élève : trouver, comparer et réserver un coach dans n'importe quel sport, avec paiement protégé et avis vérifiés. Coach : des clients, un agenda, l'encaissement et la facturation au même endroit |
| Canaux | Pages coachs référencées sur Google, réseaux sociaux, bouche-à-oreille des coachs, partenariats avec salles, clubs et organismes de formation |
| Relation client | Libre-service dans l'app, support assuré par le fondateur au lancement |
| Revenus | Commission sur les séances, abonnement IA côté élève, abonnements Coach Pro et spécialiste |
| Ressources clés | La plateforme, la base de coachs vérifiés, les avis, la marque Train Time |
| Activités clés | Recruter et vérifier les coachs, amener des élèves, sécuriser les paiements, arbitrer les litiges, faire évoluer le produit |
| Partenaires | Stripe pour les paiements, hébergeur, assureur, avocat, expert-comptable, organismes de formation BPJEPS et STAPS |
| Coûts | Frais de paiement, marketing, hébergement, juridique et assurance, coût de l'IA par abonné, temps de développement du fondateur |

## Sources de revenus et tarifs proposés

La commission porte l'essentiel du revenu les trois premières années. Les abonnements ajoutent un revenu récurrent à partir de 2028. Tous les tarifs ci-dessous sont des propositions à tester. [À CONFIRMER]

| Source | Qui paie | Tarif proposé | Phase | Logique |
| --- | --- | --- | --- | --- |
| Commission standard | Coach | 15 % du prix de la séance | MVP | Élève trouvé grâce à Train Time |
| Commission réduite | Coach | 5 % du prix de la séance | MVP | Client que le coach amène avec son lien de réservation. L'app devient son outil de gestion |
| Abonnement IA | Élève | 9,99 € par mois ou 79,99 € par an, essai gratuit de 7 jours | V2 | Coaching et nutrition entre deux séances |
| Coach Pro | Coach | 19 € par mois | V2 | Mise en avant, statistiques, fichier clients, export comptable |
| Abonnement spécialiste | Spécialiste | 29 € par mois, sans commission | V2 | Agenda et visibilité auprès d'un public sportif. Un forfait évite la question du partage d'honoraires |
| Offre entreprise | Employeur ou club | Sur devis | V3 | Séances financées pour les salariés ou les adhérents |

L'élève ne paie aucun frais de service : le prix affiché par le coach est le prix payé.

Les prix et les taux sont TTC. Le prévisionnel suppose la franchise de TVA en 2027, sous le seuil de 37 500 € de chiffre d'affaires, puis une TVA de 20 % incluse dans les prix à partir de 2028 ([seuils de franchise](https://www.service-public.gouv.fr/entreprendre/vosdroits/F21746)).

L'abonnement IA est vendu sur le web. Un achat intégré sur iPhone supporterait la commission d'Apple, de 15 % pour les petits éditeurs ([App Store Small Business Program](https://developer.apple.com/app-store/small-business-program/)).

## Qui paie qui

*FLUX D'ARGENT · 5 ACTEURS, 7 FLUX*

Sur une séance à 45 €, le coach reçoit 38,25 €. Les abonnements s'ajoutent à la commission, et la consultation d'un spécialiste lui est réglée sans prélèvement de Train Time.

## Économie d'une séance

Sur une séance à 45 €, Train Time garde 4,28 € net quand l'élève vient de la plateforme, et 0,53 € quand le coach amène son propre client.

| Ligne | Élève trouvé par Train Time | Client apporté par le coach |
| --- | --- | --- |
| Prix payé par l'élève | 45,00 € | 45,00 € |
| Commission Train Time | 6,75 € (15 %) | 2,25 € (5 %) |
| Reversé au coach | 38,25 € | 42,75 € |
| Commission hors TVA | 5,63 € | 1,88 € |
| Frais de paiement | 1,35 € | 1,35 € |
| Marge nette par séance | 4,28 € | 0,53 € |

Le prix de 45 € est proche des 46 € de l'heure affichés en moyenne pour un cours de fitness à Paris sur [Superprof](https://superprof.fr/cours/fitness/paris).

Les frais de paiement reprennent les tarifs de Stripe : 1,5 % + 0,25 € par paiement par carte européenne ([tarifs Stripe](https://stripe.com/fr/pricing)), puis 2 € par coach actif et par mois et 0,25 % + 0,10 € par virement ([Stripe Connect](https://stripe.com/fr/connect/pricing)). L'ensemble représente environ 3 % du volume dans le prévisionnel.

Il faut 8 séances apportées pour rapporter autant qu'une séance standard. Le taux de 5 % sert à fidéliser le coach et à remplir son profil d'avis, pas à dégager de la marge.

En 2027, sans TVA, la marge monte à 5,40 € et 0,90 € par séance.

## Comparaison avec les plateformes existantes

Train Time se place entre l'annuaire payant pour l'élève et la marketplace à commission : la recherche est gratuite, et seule la séance réalisée est facturée.

| Plateforme | Positionnement | Ce que paie l'élève | Ce que paie le coach |
| --- | --- | --- | --- |
| [Superprof](https://www.superprof.fr/cgu.html) | Annuaire de professeurs particuliers, toutes matières et sport | Pass Élève à 39 € par mois pour contacter les professeurs, puis le prix du cours | 10 % de frais sur les paiements en ligne, 0 % avec l'offre Premium à 99 € par an |
| [TrainMe](https://apps.apple.com/fr/app/trainme-votre-coach-sportif/id1165978033) | Coachs sportifs à domicile, au bureau ou en extérieur, 15 disciplines, plus de 1 000 coachs annoncés | Prix fixé par le coach, exemple affiché à 30 € de l'heure | Non indiqué sur la fiche de l'application |
| [Metafy](https://metafy.gg/pro) | Coaching gaming, référence pour l'eSport | Prix fixé par le coach | 12 % + 1,79 $ par transaction, ou 0 % avec l'offre Pro à 99 $ par mois |
| Train Time (proposé) | Tous les sports, puis l'eSport | Prix fixé par le coach, sans frais ajoutés. IA en option | 15 %, ou 5 % sur ses propres clients. Coach Pro en option |

Deux constats pour le positionnement :

- Superprof fait payer l'accès aux professeurs avant le premier cours. Train Time laisse la recherche et le contact gratuits, ce qui lève un frein pour l'élève.
- Metafy laisse le coach choisir entre une commission et un abonnement mensuel sans commission. C'est une piste à tester pour Coach Pro une fois le volume installé.

Côté IA, Freeletics vend son Coach d'Entraînement entre 34,99 € et 99,99 € selon la durée d'abonnement, de 3 à 12 mois ([App Store](https://apps.apple.com/FR/app/id654810212)). À 79,99 € par an, l'IA de Train Time reste dans cette fourchette.

## Garder les paiements dans l'app

Le risque principal du modèle est que coach et élève continuent en direct après la première séance. Sept leviers rendent le paiement dans l'app plus intéressant que l'arrangement en liquide.

| Levier | Effet |
| --- | --- |
| Commission à 5 % sur les clients du coach | Passer ses propres clients dans l'app coûte peu au coach et lui donne agenda, encaissement et factures |
| Argent bloqué jusqu'à la séance | L'élève est remboursé si le coach ne vient pas, ce qu'un paiement en liquide ne garantit pas |
| Avis réservés aux séances payées dans l'app | Chaque séance hors app est un avis en moins pour le coach, donc moins de visibilité |
| Classement lié à l'activité dans l'app | Les coachs les plus réservés remontent dans les résultats |
| Coordonnées masquées avant la première réservation | Le premier contact et le premier paiement passent par la plateforme |
| Packs de séances prépayés (V2) | L'élève obtient un prix réduit contre un engagement payé d'avance dans l'app |
| Crédit d'impôt de 50 % (V3, à confirmer) | Une séance à domicile coûterait moitié prix à l'élève, à condition d'être payée par la plateforme |

Le crédit d'impôt pour l'emploi à domicile rembourse 50 % des dépenses, dans la limite de 12 000 € par an, pour des services rendus au domicile ([impots.gouv.fr](https://www.impots.gouv.fr/portail/particulier/emploi-domicile)). Superprof et TrainMe le mettent déjà en avant pour les cours à domicile. L'éligibilité de Train Time et les démarches de déclaration restent à vérifier.

## Hypothèses à valider en priorité

Six hypothèses portent le modèle. Les deux premières se vérifient avant le gros du développement.

- [ ] Les coachs acceptent 15 % de commission sur les élèves apportés par la plateforme : sondage auprès de 20 coachs franciliens
- [ ] Le statut des coachs non diplômés est tranché par un avocat. Le prévisionnel ne compte que des coachs diplômés
- [ ] Les élèves réservent et paient dans l'app plutôt que de contacter le coach ailleurs : test sur la bêta
- [ ] Le taux de 5 % suffit à ce que les coachs fassent payer leurs propres clients dans l'app
- [ ] L'abonnement IA trouve preneur à 9,99 € par mois : liste d'attente avant de développer l'IA
- [ ] L'abonnement spécialiste sans commission est validé par l'avocat, et le régime de TVA par l'expert-comptable

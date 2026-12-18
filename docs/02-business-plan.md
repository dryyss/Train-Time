# Business plan

*Marché, stratégie, prévisionnel sur trois ans et financement*

## Résumé

Train Time est une marketplace qui met en relation des élèves et des coachs sportifs dans toutes les disciplines. Elle ouvre en Île-de-France en septembre 2027, puis s'étend à d'autres métropoles et à l'eSport en 2029.

| Point clé | En bref |
| --- | --- |
| Problème | Trouver un coach fiable dans son sport passe encore par le bouche-à-oreille. Les coachs indépendants jonglent entre prospection, agenda et encaissement |
| Solution | Une web app où l'élève cherche, réserve et paie. Le coach fixe son prix et reçoit son versement, commission déduite |
| Marché | 61 % des Français de 15 ans et plus pratiquent un sport régulièrement. L'Île-de-France compte 12,6 millions d'habitants |
| Modèle | Commission de 15 % sur les séances, abonnement IA à 9,99 € par mois, abonnements pour les coachs et les spécialistes |
| Porteur | Un développeur full-stack indépendant, qui construit la plateforme lui-même |
| Chiffres du scénario central | 4 500 € de chiffre d'affaires en 2027, 61 300 € en 2028, 255 100 € en 2029. Résultat positif dès 2028 |
| Besoin | 4 500 € d'apport, complétés par 8 000 à 10 000 € de prêt pour sécuriser le lancement |

Les tarifs et le détail du modèle figurent dans la partie 1, la liste des fonctionnalités dans la partie 3.

## Le porteur du projet et les moyens

Andrys Magar, développeur web full-stack indépendant (Magar Développement), porte le projet et développe la plateforme lui-même. Le premier poste de coût d'une marketplace, le développement, ne sort donc pas en trésorerie.

| Sujet | Situation |
| --- | --- |
| Expérience | Plateformes sur mesure livrées à des clients : e-learning, courtage en financement, gestion d'interventions terrain, commande en ligne |
| Technologies | Next.js, Payload CMS, PostgreSQL, Stripe |
| Temps disponible | Développement en parallèle de l'activité actuelle. Aucune rémunération tirée de Train Time avant juillet 2029 dans le prévisionnel |
| Structure juridique | Société dédiée à créer au premier trimestre 2027. Une SASU ou une SAS permet d'accueillir des associés, forme à arrêter avec l'expert-comptable [À CONFIRMER] |
| Appuis externes | Avocat pour le cadre juridique et les CGU, expert-comptable, assureur |
| Compétence à renforcer | Présence terrain pour recruter les coachs : un associé ou le premier recrutement de 2029 |

## Marché

La pratique sportive progresse en France et se fait de plus en plus hors des clubs, ce qui ouvre la place à un accompagnement à la carte.

- 61 % des Français de 15 ans et plus pratiquent une activité sportive au moins une fois par semaine en 2025, contre 54 % en 2018 ([baromètre INJEP 2025](https://www.credoc.fr/download/pdf/Sou/Sou2025-5058.pdf)).
- 16 % des pratiquants s'appuient sur des applications, des tutoriels ou des cours en différé, soit 8 points de plus qu'en 2018. La part des clubs associatifs recule de 24 % à 20 % (même source).
- L'Île-de-France compte 12,6 millions d'habitants ([chiffres-clés 2026-2027, CCI Paris Île-de-France et Insee](https://www.cci-paris-idf.fr/index.php/prospective/crocis/chiffres-cles-region-ile-de-france)).
- À Paris, Superprof affiche 1 337 professeurs de fitness et un prix moyen de 46 € de l'heure ([Superprof](https://superprof.fr/cours/fitness/paris)).

Aucune statistique publique consultée n'isole le coaching individuel. Le marché francilien est donc estimé ci-dessous, avec deux hypothèses à valider sur le terrain.

| Étape | Base | Résultat |
| --- | --- | --- |
| Population d'Île-de-France | CCI Paris Île-de-France et Insee | 12,6 millions |
| 15 ans et plus | 80 % de la population (hypothèse) | 10,1 millions |
| Pratiquants réguliers | 61 %, taux national INJEP | 6,1 millions |
| Clients d'un coach indépendant | 1 % des pratiquants (hypothèse) | 61 000 personnes |
| Dépense annuelle | 10 séances à 45 € | 27,7 millions d'euros par an |

Le volume visé en 2029, 2,4 millions d'euros, pèserait 9 % de ce marché s'il était réalisé en Île-de-France seule. L'ouverture d'autres métropoles et de l'eSport en 2029 répartit cet objectif.

## Concurrence

Aucun des acteurs étudiés ne combine tous les sports, le paiement à la séance, des outils pour le coach et une IA. Leurs tarifs sont comparés dans la partie 1.

| Acteur | Ce qu'il fait bien | Sa limite | Réponse de Train Time |
| --- | --- | --- | --- |
| Superprof | Notoriété, très grand nombre de profils, toutes disciplines | L'élève paie un abonnement avant son premier cours. Plateforme généraliste, sans suivi sportif | Recherche et contact gratuits, paiement à la séance, suivi sportif |
| TrainMe | Spécialiste du coaching à domicile, coachs validés après entretien | 15 disciplines | Tous les sports, y compris les disciplines rares, plus l'IA et les spécialistes |
| Applications de coaching par abonnement | Prix bas, disponibles à toute heure | Pas de coach humain pour corriger le geste | L'IA complète un vrai coach et renvoie vers lui |
| Salles de sport et studios | Équipement, coachs sur place | Coaching lié à l'abonnement et aux horaires de la salle | Coach indépendant, au lieu et à l'heure choisis |
| Bouche-à-oreille et réseaux sociaux | Gratuit, relation directe | Ni avis vérifiés, ni garantie de paiement ou de remboursement | Paiement protégé, avis réservés aux séances réalisées |
| Metafy | Référence du coaching gaming | Tarifs en dollars, aucun lien avec le sport | Univers eSport en français, passerelle avec la préparation physique et mentale |

L'avantage à construire en priorité est la densité locale : assez de coachs dans chaque sport et chaque zone pour que l'élève en trouve un près de chez lui.

## Stratégie de lancement

*FEUILLE DE ROUTE · 4 PHASES, 3 JALONS*

Le projet avance en quatre phases, et chaque passage dépend d'un jalon mesurable plutôt que d'une date. Le lancement public vise septembre 2027, mois des inscriptions sportives. La V2 occupe 2028, avec l'IA, les spécialistes et les apps mobiles. L'extension aux autres métropoles et à l'eSport ne démarre qu'avec 250 coachs actifs et un résultat positif.

## Acquisition

Le budget ne permet pas d'acheter de l'audience. Les 1 200 € de 2027 servent à lancer le bouche-à-oreille des coachs, qui amènent ensuite leurs propres clients.

**Les coachs d'abord**

1. Recruter à la main 50 coachs fondateurs avant la bêta : Instagram, salles, parcs, organismes de formation BPJEPS et STAPS.
2. Leur offrir un badge « coach fondateur », une mise en avant durable et Coach Pro gratuit la première année.
3. Se concentrer sur 5 disciplines à forte demande, à Paris et en petite couronne, pour que chaque recherche renvoie plusieurs coachs.
4. Donner à chaque coach sa page publique et son lien de réservation : ses clients actuels deviennent les premiers élèves.

**Les élèves ensuite**

1. Référencement local : une page par sport et par ville, alimentée par les profils des coachs.
2. Contenus courts sur Instagram et TikTok, tournés avec les coachs fondateurs.
3. Séances découvertes gratuites en plein air pour le lancement de septembre, mois des inscriptions sportives.
4. Partenariats : comités d'entreprise, clubs, magasins de sport.
5. Parrainage entre élèves et entre coachs à partir de la V2.

| Poste 2027 | Budget |
| --- | --- |
| Publicité locale sur Instagram autour du lancement | 500 € |
| Affiches, flyers et QR codes en salle | 300 € |
| Séances découvertes en plein air | 250 € |
| Kits de bienvenue pour les coachs fondateurs | 150 € |
| Total | 1 200 € |

À partir de 2028, le marketing est fixé à 20 % du chiffre d'affaires. Quatre indicateurs pilotent l'effort : coachs actifs, séances par coach, taux de nouvelle réservation, coût d'acquisition d'un élève.

## Prévisionnel sur 3 ans

Dans le scénario central, le chiffre d'affaires passe de 4 536 € en 2027 à 255 081 € en 2029, et le résultat devient positif dès 2028. Ces chiffres valent ce que valent les hypothèses de volume, qui restent à tester sur le terrain.

### Hypothèses du scénario central

| Hypothèse | 2027 | 2028 | 2029 |
| --- | --- | --- | --- |
| Coachs actifs en décembre | 60 | 250 | 700 |
| Séances par coach actif et par mois | 3 à 4 | 5 à 8 | 8 à 10 |
| Prix moyen d'une séance | 45 € | 45 € | 45 € |
| Séances apportées par les coachs, à 5 % | 30 % | 35 % | 40 % |
| TVA | Franchise | 20 % incluse dans les prix | 20 % incluse dans les prix |
| Abonnés IA en décembre | 0 | 53 | 280 |
| Coachs Pro en décembre | 0 | 14 | 70 |
| Spécialistes abonnés en décembre | 0 | 15 | 60 |
| Marketing | 1 200 € | 20 % du chiffre d'affaires | 20 % du chiffre d'affaires |
| Équipe | Fondateur seul | Prestataire support à temps partiel dès juillet | Un salarié, dirigeant rémunéré dès juillet |

L'activité démarre avec la bêta en juin 2027. L'IA ouvre en mars 2028, Coach Pro en juillet 2028 et l'abonnement spécialiste en septembre 2028. Un abonné IA rapporte 8,50 € TTC par mois en moyenne et coûte 1,50 € de modèle de langage (hypothèse).

### Chiffre d'affaires par trimestre

*PRÉVISIONNEL CALCULÉ PAR SCRIPT · SCÉNARIO CENTRAL · 12 TRIMESTRES DE 2027 À 2029*

Les commissions restent le moteur, avec 87 % du chiffre d'affaires de 2029. L'abonnement IA en pèse 5 % : c'est un complément, pas un pilier à cet horizon.

### Compte de résultat prévisionnel

| Poste, en euros hors taxes | 2027 | 2028 | 2029 |
| --- | --- | --- | --- |
| Séances payées | 840 | 13 295 | 53 913 |
| Volume payé par les élèves, TTC | 37 800 | 598 295 | 2 426 073 |
| Commissions | 4 536 | 57 337 | 222 390 |
| Abonnement IA | 0 | 2 011 | 13 429 |
| Abonnements coachs et spécialistes | 0 | 1 957 | 19 263 |
| Chiffre d'affaires | 4 536 | 61 305 | 255 081 |
| Frais de paiement | 1 394 | 18 513 | 70 748 |
| Coût de l'IA | 0 | 426 | 2 844 |
| Hébergement et outils | 600 | 3 600 | 8 400 |
| Juridique, création de société, marque | 3 070 | 1 500 | 2 000 |
| Comptabilité et banque | 1 265 | 1 980 | 3 180 |
| Assurance | 350 | 1 200 | 2 400 |
| Marketing | 1 200 | 12 261 | 51 016 |
| Support et modération | 0 | 3 000 | 36 000 |
| Rémunération du dirigeant | 0 | 0 | 18 000 |
| Divers, 5 % des charges hors frais de paiement | 324 | 1 177 | 6 050 |
| Total des charges | 8 204 | 43 657 | 200 638 |
| Résultat avant impôt | -3 668 | 17 648 | 54 444 |

Le poste juridique de 2027 comprend 2 500 € d'avocat, 300 € de création de société et 270 € de dépôt de marque en 3 classes, au tarif de l'[INPI](https://inpi.fr/la-marque/en-pratique-le-depot). L'impôt sur les sociétés n'est pas déduit.

### Scénarios et trésorerie

| Scénario | Ce qui change | Chiffre d'affaires 2029 | Résultat 2029 | Point bas de trésorerie, hors apport |
| --- | --- | --- | --- | --- |
| Prudent | Moitié moins de coachs, 15 % de séances en moins par coach, ni salarié ni rémunération du dirigeant | 109 854 € | 37 613 € | -7 719 € en mars 2028 |
| Central | Hypothèses ci-dessus | 255 081 € | 54 444 € | -4 796 € en février 2028 |
| Ambitieux | 60 % de coachs en plus, marketing à 25 % du chiffre d'affaires, deux salariés | 408 130 € | 71 970 € | -4 502 € en août 2027 |

Dans le scénario central, la trésorerie cumulée redevient positive en juillet 2028. Le creux dure donc dix-huit mois, de la création à l'été 2028 : c'est la période que le financement doit couvrir.

## Besoin et plan de financement

Le creux de trésorerie atteint 4 796 € dans le scénario central et 7 719 € dans le scénario prudent. L'apport seul ne le couvre pas : un prêt de 8 000 à 10 000 € sécurise les dix-huit premiers mois.

| Dépenses de 2027 | Montant |
| --- | --- |
| Avocat, création de société, marque | 3 070 € |
| Hébergement, comptabilité, banque, assurance, divers | 2 540 € |
| Frais de paiement | 1 394 € |
| Marketing de lancement | 1 200 € |
| Total | 8 204 € |

| Ressources | Montant |
| --- | --- |
| Apport personnel (hypothèse) [À CONFIRMER] | 4 500 € |
| Prêt d'honneur ou prêt bancaire | 8 000 à 10 000 € |
| Chiffre d'affaires 2027 | 4 536 € |

Avec 12 500 € d'apport et de prêt, la trésorerie ne descend pas sous 7 700 € dans le scénario central, ni sous 4 780 € dans le scénario prudent.

### Dispositifs à étudier

| Dispositif | Nature | Montant | Condition à connaître |
| --- | --- | --- | --- |
| Prêt d'honneur d'un réseau local, Initiative France ou Réseau Entreprendre | Prêt personnel à taux zéro | Fixé par l'association locale | Porte d'entrée du prêt Bpifrance ci-dessous |
| [Prêt d'honneur Création-Reprise de Bpifrance](https://les-aides.fr/aide/YGgP3w/bpifrance/pret-d-honneur-creation-reprise.html) | Prêt à taux zéro accordé à la personne, sans garantie | 1 000 à 80 000 €, sur 1 à 7 ans | Avoir obtenu un prêt d'honneur d'Initiative France ou de Réseau Entreprendre. Les prêts d'honneur ne dépassent pas un tiers du financement total |
| [Bourse French Tech](https://bpifrance-creation.fr/project-finance/fiche/1167135) | Subvention de Bpifrance pour un projet innovant | Jusqu'à 30 000 €, 70 % des dépenses éligibles au plus | Projet innovant à potentiel de croissance. À Paris, souvent remplacée par Paris Innovation Amorçage |
| Associés ou proches | Apport en capital | Libre | Suppose une société, de type SAS par exemple |

La règle du tiers suppose un prêt bancaire ou un autre financement à côté du prêt d'honneur : le montage se construit avec le réseau d'accompagnement. Pour une subvention à l'innovation, l'IA de coaching est l'argument à mettre en avant. L'éligibilité se vérifie auprès de chaque organisme.

## Risques et parades

Le risque le plus lourd est le contournement de la plateforme, le plus urgent est le cadre légal des coachs non diplômés.

| Risque | Conséquence | Parade |
| --- | --- | --- |
| Coach et élève poursuivent en direct | Perte de la commission dès la deuxième séance | Les sept leviers de la partie 1, dont la commission à 5 % sur les clients du coach |
| Cadre légal des coachs non diplômés | Une partie de l'offre imaginée ne peut pas être vendue | Lancement avec des coachs diplômés uniquement, avis d'avocat avant le gros du développement |
| Démarrage lent des deux côtés de la marketplace | Peu de réservations, coachs qui se découragent | 50 coachs fondateurs, 5 disciplines et une zone resserrée, clients amenés par les coachs |
| Fondateur seul, en parallèle d'une autre activité | Retards, support insuffisant | MVP réduit, web d'abord, recherche d'un associé terrain |
| Trésorerie tendue jusqu'à l'été 2028 | Arrêt du projet avant la preuve de traction | Prêt complémentaire avant le lancement, marketing indexé sur le chiffre d'affaires |
| Concurrents installés | Coût d'acquisition élevé | Positionnement tous sports, outils pour le coach, IA, puis eSport |
| Données de santé traitées par l'IA | Sanction, perte de confiance | IA lancée en V2 seulement, garde-fous, hébergement certifié, aucun conseil médical |
| Sécurité des séances et des mineurs | Incident grave, atteinte à l'image | Vérification d'identité, comptes réservés aux majeurs au lancement, compte parent en V2 |

## Jalons des 12 prochains mois

Les deux premiers jalons ne coûtent presque rien et décident de la suite.

- [ ] **31/01/2027** Sonder 20 coachs franciliens sur la commission et les fonctionnalités
- [ ] **15/02/2027** Obtenir l'avis juridique sur les coachs non diplômés, les CGU et l'abonnement spécialiste
- [ ] **28/02/2027** Créer la société, déposer la marque, ouvrir le compte Stripe Connect
- [ ] **31/03/2027** Déposer la demande de prêt d'honneur
- [ ] **31/05/2027** Terminer et tester le MVP
- [ ] **07/06/2027** Ouvrir la bêta avec 50 coachs fondateurs
- [ ] **06/09/2027** Lancer publiquement en Île-de-France
- [ ] **31/12/2027** Atteindre 60 coachs actifs et 240 séances par mois

## Sources

Pages consultées entre fin octobre et décembre 2026.

- Baromètre national des pratiques sportives 2025, INJEP et CRÉDOC : <https://www.credoc.fr/download/pdf/Sou/Sou2025-5058.pdf>
- Chiffres-clés de la région Île-de-France 2026-2027, CCI Paris Île-de-France : <https://www.cci-paris-idf.fr/index.php/prospective/crocis/chiffres-cles-region-ile-de-france>
- Superprof, conditions générales : <https://www.superprof.fr/cgu.html>
- Superprof, cours de fitness à Paris : <https://superprof.fr/cours/fitness/paris>
- TrainMe, fiche App Store : <https://apps.apple.com/fr/app/trainme-votre-coach-sportif/id1165978033>
- Metafy, offre Pro : <https://metafy.gg/pro>
- Freeletics, fiche App Store : <https://apps.apple.com/FR/app/id654810212>
- Stripe, tarifs : <https://stripe.com/fr/pricing>
- Stripe Connect, tarifs : <https://stripe.com/fr/connect/pricing>
- Apple, App Store Small Business Program : <https://developer.apple.com/app-store/small-business-program/>
- Franchise en base de TVA, service-public.gouv.fr : <https://www.service-public.gouv.fr/entreprendre/vosdroits/F21746>
- Emploi à domicile, impots.gouv.fr : <https://www.impots.gouv.fr/portail/particulier/emploi-domicile>
- Dépôt de marque, INPI : <https://inpi.fr/la-marque/en-pratique-le-depot>
- Prêt d’honneur Création-Reprise, les-aides.fr : <https://les-aides.fr/aide/YGgP3w/bpifrance/pret-d-honneur-creation-reprise.html>
- Bourse French Tech, Bpifrance Création : <https://bpifrance-creation.fr/project-finance/fiche/1167135>

Le prévisionnel est calculé par script à partir des hypothèses du scénario central. Les volumes de coachs et de séances, les taux d'adoption et le coût unitaire de l'IA sont des hypothèses, pas des données de marché. Les montants sont à valider avec un expert-comptable avant toute présentation à une banque.

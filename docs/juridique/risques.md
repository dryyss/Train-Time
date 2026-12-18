> **Brouillon à valider par un avocat. Ce texte n'a aucune valeur juridique en l'état.**

# Risques juridiques de Train Time

Mise à jour : 18 décembre 2026. Ce document recense les risques repérés, sans les trancher. L'auteur n'est pas avocat : chaque point est « à confirmer par l'avocat », même quand ce n'est pas répété.

## Comment lire les références

Le site Légifrance a refusé l'accès à l'outil de lecture le 18 décembre 2026 (erreur 403). **Aucun article n'a donc été relu dans son texte officiel sur Légifrance.** Chaque référence porte l'un de ces trois états :

| État | Signification |
| --- | --- |
| **Lu** | Lu le 18 décembre 2026 sur une page officielle accessible (Service Public, CNIL, impots.gouv.fr, INPI, site de l'éditeur concerné) qui cite l'article et en résume le contenu. Le texte même de l'article reste à relire |
| **Extrait** | Vu seulement dans un extrait de résultat de recherche (page officielle ou source secondaire). À relire |
| **À vérifier** | Référence non contrôlée en ligne ce jour. Le numéro d'article peut être inexact ou avoir changé |

## Vue d'ensemble

| N° | Risque | Niveau |
| --- | --- | --- |
| 1 | Éducateur sportif rémunéré : diplôme, carte professionnelle, honorabilité | Élevé |
| 2 | Coachs non diplômés, stagiaires, activités aux frontières du sport | Élevé |
| 3 | Encaissement pour compte de tiers et rôle de Stripe Connect | Élevé |
| 4 | Mineurs | Élevé |
| 5 | Données de santé, et future IA | Élevé à terme, moyen aujourd'hui |
| 6 | Programme Duo et professionnels de santé | Élevé à terme |
| 7 | Statut d'opérateur de plateforme en ligne : obligations d'information | Moyen |
| 8 | DAC7 et obligations fiscales et sociales des plateformes | Moyen |
| 9 | Indépendance des coachs et risque de requalification | Moyen |
| 10 | Assurance | Moyen |
| 11 | Médiation de la consommation | Moyen |
| 12 | Droit de rétractation et séances datées | Moyen |
| 13 | Facturation | Moyen |
| 14 | Avis en ligne | Moyen |
| 15 | Marque et droits sur un logo généré par IA | Moyen |
| 16 | DSA : signalement de contenus | Moyen |
| 17 | Données personnelles : prestataires américains, pièces justificatives, éditeur non créé | Moyen, mais bloquant pour la mise en ligne |
| 18 | Promesses commerciales : « vérifié », « certifié », « paiement protégé » | Moyen |
| 19 | Relations avec les coachs : règlement européen sur les plateformes et les entreprises | Moyen |
| 20 | Prospection par e-mail | Faible si les règles actuelles sont tenues |
| 21 | Cookies | Faible |
| 22 | Mentions légales et accessibilité | Faible |
| 23 | Crédit d'impôt pour les séances à domicile | Faible (prévu plus tard) |
| 24 | Messagerie et filtrage des coordonnées | Faible (prévu plus tard) |

### Les trois plus urgents

1. **Risque 1 et 2 : qui a le droit de coacher contre rémunération.** Exposition pénale, et toute l'offre en dépend. À poser à l'avocat en premier.
2. **Risque 3 : le circuit de l'argent.** Le choix du montage Stripe Connect doit être validé avant d'écrire le code de paiement réel.
3. **Risque 17 : qui est responsable du site et de la liste d'attente tant que la société n'existe pas.** C'est le seul point qui bloque la mise en ligne de ce qui est construit cette nuit.

---

## Risques élevés

### 1. Éducateur sportif rémunéré : diplôme, carte professionnelle, honorabilité

**Règle.**

- Seule une personne titulaire d'un diplôme, d'un titre à finalité professionnelle ou d'un certificat de qualification enregistré au répertoire national des certifications professionnelles peut, contre rémunération, enseigner, animer ou encadrer une activité physique ou sportive ou entraîner ses pratiquants, que ce soit à titre principal ou secondaire, de façon habituelle, saisonnière ou occasionnelle. Code du sport, article L212-1. **Lu** (INPI) et **Extrait** (Légifrance).
- La liste des diplômes et leurs conditions d'exercice (public encadré, nature de l'activité, limites) figurent à l'article A212-1 et à l'annexe II-1. **Lu** (INPI).
- Certaines activités en « environnement spécifique » exigent un diplôme d'État particulier. Code du sport, article L212-2. **À vérifier**.
- Honorabilité : une personne condamnée pour un crime ou pour certains délits ne peut pas exercer. Code du sport, article L212-9. **Lu** (INPI).
- Déclaration : l'éducateur déclare son activité au préfet du département. Cette déclaration donne lieu à une carte professionnelle, valable cinq ans. Code du sport, articles L212-11 et R212-85, articles A212-176 à A212-178. **Lu** (INPI).
- Sanction : exercer sans la qualification requise, ou employer une personne qui ne l'a pas, serait puni d'un an d'emprisonnement et de 15 000 € d'amende. Code du sport, article L212-8. **Extrait** (fiche d'une préfecture et source secondaire). Les articles L212-10 et L212-12 (autres sanctions) sont **à vérifier**.
- Ressortissants d'un autre État européen : régime de déclaration particulier. Code du sport, article L212-7 et articles R212-88 à R212-94. **Lu** (INPI).

**Sources.**

- [INPI, fiche « Éducateur sportif »](https://www.inpi.fr/educateur-sportif), lue le 18 décembre 2026.
- [Ministère des sports, page « Éducateurs sportifs »](https://www.sports.gouv.fr/en/educateurs-sportifs), vue en extrait.
- [Légifrance, Code du sport](https://www.legifrance.gouv.fr/codes/texte_lc/LEGITEXT000006071318/), non lisible par l'outil ce jour.

**Ce que le produit fait déjà.**

- Un coach n'est visible qu'après contrôle de son diplôme et de sa carte professionnelle par un administrateur (règle permanente du projet).
- Les pièces sont téléversées dans un espace visible des seuls administrateurs.
- Le lancement ne compte que des coachs diplômés.

**Reste à trancher par l'avocat.**

- La responsabilité de Train Time si un coach non qualifié, ou dont la carte a expiré, exerce par la plateforme : simple intermédiaire, ou risque d'être assimilé à celui qui « emploie » ou de complicité.
- Jusqu'où doit aller le contrôle : simple vue de la carte, ou vérification auprès de l'administration (un téléservice public de consultation des cartes existerait : à vérifier).
- Faut-il contrôler que le sport proposé entre bien dans les prérogatives du diplôme, discipline par discipline.
- Le suivi de l'expiration (carte valable cinq ans) et le retrait automatique de la fiche.
- Le coaching en visio, et les coachs installés hors de France.
- Le contrôle de l'honorabilité est fait par l'administration à la délivrance de la carte : Train Time peut-il s'en remettre à la carte.

### 2. Coachs non diplômés, stagiaires, activités aux frontières du sport

**Règle.**

- L'obligation de qualification vise l'encadrement rémunéré. Le bénévolat n'est pas concerné. **Extrait** (guide d'une fédération).
- Une personne en cours de formation peut exercer comme éducateur sportif stagiaire, sous l'autorité d'un tuteur et dans le respect du règlement du diplôme préparé. Code du sport, article L212-1. **Lu** (INPI).
- Certaines activités se situent à la frontière : yoga, pilates, danse, préparation mentale, « coaching bien-être ». Savoir si elles relèvent de l'article L212-1 n'a pas été vérifié. La danse relèverait d'un régime propre (Code de l'éducation). **À vérifier**.
- Le coaching de jeux vidéo ne semble pas soumis à la carte professionnelle : point noté dans le plan eSport, **à vérifier**.

**Sources.** Les mêmes que pour le risque 1. Le business plan classe déjà ce sujet comme « le plus urgent ».

**Ce que le produit fait déjà.**

- Aucun coach non diplômé au lancement.
- Le cadre des non-diplômés est explicitement renvoyé à l'avis juridique dans la liste des fonctionnalités.

**Reste à trancher par l'avocat.**

- Peut-on référencer des coachs non diplômés, et pour quelles activités, sans exposer la plateforme ni le coach.
- Un stagiaire peut-il vendre des séances en son nom par la plateforme.
- Quelles disciplines du catalogue sont hors du champ du Code du sport.
- Comment nommer ces profils sans tromper l'élève (voir risque 18).

### 3. Encaissement pour compte de tiers et rôle de Stripe Connect

**Règle.**

- Recevoir sur son propre compte l'argent des élèves pour le reverser aux coachs peut constituer un service de paiement, réservé aux prestataires agréés. Code monétaire et financier, article L521-2. **À vérifier**.
- Trois voies sont décrites par les sources consultées : obtenir un agrément auprès de l'ACPR, bénéficier d'une exemption (article L521-3, position de l'ACPR 2022-P-01), ou passer par un prestataire agréé, éventuellement comme agent de ce prestataire (article L523-1). **Extrait** (documents de l'ACPR et pages de Stripe).
- L'exercice sans statut serait sanctionné pénalement. **Extrait** (source secondaire), numéro d'article **à vérifier**.

**Sources.**

- [ACPR, questions fréquentes « Devenir agent de prestataire de services de paiement »](https://acpr.banque-france.fr/sites/default/files/20220106_faq_devenir_un_agent_de_psp.pdf), vu en extrait.
- [Stripe, les solutions de paiement pour les marketplaces en France](https://stripe.com/fr/resources/more/payment-solutions-marketplace-france), vu en extrait. C'est une page commerciale, pas une analyse juridique.

**Ce que le produit fait déjà.**

- Les paiements passent par Stripe Connect, en mode test uniquement.
- Chaque coach a son propre compte connecté, ouvert et vérifié par Stripe.
- Aucune clé réelle n'est utilisée.

**Reste à trancher par l'avocat (et à confirmer par écrit avec Stripe).**

- Quel montage Stripe Connect garantit que Train Time ne détient jamais lui-même les fonds des élèves : type de paiement, moment du transfert, compte sur lequel l'argent attend.
- « L'argent est bloqué jusqu'à la séance » : cette retenue est-elle permise, pendant combien de temps, et qui porte l'argent pendant ce délai.
- Train Time doit-il être déclaré comme agent, ou le contrat Stripe suffit-il.
- Les mots à employer : éviter « séquestre », « garantie » ou « tiers de confiance » tant que ce n'est pas validé.

### 4. Mineurs

**Règle.**

- Un mineur non émancipé n'a en principe pas la capacité de contracter, sauf pour les actes courants autorisés par la loi ou l'usage, conclus à des conditions normales. Code civil, articles 1146 et 1148. **Extrait** (sources secondaires).
- Données personnelles : avant 15 ans, un traitement fondé sur le consentement demande l'accord de l'enfant et d'un parent. La CNIL estime que l'accord d'un seul parent suffit en principe. Loi n° 78-17, article 45. **Lu** (CNIL). RGPD, article 8 : **à vérifier**.
- Encadrement de mineurs : les règles d'honorabilité de l'article L212-9 du Code du sport prévoient aussi une interdiction d'encadrer des mineurs dans certains cas. **Lu** (INPI).

**Sources.**

- [CNIL, recommandation 4 : rechercher le consentement d'un parent pour les mineurs de moins de 15 ans](https://cnil.fr/fr/recommandation-4-rechercher-le-consentement-dun-parent-pour-les-mineurs-de-moins-de-15-ans), lue le 18 décembre 2026.

**Ce que le produit fait déjà.**

- Les comptes sont réservés aux majeurs.
- Le compte parent et l'eSport sont repoussés.

**Points d'attention relevés dans les documents du projet.**

- La liste des fonctionnalités prévoit au MVP une « réservation pour un proche » (un parent réserve pour son enfant) et des « publics acceptés » incluant enfants et adolescents. Des séances avec des mineurs auraient donc lieu dès le lancement, même sans compte mineur.
- La liste d'attente ne contrôle pas l'âge.

**Reste à trancher par l'avocat.**

- Une séance réservée par un parent pour son enfant : quelles précautions (accord, présence du parent, coach autorisé à encadrer des mineurs, assurance).
- Quel contrôle de l'âge est attendu à l'inscription.
- Pour l'eSport : la capacité d'un mineur à payer seul une séance en ligne (question déjà prévue dans le plan eSport).
- Conduite à tenir en cas de signalement visant un mineur.

### 5. Données de santé, et future IA

**Règle.**

- Les données de santé sont une catégorie particulière : leur traitement est en principe interdit, sauf exceptions (dont le consentement explicite). RGPD, article 9. **Lu** (CNIL, en substance).
- La définition est large. Une donnée banale peut devenir une donnée de santé par croisement (le poids croisé avec l'activité ou l'alimentation, par exemple). Une inaptitude au sport est toujours une donnée de santé. **Lu** (CNIL).
- L'hébergement de données de santé recueillies dans certains cadres demande un hébergeur certifié. Code de la santé publique, article L1111-8. **À vérifier**, ainsi que son champ exact.
- Future IA : obligation d'informer l'utilisateur qu'il échange avec une IA (règlement (UE) 2024/1689, article 50, **à vérifier**), frontière avec le conseil médical et le dispositif médical (**à vérifier**).

**Sources.**

- [CNIL, qu'est-ce qu'une donnée de santé ?](https://www.cnil.fr/fr/quest-ce-ce-quune-donnee-de-sante), lue le 18 décembre 2026.
- [CNIL, quelles formalités pour les traitements de données de santé ?](https://cnil.fr/fr/quelles-formalites-pour-les-traitements-de-donnees-de-sante), vue en extrait.

**Ce que le produit fait déjà.**

- Aucun champ de santé au MVP. L'IA est repoussée en V2.

**Points d'attention relevés dans les documents du projet.**

- Le profil élève prévoit des « objectifs » : une liste contenant « perte de poids » ou « reprise après blessure » rapprocherait le service de la donnée de santé.
- Les « publics acceptés » par le coach (femmes enceintes, handisport, seniors) décrivent le coach, pas l'élève. Mais enregistrer qu'un élève filtre sur ces critères reviendrait à déduire une information sur lui.
- Les champs libres (présentation, avis, messages) peuvent contenir des informations de santé.

**Reste à trancher par l'avocat.**

- Où passe la limite pour un service de coaching sportif sans IA.
- Avant l'IA et le suivi partagé : base légale, consentement explicite, hébergement certifié, analyse d'impact.

### 6. Programme Duo et professionnels de santé

**Règle.**

- Médecins : le partage d'honoraires (dichotomie) et le compérage sont interdits par le code de déontologie médicale. Code de la santé publique, articles R4127-22 et R4127-23. **Extrait** (site du Conseil national de l'Ordre des médecins). L'article L4113-5 du même code est **à vérifier**.
- Diététiciens : profession et titre encadrés. Code de la santé publique, articles L4371-1 à L4372-1. **Extrait** (réponses ministérielles). L'usage du titre sans y avoir droit serait un délit. **Extrait**.
- Psychologues, masseurs-kinésithérapeutes : titres protégés et règles propres. **À vérifier**.
- Le partage d'informations entre un coach et un professionnel de santé touche au secret professionnel et aux données de santé (voir risque 5). **À vérifier**.
- Un coach sportif qui donne des conseils alimentaires individualisés : la frontière avec l'exercice de la profession de diététicien n'a pas été trouvée dans les sources consultées. **À vérifier**.

**Sources.**

- [Conseil national de l'Ordre des médecins, article 22 : dichotomie](https://www.conseil-national.medecin.fr/code-deontologie/devoirs-generaux-medecins-art-2-31/article-22-dichotomie), vu en extrait.
- [INPI, fiche « Diététicien »](https://www.inpi.fr/dieteticien), vue en extrait.

**Ce que le produit fait déjà.**

- Le Programme Duo n'est pas développé : il est seulement présenté sur le site.
- Le modèle prévoit un abonnement forfaitaire pour les spécialistes, sans commission sur leurs consultations, et aucune somme entre le coach et le professionnel de la nutrition.

**Reste à trancher par l'avocat.**

- Un abonnement forfaitaire payé par un professionnel de santé à une plateforme est-il compatible avec ses règles déontologiques.
- Le « paiement unique » du client pour le coach et le professionnel de la nutrition : comment le faire sans partage d'honoraires.
- La mise en avant, le badge Duo et l'envoi de clients entre le coach et le professionnel : risque de compérage.
- Les mots employés sur le site tant que rien n'est validé : présenter le Duo comme un projet, sans promesse.

---

## Risques moyens

### 7. Statut d'opérateur de plateforme en ligne : obligations d'information

**Règle.**

- Un service qui met en relation plusieurs parties en vue de la fourniture d'un service est un opérateur de plateforme en ligne. Il doit donner au consommateur une information loyale, claire et transparente : conditions d'utilisation du service, modalités de référencement, de classement et de déréférencement, existence d'un lien ou d'une rémunération qui influence le classement, qualité du vendeur (professionnel ou non), droits et obligations des parties. Code de la consommation, article L111-7. **Extrait** (DGCCRF).
- Le détail est fixé par le décret n° 2017-1434 du 29 septembre 2017, codifié aux articles D111-6 et suivants. **Extrait**. Numérotation actuelle **à vérifier** (une renumérotation est signalée par une source).
- Sanction : amende administrative pouvant atteindre 75 000 € pour une personne physique et 375 000 € pour une personne morale. **Extrait** (source secondaire).
- Information précontractuelle du contrat conclu à distance. Code de la consommation, articles L111-1 (**Lu**, cité par Service Public) et L221-5 (**à vérifier**).

**Sources.**

- [DGCCRF, les obligations d'information des plateformes numériques](https://www.economie.gouv.fr/dgccrf/les-obligations-dinformation-des-plateformes-numeriques), vue en extrait (page non lisible par l'outil).

**Ce que le produit fait déjà.**

- Le prix affiché par le coach est le prix payé, sans frais ajoutés pour l'élève.
- La commission est un réglage, pas une constante.

**Reste à trancher par l'avocat.**

- Qui est le vendeur de la séance : le coach (Train Time étant intermédiaire) ou Train Time. Toute la rédaction des conditions générales en dépend.
- Le contenu de la page « Comment sont classés les coachs » et l'affichage d'une mise en avant payante (offre Coach Pro prévue en V2).
- L'information sur la commission : faut-il l'afficher à l'élève.

### 8. DAC7 et obligations fiscales et sociales des plateformes

**Règle.**

- Les opérateurs de plateforme déclarent chaque année à l'administration fiscale les opérations réalisées par les vendeurs et prestataires, dont les prestations de services personnels. Code général des impôts, articles 1649 ter A à 1649 ter E. Annexe III, articles 344 G duodecies à 344 G vicies. Directive (UE) 2021/514. **Lu** (impots.gouv.fr).
- La déclaration est déposée au plus tard le 31 janvier de l'année suivante. **Extrait** (BOFiP).
- Les prestataires doivent être informés des montants déclarés (modèles d'attestation annuelle publiés par l'administration). **Lu** (impots.gouv.fr).
- Les données à collecter sur chaque coach (identité, adresse, numéro fiscal, date de naissance, SIRET, montants par trimestre, identifiant du compte de versement) et les sanctions n'ont pas été relues. **À vérifier**.
- Information des utilisateurs sur leurs obligations fiscales et sociales à chaque transaction : Code général des impôts, article 242 bis. **À vérifier** : une source indique que le dispositif DAC7 a remplacé l'ancien régime de cet article.
- Transmission de données à l'URSSAF, responsabilité sociale des plateformes (Code du travail, articles L7342-1 à L7342-6) : **Extrait**, champ d'application **à vérifier**. Ces règles viseraient surtout les plateformes qui fixent elles-mêmes le prix et les caractéristiques de la prestation.
- TVA sur la commission, franchise en base : à voir avec l'expert-comptable. Le seuil cité dans le business model est à revérifier.

**Sources.**

- [impots.gouv.fr, transfert d'informations en application des dispositifs DPI et DAC7](https://www.impots.gouv.fr/transfert-dinformations-en-application-des-dispositifs-dpi-dac7-plateformes-deconomie-collaborative), lue le 18 décembre 2026.
- [BOFiP, BOI-INT-AEA-30-30-10](https://bofip.impots.gouv.fr/doctrine/BOI-INT-AEA-30-30-10), vu en extrait.

**Ce que le produit fait déjà.**

- Un relevé annuel des revenus par coach et un export DAC7 sont prévus au MVP.

**Reste à trancher par l'avocat et l'expert-comptable.**

- La liste exacte des données à collecter dès l'inscription du coach, pour ne pas avoir à les redemander.
- Les obligations d'information à afficher au coach.
- L'articulation avec les données déjà collectées par Stripe.

### 9. Indépendance des coachs et risque de requalification

**Règle.**

- Un travailleur indépendant immatriculé est présumé ne pas être salarié, mais cette présomption tombe en cas de lien de subordination. Code du travail, article L8221-6. **À vérifier**.
- Obligation de vigilance du donneur d'ordre au-delà d'un certain montant (vérifier que le prestataire est déclaré). Code du travail, article L8222-1. **À vérifier**, ainsi que son application à une plateforme d'intermédiation.

**Ce que le produit fait déjà.**

- Le coach fixe son prix, ses créneaux, ses lieux et sa politique d'annulation.
- Le coach déclare son activité avec un numéro SIRET.

**Reste à trancher par l'avocat.**

- Les mécanismes qui pourraient peser dans le mauvais sens : classement lié à l'activité, coordonnées masquées, sanctions, exclusivité de fait.
- Faut-il vérifier le SIRET et demander une attestation de vigilance.
- Le cas des coachs sans statut (attendu surtout en eSport).

### 10. Assurance

**Règle.**

- Les associations, sociétés et fédérations sportives souscrivent une assurance de responsabilité civile. Code du sport, article L321-1. **Extrait**.
- L'exploitant d'un établissement d'activités physiques ou sportives souscrit une assurance couvrant sa responsabilité, celle des enseignants et celle des pratiquants. Code du sport, article L321-7. **Extrait**. Sanction à l'article L321-8 (six mois d'emprisonnement et 7 500 € d'amende selon une source secondaire) : **à vérifier**.
- Pour un coach indépendant qui exerce à domicile ou en extérieur, les sources consultées se contredisent sur l'existence d'une obligation légale personnelle. **À trancher**.

**Sources.** [Service Public, assurances pour le sport](https://www.service-public.gouv.fr/particuliers/vosdroits/f2143), vue en extrait. Les autres sources sont des fiches de préfectures et d'assureurs.

**Ce que le produit fait déjà.**

- L'attestation de responsabilité civile professionnelle du coach est demandée et contrôlée avant la mise en ligne.

**Reste à trancher par l'avocat et l'assureur.**

- L'assurance est-elle une obligation légale pour chaque coach, ou une exigence contractuelle de Train Time.
- Le suivi de la date de fin de l'attestation et le retrait de la fiche à l'expiration.
- L'assurance propre de Train Time (responsabilité civile, risques numériques) et la responsabilité de la plateforme en cas d'accident pendant une séance.

### 11. Médiation de la consommation

**Règle.**

- Tout professionnel qui vend à des consommateurs doit leur garantir un recours gratuit à un médiateur de la consommation, référencé par la commission compétente (CECMC) et compétent pour son secteur. Code de la consommation, articles L611-1 à L612-1 et L613-1. **Lu** (Service Public).
- Le nom, l'adresse postale et le site du médiateur figurent sur le site et dans les conditions générales. L'information est donnée avant le contrat, puis après une réclamation écrite restée sans solution. Articles L616-1 et R616-1. **Lu**.
- Sanction : amende administrative de 15 000 € pour une société. Article L641-1. **Lu**.

**Sources.** [Entreprendre Service Public, fiche F33338](https://entreprendre.service-public.gouv.fr/vosdroits/F33338), vérifiée par l'administration le 16 octobre 2026, lue le 18 décembre 2026.

**Ce que le produit fait déjà.** Rien : aucune vente réelle n'a lieu. Un champ est prévu dans les mentions légales.

**Reste à trancher par l'avocat.**

- Train Time doit-il désigner un médiateur pour son propre service, et chaque coach doit-il en avoir un pour ses séances. La fiche officielle ne traite pas le cas des plateformes.
- Le choix du médiateur (adhésion payante) avant l'ouverture des réservations.

### 12. Droit de rétractation et séances datées

**Règle.**

- Pour un achat à distance, le consommateur dispose de 14 jours pour se rétracter. Code de la consommation, articles L221-18 et suivants. **Lu** (Service Public).
- Exceptions : entre autres, les services pleinement exécutés avec l'accord du consommateur, et les services d'hébergement, de transport ou d'activités de loisirs fournis à une date ou à une période déterminée. Article L221-28. **Lu** pour le principe. Le numéro de l'alinéa (12°) est vu en **extrait** seulement.
- Si le consommateur n'est pas informé de son droit, le délai peut être prolongé de 12 mois. **Lu**.

**Sources.** [Service Public, fiche F10485](https://www.service-public.gouv.fr/particuliers/vosdroits/F10485), vérifiée par l'administration le 1er janvier 2026, lue le 18 décembre 2026.

**Ce que le produit fait déjà.**

- Une séance est toujours réservée pour une date et une heure précises.
- Trois politiques d'annulation au choix du coach sont prévues.

**Reste à trancher par l'avocat.**

- Une séance de coaching sportif est-elle une « activité de loisirs » au sens de l'exception. Rien de lu ne le confirme.
- Si oui : la mention à afficher avant le paiement, et l'articulation avec la politique d'annulation.
- Si non : le recueil de la demande d'exécution avant la fin du délai.
- Les cas futurs sans date fixée à l'achat (packs, abonnements).

### 13. Facturation

**Règle.**

- Une plateforme peut émettre les factures au nom et pour le compte du coach, sous réserve d'un mandat. Code général des impôts, article 289. **À vérifier**.
- Pour un particulier, une note est obligatoire à partir d'un certain montant de prestation (25 € selon un arrêté de 1983). **À vérifier**.
- Mentions obligatoires des factures, mention propre aux coachs en franchise de TVA. **À vérifier**.
- Facturation électronique : toutes les entreprises doivent pouvoir recevoir des factures électroniques depuis le 1er septembre 2026 (**Extrait**, Service Public). L'obligation d'émettre s'appliquerait aux petites entreprises et aux micro-entrepreneurs au 1er septembre 2027 (**Extrait**, sources secondaires), soit le mois du lancement public.

**Sources.** [Entreprendre Service Public, actualité sur la facturation électronique](https://entreprendre.service-public.gouv.fr/actualites/A18953), vue en extrait.

**Ce que le produit fait déjà.**

- Des factures et des reçus automatiques sont prévus au MVP. Rien n'est émis en mode test.

**Reste à trancher par l'expert-comptable et l'avocat.**

- Qui facture qui : le coach facture l'élève (par mandat donné à Train Time), Train Time facture sa commission au coach.
- Le texte du mandat de facturation dans les conditions du coach.
- Le circuit de facturation électronique pour la commission.
- Ne pas appeler « facture » un simple reçu tant que ce n'est pas réglé.

### 14. Avis en ligne

**Règle.**

- Toute personne qui collecte, modère ou diffuse des avis de consommateurs doit donner une information loyale, claire et transparente sur leur publication et leur traitement : existence ou non d'une procédure de contrôle, date de l'avis, critères de classement, motifs de refus. Code de la consommation, article L111-7-2. **Extrait** (Légifrance : version en vigueur depuis le 17 février 2024, modifiée par la loi n° 2024-449 du 21 mai 2024).
- Le détail vient du décret n° 2017-1436 du 29 septembre 2017 (articles D111-16 à D111-19 à l'origine). Numérotation actuelle **à vérifier** : une source signale un déplacement.
- Présenter des avis comme venant de vrais clients sans avoir pris de mesures pour le vérifier, ou publier de faux avis, relèverait des pratiques commerciales trompeuses. Code de la consommation, article L121-4. **À vérifier**.

**Sources.**

- [Légifrance, Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049571119) : lien issu d'un résultat de recherche, correspondance avec l'article L111-7-2 à contrôler.
- [DGCCRF, avis en ligne : attention aux faux commentaires](https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques-et-les-faq/avis-en-ligne-attention-aux-faux-commentaires), vue en extrait (page non lisible par l'outil).

**Ce que le produit fait déjà.**

- Un avis n'est possible qu'après une séance payée dans l'application. Le coach peut répondre.
- Aucun faux avis, aucune note inventée : règle permanente du projet.

**Reste à trancher par l'avocat.**

- Le contenu de la page « Comment fonctionnent les avis » : contrôle, dates, tri, délai de publication, durée de conservation, motifs de refus, absence de contrepartie.
- L'emploi de l'expression « avis vérifiés ».
- La modération d'un avis négatif contesté par le coach.

### 15. Marque et droits sur un logo généré par IA

**Règle.**

- Le droit d'auteur protège une création originale, portant l'empreinte de la personnalité de son auteur, qui est une personne physique. Code de la propriété intellectuelle, articles L111-1 et L112-1. **À vérifier**. Un logo produit par une IA sans apport créatif humain identifiable pourrait ne bénéficier d'aucun droit d'auteur. **Extrait** (sources secondaires).
- Une marque peut en principe être déposée si le signe est distinctif, licite et disponible, quelle que soit la façon dont le logo a été créé. Code de la propriété intellectuelle, articles L711-1 et suivants. **À vérifier**. **Extrait** (sources secondaires) pour l'application à un logo généré par IA.

**Sources.**

- [Ministère de l'économie (APIE), quel droit d'auteur à l'ère de l'intelligence artificielle générative ?](https://www.economie.gouv.fr/apie/quel-droit-dauteur-lere-de-lintelligence-artificielle-generative), vue en extrait.
- INPI : aucune page officielle sur ce point précis n'a été lue.

**Ce que le produit fait déjà.**

- Le point est signalé comme « à confirmer » dans la présentation du projet. Le dépôt de marque est budgété (3 classes).
- Le logo a été retravaillé en dessin vectoriel dans le dépôt : cet apport humain reste à qualifier.

**Reste à trancher par l'avocat ou un conseil en propriété industrielle.**

- Les conditions d'utilisation de l'outil d'IA qui a produit le logo : droit d'usage commercial, droit de dépôt.
- La recherche d'antériorités sur « Train Time » et sur le signe, sport et eSport compris.
- La protection du logo si le droit d'auteur ne joue pas : marque figurative, dessin ou modèle.
- Les classes à déposer.

### 16. DSA : signalement de contenus

**Règle.**

- Le règlement (UE) 2022/2065 viserait les services qui stockent des contenus fournis par leurs utilisateurs (fiches, photos, avis, messages). Son application à Train Time est à confirmer. **À vérifier**.
- Obligations attendues de tout hébergeur, citées sans relecture du texte : point de contact, conditions générales claires sur la modération, mécanisme simple de notification d'un contenu illicite, décision motivée envoyée à la personne concernée (articles 11 à 17). **À vérifier**.
- Les obligations supplémentaires des plateformes en ligne (dont la traçabilité des professionnels) ne s'appliquent pas aux micro et petites entreprises. Articles 19 et 29. **Extrait**.
- En droit français : loi n° 2004-575, article 6, modifiée par la loi n° 2024-449 du 21 mai 2024. **À vérifier**.

**Sources.** [Règlement (UE) 2022/2065 sur EUR-Lex](https://eur-lex.europa.eu/eli/reg/2022/2065/oj), lien non ouvert par l'outil ce jour.

**Ce que le produit fait déjà.**

- Un signalement sur un profil, un message ou un avis et une suspension de compte sont prévus au MVP.

**Reste à trancher par l'avocat.**

- Les obligations exactes pour une très petite structure.
- La forme du signalement (accessible sans compte, accusé de réception, motif de la décision, recours).

### 17. Données personnelles : prestataires américains, pièces justificatives, éditeur non créé

**Règle.**

- Identifier le responsable de traitement et informer les personnes au moment de la collecte. RGPD, articles 13 et 14. **À vérifier**.
- Contrat avec chaque sous-traitant. RGPD, article 28. **À vérifier**.
- Encadrer les transferts hors de l'Union européenne. RGPD, articles 44 à 49. **À vérifier**.
- Sécurité, registre, analyse d'impact, notification des violations. RGPD, articles 30, 32 à 35. **À vérifier**.

**Sources.**

- [Vercel Privacy Notice](https://vercel.com/legal/privacy-notice), lue le 18 décembre 2026 : Vercel Inc. est une société américaine, annonce sa certification au cadre de protection des données UE et États-Unis et l'usage de clauses contractuelles types.
- [Databricks, liste des sous-traitants](https://www.databricks.com/legal/databricks-subprocessors), lue le 18 décembre 2026 : la page des sous-traitants de Neon redirige vers celle-ci. La localisation est « choisie par le client », avec des réserves.
- Auth0 (Okta) et Stripe : vus en extraits seulement.

**Ce que le produit fait déjà.**

- Minimisation sur la liste d'attente, accord tracé et versionné, adresse IP non stockée en clair.
- Pièces justificatives visibles des seuls administrateurs. Base prévue en région européenne.
- Brouillons de politique de confidentialité et de registre.

**Reste à trancher.**

- **Qui est responsable de traitement et éditeur tant que la société n'existe pas.** Sans réponse, la liste d'attente ne peut pas être ouverte au public.
- L'acceptation des contrats de sous-traitance par le propriétaire, et la région réelle de chaque service (base, fonctions, fichiers, connexion).
- Faut-il une analyse d'impact avant l'ouverture des comptes.
- La durée de conservation des pièces justificatives.

### 18. Promesses commerciales : « vérifié », « certifié », « paiement protégé »

**Règle.** Une allégation fausse ou de nature à induire en erreur sur les qualités d'un service ou d'un prestataire peut constituer une pratique commerciale trompeuse. Code de la consommation, articles L121-1 et suivants. **À vérifier**.

**Ce que le produit fait déjà.**

- Le badge n'est attribué qu'après contrôle par un administrateur.
- Aucun chiffre, avis ou partenaire inventé.
- Le projet ne promet jamais une séance dans la salle de sport du client.

**Reste à trancher par l'avocat.**

- Le mot « certifié » : Train Time ne délivre aucune certification. « Diplôme et carte professionnelle contrôlés le (date) » décrit mieux ce qui est fait.
- Ce que « paiement protégé » engage réellement.
- La présentation du Programme Duo, du coach IA et des salles partenaires tant qu'ils n'existent pas.
- La comparaison avec des concurrents nommés sur le site public.

### 19. Relations avec les coachs : règlement européen sur les plateformes et les entreprises

**Règle.** Le règlement (UE) 2019/1150, applicable depuis le 12 juillet 2020, impose aux plateformes d'intermédiation des règles de transparence envers les professionnels qui les utilisent : conditions générales claires, délai avant modification, motifs de suspension, principaux paramètres du classement. **Extrait**. Le non-respect engagerait la responsabilité de la plateforme (Code de commerce, article L442-1). **Extrait**. Le détail des obligations et les allègements pour les petites entreprises sont **à vérifier**.

**Sources.** [DGCCRF, obligations juridiques spécifiques imposées aux plateformes](https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/pratiques-restrictives-de-concurrence-les-obligations-juridiques), vue en extrait.

**Ce que le produit fait déjà.** Rien de spécifique : les conditions générales du coach ne sont pas écrites.

**Reste à trancher par l'avocat.** Le contenu des conditions du coach : suspension, déréférencement, classement, modification de la commission, accès à ses données.

---

## Risques faibles

### 20. Prospection par e-mail

**Règle.** L'envoi d'e-mails de prospection à des particuliers demande leur accord préalable, donné par une action positive (case non pré-cochée). Chaque message indique l'identité de l'émetteur et un moyen simple de refuser les suivants. Code des postes et des communications électroniques, article L34-5. **Lu** (CNIL).

**Sources.** [CNIL, la prospection commerciale par courrier électronique](https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique), lue le 18 décembre 2026.

**Ce que le produit fait déjà.** Accord explicite, tracé et versionné sur la liste d'attente. Aucun e-mail n'est envoyé. Les campagnes restent des brouillons.

**Reste à trancher par l'avocat.**

- L'accord de la liste d'attente ne couvre que l'annonce de l'ouverture. Un sondage ou une lettre d'information demandent un accord distinct.
- Les messages personnels aux coachs prévus pour le recrutement : règles applicables à la prospection entre professionnels, et origine des adresses (aucune collecte de profils sur internet).

### 21. Cookies

**Règle.** Le dépôt ou la lecture d'un traceur demande l'accord préalable de l'utilisateur, sauf pour les traceurs strictement nécessaires au service demandé : authentification, sécurité, panier, mémorisation des choix, équilibrage de charge. Loi n° 78-17, article 82. **Lu** (CNIL).

**Sources.** [CNIL, cookies et autres traceurs : que dit la loi ?](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/que-dit-la-loi), lue le 18 décembre 2026.

**Ce que le produit fait déjà.** Aucun traceur publicitaire ni de mesure d'audience. Pas de bandeau, puisqu'il n'y a rien à accepter.

**Reste à surveiller.**

- La liste des fonctionnalités mentionne un « bandeau cookies » et des « statistiques d'usage » : tout ajout d'un outil de mesure change la situation.
- Les cookies déposés par des tiers intégrés (Stripe sur les pages de paiement, Auth0, polices ou vidéos externes) : à inventorier.

### 22. Mentions légales et accessibilité

**Règle.** Un site professionnel doit permettre d'identifier son éditeur et son hébergeur. Loi n° 2004-575, articles 1-1, 1-2, 6 et 19. **Lu** (Service Public). Sanction annoncée : jusqu'à 375 000 € d'amende pour une société. **Lu**. La même fiche rappelle des obligations d'accessibilité depuis le 28 juin 2025 : périmètre et exemptions **à vérifier**.

**Sources.** [Entreprendre Service Public, fiche F37351](https://entreprendre.service-public.gouv.fr/vosdroits/F37351), vérifiée par l'administration le 13 octobre 2026, lue le 18 décembre 2026.

**Ce que le produit fait déjà.** Brouillon de mentions légales avec champs à compléter. Exigences d'accessibilité inscrites dans la mission (contraste, clavier, taille des boutons).

**Reste à trancher.** L'identité de l'éditeur avant la création de la société (voir risque 17).

### 23. Crédit d'impôt pour les séances à domicile

**Règle.** Le crédit d'impôt pour l'emploi à domicile suppose le respect du régime des services à la personne. Non étudié à ce stade. **À vérifier**.

**Ce que le produit fait déjà.** Prévu en V3 seulement, « si l'éligibilité est confirmée ».

**Reste à surveiller.** Ne rien annoncer sur le site à ce sujet.

### 24. Messagerie et filtrage des coordonnées

**Règle.** Le filtrage automatique des numéros et des adresses dans les messages privés touche au secret des correspondances et à la protection des données. Références **à vérifier**.

**Ce que le produit fait déjà.** Rien : la messagerie n'est pas construite cette nuit.

**Reste à trancher par l'avocat avant de la construire.** L'information des utilisateurs, la base légale et les limites du filtrage.

---

## Références qui n'ont pas pu être vérifiées

À relire en priorité sur Légifrance par l'avocat : Code du sport, articles L212-2, L212-8, L212-10, L212-12, L321-1, L321-7, L321-8 ; Code de la consommation, articles L111-7, L111-7-2, D111-6 et suivants, L121-1 et suivants, L221-5, L221-28 ; Code monétaire et financier, articles L521-2, L521-3, L523-1 ; Code civil, articles 1146 et 1148 ; Code de la santé publique, articles L1111-8, L4113-5, L4371-1 et suivants, R4127-22 et R4127-23 ; Code général des impôts, articles 242 bis et 289 ; Code du travail, articles L7342-1 et suivants, L8221-6, L8222-1 ; Code de la propriété intellectuelle, articles L111-1, L112-1, L711-1 et suivants ; RGPD ; règlements (UE) 2019/1150, 2022/2065 et 2024/1689.

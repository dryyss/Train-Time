# Sondage auprès de 20 coachs franciliens

*Questionnaire prêt à l'emploi, grille de dépouillement et seuils de décision*

> **Statut.** Document de travail. Rien n'est envoyé et personne n'est contacté sans l'accord d'Andrys. Le sondage est mené par Andrys lui-même, un coach à la fois. Jalon du business plan : sondage terminé le 31 janvier 2027.
>
> **Tous les prix cités (15 %, 5 %, 19 € par mois) sont des propositions à confirmer.** Ils doivent être présentés comme tels aux coachs : « voici ce qu'on envisage, dis-moi ce que tu en penses », jamais « voici nos tarifs ».

## 1. À quoi sert ce sondage

Deux hypothèses du business model se vérifient avant le gros du développement. Ce sondage porte sur la première, et éclaire quatre autres sujets.

| Question à trancher | Hypothèse du dossier | Où elle est écrite |
| --- | --- | --- |
| Les coachs acceptent-ils 15 % sur les élèves amenés par la plateforme ? | Oui | `docs/01-business-model.md`, hypothèses à valider |
| Le taux de 5 % suffit-il pour qu'ils fassent payer leurs propres clients dans l'app ? | Oui, pour 30 % des séances en 2027 | `docs/02-business-plan.md`, hypothèses du scénario central |
| Quel prix pratiquent-ils vraiment, par lieu ? | 45 € en moyenne | `docs/02-business-plan.md` |
| Où exercent-ils, et que se passe-t-il avec les salles ? | Beaucoup de salles refusent les coachs extérieurs | `docs/00-presentation.md` |
| Quels outils attendent-ils en premier ? | Agenda, encaissement, factures | `docs/01-business-model.md` |
| Ont-ils diplôme, carte professionnelle et assurance à jour ? | Oui pour les coachs visés | `CLAUDE.md`, règle de vérification |

**Limite à garder en tête.** Vingt réponses donnent une tendance, pas une statistique. Un écart de deux ou trois réponses ne prouve rien. Les seuils de la partie 6 servent à décider de la suite, pas à publier des chiffres. Les résultats ne seront jamais présentés comme une étude représentative.

## 2. Qui interroger

Objectif : 20 coachs qui exercent en Île-de-France, diplômés, qui donnent ou veulent donner des séances individuelles à des particuliers.

| Critère | Répartition visée | Pourquoi |
| --- | --- | --- |
| Zone | Environ 10 à Paris, 6 en petite couronne, 4 en grande couronne | Le lancement se concentre sur Paris et la petite couronne |
| Ancienneté | Environ 6 de moins de 2 ans, 8 entre 2 et 7 ans, 6 de plus de 7 ans | La commission ne se vit pas de la même façon selon la clientèle déjà installée |
| Statut | Une majorité d'indépendants, 3 ou 4 salariés d'une salle qui ont aussi des clients à eux | Le cas des salles doit être entendu des deux côtés |
| Disciplines | Au moins 5 disciplines différentes, avec au moins 2 coachs par discipline | Le business plan prévoit 5 disciplines à forte demande, sans les nommer |
| Usage des plateformes | Au moins 5 coachs déjà inscrits sur une plateforme (Superprof, TrainMe, autre), au moins 5 qui n'en utilisent aucune | Comparer ceux qui connaissent les commissions et ceux qui n'en ont jamais payé |

Proposition de disciplines pour le panel, **à confirmer par Andrys** : musculation et remise en forme, yoga et pilates, boxe et sports de combat, course à pied et préparation physique, sports de raquette. Cette liste est une hypothèse, elle ne vient d'aucune donnée de demande.

**Comment trouver les 20 coachs.** Par le réseau personnel d'Andrys, par recommandation d'un coach à l'autre, en allant à leur rencontre (parcs, salles, organismes de formation). Pas d'aspiration de profils, pas de fichier acheté, pas de message copié-collé envoyé en nombre. Les messages types sont dans `docs/commercial/recrutement-coachs.md`.

## 3. Règles de conduite

- **Un échange en direct**, de 20 à 25 minutes, en face à face, au téléphone ou en visio. Le questionnaire se lit à voix haute. Il peut aussi être rempli par écrit si le coach préfère.
- **Consentement.** Avant de commencer, dire à quoi sert le sondage, que les réponses sont anonymes dans les résultats, et demander l'accord du coach (texte en partie 4).
- **Données personnelles.** Les réponses sont notées sous un numéro (C01 à C20). Le nom et le contact du coach sont notés à part, seulement s'il accepte d'être recontacté, et supprimés s'il le demande. Aucune réponse nominative n'est publiée ni versée dans le dépôt Git.
- **Pas de promesse.** Le service n'est pas lancé. Ne promettre ni nombre d'élèves, ni revenus, ni date ferme. La bêta est prévue en juin 2027 et l'ouverture le 6 septembre 2027 : ce sont des objectifs.
- **Pas de vente.** Le but est d'écouter. La proposition « coach fondateur » ne vient qu'à la fin, et seulement si le coach le demande ou se montre intéressé.
- **Ne pas influencer.** Lire les propositions de prix sans les défendre. Noter les mots du coach, surtout ses objections.

## 4. Le questionnaire

### Introduction à lire

> Bonjour, merci de prendre ce temps. Je m'appelle Andrys, je suis développeur et je prépare Train Time, une plateforme où des élèves pourront trouver, réserver et payer un coach diplômé, dans tous les sports. Elle n'est pas encore lancée. Avant de la construire, je veux savoir si ce que j'imagine tient la route pour des coachs comme toi.
>
> J'ai une vingtaine de questions, ça prend 20 minutes. Il n'y a pas de bonne réponse, et tu peux passer une question. Tes réponses restent anonymes : je les regroupe avec celles des autres coachs, sans ton nom. Les prix dont je vais parler sont des idées, rien n'est décidé. Tu es d'accord pour qu'on commence ?

Noter : date, numéro du coach (C01 à C20), mode d'échange (face à face, téléphone, visio, écrit), accord donné (oui ou non).

### A. Ton activité

**A1.** Quelle discipline enseignes-tu principalement ? En enseignes-tu d'autres ?
*Réponse libre.*

**A2.** Depuis combien de temps es-tu coach ?
- [ ] Moins de 2 ans
- [ ] 2 à 7 ans
- [ ] Plus de 7 ans

**A3.** Sous quel statut exerces-tu ? (plusieurs réponses possibles)
- [ ] Micro-entrepreneur
- [ ] Autre statut d'indépendant ou société
- [ ] Salarié d'une salle ou d'un club
- [ ] Autre : ...

**A4.** Le coaching est-il ton activité principale ?
- [ ] Oui, à temps plein
- [ ] Oui, mais je voudrais plus de clients
- [ ] Non, c'est un complément

**A5.** Environ combien de séances individuelles donnes-tu par semaine ? Combien aimerais-tu en donner ?
*Deux nombres.*

**A6.** Dans quelles villes ou quels arrondissements te déplaces-tu ?
*Réponse libre.*

### B. Tes prix

**B1.** Quel est ton prix pour une séance individuelle d'une heure ?

| Lieu | Prix habituel | Je ne propose pas ce lieu |
| --- | --- | --- |
| Au domicile de l'élève | ... € | [ ] |
| En extérieur | ... € | [ ] |
| En salle | ... € | [ ] |
| En visio | ... € | [ ] |

**B2.** Factures-tu des frais de déplacement ? Si oui, combien et à partir de quelle distance ?
*Réponse libre.*

**B3.** Proposes-tu une première séance à prix réduit ou offerte ?
- [ ] Oui, offerte
- [ ] Oui, à prix réduit : ... €
- [ ] Non

**B4.** Vends-tu des packs de séances ? Si oui, de combien de séances et à quel prix ?
*Réponse libre.*

**B5.** Tes clients bénéficient-ils du crédit d'impôt pour les séances à domicile (services à la personne) ?
- [ ] Oui, je suis déclaré pour ça
- [ ] Non, mais j'y pense
- [ ] Non, et ça ne m'intéresse pas
- [ ] Je ne connais pas ce dispositif

**B6.** Comment tes clients te paient-ils aujourd'hui ? (plusieurs réponses possibles)
- [ ] Espèces
- [ ] Virement
- [ ] Application de paiement entre particuliers
- [ ] Carte, avec un terminal ou un lien de paiement
- [ ] Chèque ou CESU
- [ ] Par une plateforme : ...

### C. Tes lieux d'exercice

**C1.** Où donnes-tu tes séances aujourd'hui ? Donne une part approximative.

| Lieu | Part de tes séances |
| --- | --- |
| Au domicile de l'élève | ... % |
| En extérieur (parc, terrain, stade) | ... % |
| Dans une salle où tu es salarié ou sous contrat | ... % |
| Dans une salle où tu paies un accès ou un loyer | ... % |
| Dans la salle de ton client | ... % |
| En visio | ... % |
| Chez toi ou dans ton propre studio | ... % |

**C2.** As-tu déjà voulu coacher un client dans une salle de sport où il est abonné, sans y être rattaché toi-même ? Que s'est-il passé ?
- [ ] La salle a accepté sans condition
- [ ] La salle a accepté contre un paiement ou un contrat : préciser
- [ ] La salle a refusé
- [ ] Je n'ai jamais essayé, je sais que c'est refusé
- [ ] Je n'ai jamais essayé, ça ne me concerne pas

**C3.** Si une salle a refusé : quelle raison a été donnée ? Qu'as-tu fait à la place ?
*Réponse libre. Ne pas noter le nom de la salle dans les résultats partagés, seulement son type (grande enseigne, salle indépendante, studio).*

**C4.** Si de petites salles ou des studios ouvraient leurs heures creuses aux coachs contre un montant fixe par séance, est-ce que ça t'intéresserait ?
- [ ] Oui, tout de suite
- [ ] Oui, selon le prix
- [ ] Non

**C5.** Si oui : combien serais-tu prêt à payer pour une heure dans une salle équipée ? (montant à confirmer, simple idée)
*Un montant en euros, ou « rien ».*

**C6.** As-tu une autorisation ou une habitude particulière pour coacher dans les parcs et espaces publics ? As-tu déjà eu un problème ?
*Réponse libre.*

### D. Tes clients aujourd'hui

**D1.** Comment trouves-tu tes clients ? Classe de 1 (le plus important) à 3.
- [ ] Bouche-à-oreille
- [ ] Réseaux sociaux
- [ ] La salle ou le club où je travaille
- [ ] Une plateforme : laquelle ?
- [ ] Mon site ou ma fiche sur un moteur de recherche
- [ ] Autre : ...

**D2.** Es-tu ou as-tu été inscrit sur une plateforme de mise en relation ? Si oui, laquelle, et combien te prend-elle ?
*Réponse libre. Noter le taux ou le prix déclaré, et s'il est sûr du chiffre.*

**D3.** Qu'est-ce qui t'a plu et déplu sur cette plateforme ?
*Réponse libre.*

**D4.** Sur les trois derniers mois, combien de fois as-tu eu une annulation de dernière minute ou un client qui ne vient pas ? Un impayé ?
*Deux nombres approximatifs.*

**D5.** Combien de temps passes-tu par semaine sur l'administratif (messages pour fixer les créneaux, relances de paiement, factures) ?
- [ ] Moins de 1 heure
- [ ] 1 à 3 heures
- [ ] Plus de 3 heures

### E. La commission (propositions à confirmer)

Lire le texte suivant avant les questions.

> Voici l'idée, rien n'est arrêté. L'élève paie en ligne le prix que tu fixes, sans frais en plus pour lui. L'argent est bloqué jusqu'à la séance, puis tu es payé. La plateforme garderait une commission, différente selon l'origine du client :
>
> - **15 % (à confirmer)** quand c'est la plateforme qui t'amène l'élève. Sur une séance à 45 €, tu toucherais 38,25 €.
> - **5 % (à confirmer)** quand c'est toi qui amènes ton propre client avec ton lien de réservation. Sur une séance à 45 €, tu toucherais 42,75 €. En échange : agenda, paiement en ligne, facture automatique, avis.
>
> Il n'y aurait pas d'abonnement obligatoire pour toi.

**E1.** Pour un élève que tu n'aurais pas eu sans la plateforme, une commission de 15 % te paraît :
- [ ] Acceptable, je m'inscris à ce prix
- [ ] Acceptable sous conditions : lesquelles ?
- [ ] Trop élevée, mais je discuterais
- [ ] Inacceptable

**E2.** Pour ce type d'élève, à partir de quel taux tu te dirais :

| Question | Taux |
| --- | --- |
| « C'est une bonne affaire » | ... % |
| « C'est cher, mais j'y vais quand même » | ... % |
| « C'est trop cher, je refuse » | ... % |

**E3.** Avec 15 % de commission, que ferais-tu de ton prix ?
- [ ] Je garde le même prix que pour mes autres clients
- [ ] J'augmente mon prix sur la plateforme pour compenser
- [ ] Je ne sais pas

**E4.** Pour tes clients actuels, ferais-tu passer leurs paiements par l'app avec une commission de 5 % ?
- [ ] Oui, pour tous
- [ ] Oui, pour certains : lesquels ?
- [ ] Non

**E5.** Si non ou pour certains seulement : qu'est-ce qui te ferait changer d'avis ?
*Réponse libre. Relancer si besoin : un taux plus bas, un outil précis, le paiement plus rapide, autre chose.*

**E6.** Entre ces deux formules, laquelle préférerais-tu ? (simple idée, à confirmer)
- [ ] Une commission sur chaque séance, sans abonnement
- [ ] Un abonnement mensuel fixe, sans commission : à quel prix par mois le trouverais-tu juste ? ... €
- [ ] Pouvoir choisir entre les deux

**E7.** Honnêtement : après une première séance avec un élève trouvé sur la plateforme, qu'est-ce qui te ferait continuer à passer par l'app plutôt que de t'arranger en direct ?
*Réponse libre. Question centrale : noter les mots exacts.*

**E8.** Dans combien de temps après la séance trouverais-tu normal de recevoir ton argent ?
- [ ] Le jour même
- [ ] Sous 2 à 3 jours
- [ ] Sous une semaine
- [ ] Peu importe si c'est régulier

### F. Les outils attendus

**F1.** Voici des outils possibles. Pour chacun, dis si c'est indispensable, utile ou inutile pour toi.

| Outil | Indispensable | Utile | Inutile |
| --- | --- | --- | --- |
| Agenda avec tes disponibilités et réservation en ligne | [ ] | [ ] | [ ] |
| Paiement en ligne avant la séance | [ ] | [ ] | [ ] |
| Factures et reçus automatiques | [ ] | [ ] | [ ] |
| Relevé annuel de tes revenus | [ ] | [ ] | [ ] |
| Règles d'annulation que tu choisis, appliquées automatiquement | [ ] | [ ] | [ ] |
| Page publique à ton nom avec lien de réservation | [ ] | [ ] | [ ] |
| Avis vérifiés, réservés aux élèves qui ont payé une séance | [ ] | [ ] | [ ] |
| Messagerie avec les élèves | [ ] | [ ] | [ ] |
| Rappels automatiques envoyés à l'élève | [ ] | [ ] | [ ] |
| Packs de séances prépayés | [ ] | [ ] | [ ] |
| Séances en visio intégrées | [ ] | [ ] | [ ] |
| Suivi de l'élève (programmes, notes de séance) | [ ] | [ ] | [ ] |
| Statistiques et fichier clients | [ ] | [ ] | [ ] |
| Export pour ta comptabilité | [ ] | [ ] | [ ] |

**F2.** S'il ne devait y en avoir que trois au lancement, lesquels ?
*Trois outils.*

**F3.** Quels outils utilises-tu aujourd'hui pour ton agenda, tes paiements et tes factures ? Combien te coûtent-ils par mois ?
*Réponse libre.*

**F4.** Une formule optionnelle avec mise en avant, statistiques, fichier clients et export comptable, autour de 19 € par mois (à confirmer) : est-ce que ça t'intéresserait ?
- [ ] Oui
- [ ] Peut-être, selon le nombre d'élèves que la plateforme m'amène
- [ ] Non

### G. Diplôme, carte professionnelle et assurance

Lire avant les questions.

> Sur Train Time, un coach ne serait visible qu'après vérification de son diplôme et de sa carte professionnelle, plus une attestation d'assurance. Je ne te demande aucun document aujourd'hui, seulement où tu en es.

**G1.** Quel diplôme ou quelle certification as-tu pour enseigner ?
- [ ] BPJEPS : mention ...
- [ ] Licence ou master STAPS
- [ ] DEJEPS ou DESJEPS
- [ ] CQP
- [ ] Diplôme fédéral
- [ ] Autre : ...
- [ ] Aucun pour l'instant

**G2.** As-tu une carte professionnelle d'éducateur sportif en cours de validité ?
- [ ] Oui
- [ ] Oui, mais elle est à renouveler
- [ ] Non
- [ ] Je ne sais pas

**G3.** As-tu une assurance responsabilité civile professionnelle ?
- [ ] Oui
- [ ] Non
- [ ] Je ne sais pas

**G4.** Serais-tu d'accord pour déposer ces documents en ligne et attendre leur vérification avant d'apparaître ?
- [ ] Oui, c'est normal
- [ ] Oui, si c'est rapide : quel délai te paraît acceptable ?
- [ ] Non

**G5.** Un badge « certifié » visible par les élèves, est-ce que ça a de la valeur pour toi ?
- [ ] Oui, beaucoup
- [ ] Un peu
- [ ] Non

**G6.** Quels publics acceptes-tu ? (plusieurs réponses possibles)
- [ ] Débutants
- [ ] Compétiteurs
- [ ] Enfants et adolescents
- [ ] Seniors
- [ ] Femmes enceintes
- [ ] Handisport ou sport adapté

### H. Freins et suite

**H1.** Qu'est-ce qui te ferait refuser de t'inscrire sur une plateforme comme celle-ci ? Cite jusqu'à trois raisons.
*Réponse libre. Si besoin, proposer : la commission, la peur de dépendre d'une plateforme, les avis, le délai de paiement, les démarches de vérification, le manque d'élèves au début, la concurrence d'autres coachs, la confidentialité de mes clients.*

**H2.** Qu'est-ce qui te donnerait envie d'essayer dès le début ?
*Réponse libre.*

**H3.** Si la plateforme ouvrait une période de test en juin 2027 avec un petit groupe de coachs, voudrais-tu en faire partie ?
- [ ] Oui
- [ ] Peut-être, tiens-moi au courant
- [ ] Non

**H4.** Combien de tes clients actuels pourrais-tu inviter à réserver par l'app pendant ce test ?
*Un nombre approximatif, ou « aucun ».*

**H5.** Connais-tu un ou deux coachs à qui je pourrais poser ces questions ? (Ne noter leur contact que si le coach propose de faire lui-même la mise en relation.)
*Réponse libre.*

**H6.** Y a-t-il une question que je n'ai pas posée et que j'aurais dû poser ?
*Réponse libre.*

**H7.** Acceptes-tu que je te recontacte pour te donner les résultats et des nouvelles du projet ?
- [ ] Oui : moyen de contact préféré, noté à part
- [ ] Non

### Conclusion à lire

> Merci, c'est exactement ce dont j'avais besoin. Je te rappelle que rien n'est décidé sur les prix, et que tes réponses restent anonymes. Si tu as accepté d'être recontacté, je t'enverrai un résumé des résultats.

## 5. Grille de dépouillement

Une ligne par coach, numéroté de C01 à C20. La grille se tient dans un tableur hors du dépôt Git, sans nom ni contact.

### Fiche d'identité anonyme

| N° | Discipline | Ancienneté (A2) | Statut (A3) | Zone | Séances par semaine, réelles et souhaitées (A5) | Déjà sur une plateforme (D2) |
| --- | --- | --- | --- | --- | --- | --- |
| C01 | | | | | | |
| C02 | | | | | | |
| ... | | | | | | |
| C20 | | | | | | |

### Prix et lieux

| N° | Prix domicile | Prix extérieur | Prix salle | Prix visio | Frais de déplacement | Crédit d'impôt (B5) | Lieu principal (C1) | Salle du client refusée (C2) | Intérêt salle partenaire (C4) | Prix accepté pour la salle (C5) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C01 | | | | | | | | | | |
| ... | | | | | | | | | | |

### Commission

| N° | Avis sur 15 % (E1) | Taux « bonne affaire » | Taux « cher mais j'y vais » | Taux « je refuse » | Hausse de prix pour compenser (E3) | 5 % sur ses clients (E4) | Formule préférée (E6) | Raison de rester dans l'app (E7, mots clés) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C01 | | | | | | | | |
| ... | | | | | | | | |

### Outils, vérification, suite

| N° | Trois outils prioritaires (F2) | Intérêt formule à 19 € (F4) | Diplôme (G1) | Carte pro valide (G2) | Assurance (G3) | Accepte la vérification (G4) | Freins (H1) | Veut tester en juin (H3) | Clients à inviter (H4) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C01 | | | | | | | | | |
| ... | | | | | | | | | |

### Tableau de synthèse à remplir

| Indicateur | Calcul | Résultat | Seuil (partie 6) |
| --- | --- | --- | --- |
| Acceptation de 15 % | Nombre de « acceptable » et « acceptable sous conditions » en E1, sur 20 | ... / 20 | 12 et plus : on garde |
| Refus net de 15 % | Nombre de « inacceptable » en E1 | ... / 20 | 6 et plus : alerte |
| Taux médian « cher mais j'y vais » | Médiane de E2, deuxième ligne | ... % | Comparer à 15 % |
| Taux médian « je refuse » | Médiane de E2, troisième ligne | ... % | Doit être au-dessus de 15 % |
| Coachs qui augmenteraient leur prix | Nombre de réponses « j'augmente » en E3 | ... / 20 | 10 et plus : à traiter |
| Adhésion au taux de 5 % | Nombre de « oui pour tous » et « oui pour certains » en E4 | ... / 20 | 10 et plus : on garde |
| Prix médian par lieu | Médiane de B1, par colonne | ... € | Comparer à 45 € |
| Salles qui refusent | Nombre de « refusé » ou « je sais que c'est refusé » en C2, parmi ceux qui sont concernés | ... / ... | Plus de la moitié : priorité |
| Intérêt pour les salles partenaires | Nombre de « oui » en C4 | ... / 20 | 8 et plus : à instruire |
| Carte professionnelle valide | Nombre de « oui » en G2 | ... / 20 | 16 et plus : promesse tenable |
| Assurance | Nombre de « oui » en G3 | ... / 20 | 16 et plus |
| Accord pour la vérification | Nombre de « oui » en G4 | ... / 20 | 16 et plus |
| Volontaires pour la bêta | Nombre de « oui » en H3 | ... / 20 | 8 et plus |
| Clients invités potentiels | Somme de H4 | ... | Indicatif |
| Trois outils les plus cités | Décompte de F2 | ... | Comparer au MVP |
| Trois freins les plus cités | Décompte de H1 | ... | Alimente les objections |

Toujours lire les résultats par profil : les coachs installés (plus de 7 ans) et les jeunes diplômés (moins de 2 ans) ne répondront sans doute pas de la même façon. Un résultat global peut cacher deux publics opposés.

## 6. Seuils de décision

Ces seuils sont une **proposition à valider par Andrys avant le premier entretien**, pour ne pas ajuster la règle après avoir vu les réponses. Avec 20 réponses, une décision se prend sur un écart net, pas sur une voix.

### Commission de 15 % (question E1, complétée par E2)

| Résultat | Lecture | Décision proposée |
| --- | --- | --- |
| 12 coachs ou plus acceptent, avec ou sans conditions, et le taux médian « je refuse » dépasse 15 % | L'hypothèse tient | Garder 15 % pour la bêta. Noter les conditions citées et les traiter |
| 8 à 11 coachs acceptent | Hypothèse fragile | Ne pas figer 15 %. Regarder le taux médian « cher mais j'y vais ». Préparer une variante à tester en bêta : taux plus bas, ou taux de 15 % limité aux premières séances avec un même élève puis taux réduit. Refaire le prévisionnel avec le taux médian accepté |
| **Plus de la moitié refuse** (11 coachs ou plus répondent « trop élevée » ou « inacceptable ») | L'hypothèse ne tient pas | Ne pas lancer à 15 %. Retenir comme base le taux médian « cher mais j'y vais ». Faire refaire le prévisionnel avec ce taux avant de poursuivre le développement des paiements. Étudier la formule avec abonnement si E6 la plébiscite. Le business plan doit alors être revu par Andrys, il n'est pas modifié ici |
| 6 coachs ou plus répondent « inacceptable » | Rejet de principe d'une partie du public | Lire qui refuse : si ce sont surtout les coachs installés, la plateforme vise d'abord les jeunes diplômés et le taux de 5 % devient l'argument pour les autres |

Repère pour mesurer l'effet d'un taux plus bas, calculé avec les hypothèses de `docs/01-business-model.md` (séance à 45 €, frais de paiement de 1,35 €) :

| Taux standard | Commission | Reversé au coach | Marge par séance en 2027, sans TVA | Marge par séance à partir de 2028, TVA incluse dans les prix |
| --- | --- | --- | --- | --- |
| 15 % | 6,75 € | 38,25 € | 5,40 € | 4,28 € |
| 12 % | 5,40 € | 39,60 € | 4,05 € | 3,15 € |
| 10 % | 4,50 € | 40,50 € | 3,15 € | 2,40 € |
| 8 % | 3,60 € | 41,40 € | 2,25 € | 1,65 € |

Passer de 15 % à 10 % retire environ 44 % de la marge par séance standard à partir de 2028. C'est une décision qui touche tout le prévisionnel.

### Hausse de prix pour compenser (question E3)

| Résultat | Décision proposée |
| --- | --- |
| 10 coachs ou plus augmenteraient leur prix sur la plateforme | La commission serait en réalité payée par l'élève. Vérifier si le prix affiché reste acceptable face aux prix relevés chez les concurrents (`docs/marche/concurrents.md`), et trancher la question d'un prix identique dans l'app et hors de l'app |

### Taux de 5 % sur les clients du coach (questions E4, E5, E7)

| Résultat | Lecture | Décision proposée |
| --- | --- | --- |
| 10 coachs ou plus feraient passer au moins une partie de leurs clients par l'app | L'app a une valeur d'outil | Garder le lien de réservation et le taux réduit au MVP |
| 6 à 9 coachs | Valeur d'outil incertaine | Lire E5 : si le frein est un outil manquant, le remonter dans les priorités. Si le frein est le taux, tester un taux plus bas ou un plafond mensuel |
| 5 coachs ou moins | Les coachs ne voient pas l'intérêt | L'hypothèse de 30 % de séances apportées en 2027 ne tient pas : faire refaire le prévisionnel. Ne pas compter sur les clients des coachs pour amorcer la bêta |

Si les réponses à E7 ne citent aucune raison sérieuse de rester dans l'app après la première séance, le risque de contournement est confirmé : c'est le premier risque du business plan, à traiter avant le lancement.

### Prix (question B1)

| Résultat | Décision proposée |
| --- | --- |
| Prix médian entre 40 et 50 € | L'hypothèse de 45 € tient |
| Prix médian au-dessus de 50 € | Hypothèse prudente : le volume payé par séance serait plus élevé que prévu. Signaler l'écart, ne pas changer le prévisionnel sans Andrys |
| Prix médian en dessous de 40 € | Hypothèse optimiste : faire refaire le prévisionnel avec le prix médian relevé |
| Écart de plus de 15 € entre le domicile et l'extérieur | Raisonner par lieu dans le prévisionnel et dans les pages publiques |

### Lieux et salles (questions C1 à C5)

| Résultat | Décision proposée |
| --- | --- |
| Plus de la moitié des coachs concernés se sont vu refuser l'accès à la salle de leur client | Confirme la règle du projet : ne jamais promettre une séance dans la salle du client. Le message doit être clair sur la fiche coach et à la réservation |
| 8 coachs ou plus intéressés par des salles partenaires | Ouvrir le chantier des salles partenaires après le lancement, avec le montant médian cité en C5 comme point de départ. Le montant versé à la salle reste à confirmer |
| Moins de 5 coachs intéressés | Garder les salles partenaires en présentation seulement, ne pas investir de temps avant la V2 |
| Le domicile et l'extérieur dépassent 70 % des séances déclarées | Le MVP couvre l'essentiel sans salles partenaires |

### Diplôme, carte professionnelle, assurance (questions G1 à G4)

| Résultat | Décision proposée |
| --- | --- |
| 16 coachs ou plus ont une carte professionnelle valide, une assurance, et acceptent la vérification | La promesse « coachs vérifiés » est tenable avec le vivier visé |
| 12 à 15 coachs | Tenable, mais prévoir un accompagnement : expliquer comment obtenir ou renouveler la carte, prévoir un statut « en cours de vérification » invisible des élèves |
| Moins de 12 coachs | Alerte : soit le panel a été mal choisi, soit le vivier réellement vérifiable est plus petit que prévu. Revoir l'objectif de 50 coachs fondateurs et attendre l'avis de l'avocat sur les coachs non diplômés |
| Des coachs refusent la vérification | Ne pas assouplir la règle : elle est inscrite dans `CLAUDE.md` |

### Outils (questions F1 et F2)

| Résultat | Décision proposée |
| --- | --- |
| Les trois outils les plus cités sont déjà au MVP (agenda, paiement, factures) | Pas de changement |
| Un outil prévu en V2 est cité par 10 coachs ou plus dans leur trio de tête | Le proposer à Andrys comme candidat à avancer, sans toucher seul à la liste des fonctionnalités |
| Un outil du MVP est jugé inutile par 12 coachs ou plus | Candidat à repousser en V2 si le planning glisse |

### Bêta (questions H3 et H4)

| Résultat | Décision proposée |
| --- | --- |
| 8 coachs ou plus veulent tester en juin | Le recrutement des 50 coachs fondateurs est plausible avec le même discours : il faudra interroger environ 125 coachs à ce rythme |
| Moins de 5 coachs | Revoir le discours et l'offre « coach fondateur » avant de recruter davantage |

## 7. Après le sondage

1. Remplir la grille et le tableau de synthèse, par profil.
2. Écrire une page de résultats dans `docs/commercial/`, sans aucun nom, avec le nombre exact de répondants et la mention « sondage qualitatif auprès de 20 coachs, non représentatif ».
3. Appliquer les seuils de la partie 6 et noter chaque décision dans `DECISIONS.md` (par Andrys ou le chef de projet).
4. Envoyer un résumé aux coachs qui ont accepté d'être recontactés, un par un.
5. Mettre à jour `docs/commercial/recrutement-coachs.md` avec les objections réellement entendues.
6. Supprimer les contacts des coachs qui ne veulent pas être recontactés.

Aucun résultat de ce sondage ne doit être utilisé dans une publication comme un chiffre de marché (par exemple « 80 % des coachs approuvent Train Time »).

> **Brouillon à valider par un avocat. Ce texte n'a aucune valeur juridique en l'état.**

# Questions pour l'avocat

Mise à jour : 18 décembre 2026. Les questions sont classées par ordre de priorité. Chaque question renvoie au risque correspondant dans `risques.md`. Le rendez-vous est prévu au jalon du 15 février 2027 (avis sur les coachs, les conditions générales et les spécialistes).

À apporter au rendez-vous : la présentation du projet, le business model, la liste des fonctionnalités MVP, le schéma du circuit de paiement envisagé, les sept brouillons de ce dossier.

## Priorité 1. Avant de mettre quoi que ce soit en ligne

1. **Éditeur et responsable avant la société.** La société n'est pas créée. Qui peut être l'éditeur du site et le responsable de la liste d'attente d'ici là, et avec quelles mentions ? Que devient la liste au moment où la société est créée (transfert des données, nouvelle information des inscrits) ? *(risque 17)*
2. **Liste d'attente.** Le texte d'accord `2026-12-v1` et la mention d'information sont-ils suffisants ? La mention « réservée aux 18 ans et plus » suffit-elle sans contrôle de l'âge ? Faut-il une confirmation par e-mail ? Combien de temps garder la preuve de l'accord après une désinscription ? *(risque 20)*
3. **Promesses du site.** Peut-on écrire « coachs vérifiés », « certifié », « paiement protégé », « avis vérifiés » sur un site de pré-lancement ? Comment présenter le Programme Duo, le coach IA et les salles partenaires, qui n'existent pas encore ? Peut-on nommer et comparer des concurrents ? *(risque 18)*

## Priorité 2. Avant d'écrire le cœur du produit

4. **Qui peut coacher contre rémunération.** Confirmer le cadre du Code du sport (diplôme, déclaration, carte professionnelle, honorabilité) et la liste des pièces que Train Time doit contrôler. *(risque 1)*
5. **Responsabilité de la plateforme.** Si un coach non qualifié, ou dont la carte a expiré, exerce par Train Time : la plateforme risque-t-elle une sanction pénale ou civile ? Le simple contrôle visuel de la carte suffit-il, ou faut-il vérifier auprès de l'administration ? Faut-il vérifier que chaque sport proposé entre dans les prérogatives du diplôme ? *(risque 1)*
6. **Coachs non diplômés.** Peut-on en référencer, pour quelles activités, sous quel nom ? Qu'en est-il des stagiaires en formation, du yoga, du pilates, de la danse, de la préparation mentale ? Le prévisionnel ne compte que des diplômés : cette prudence doit-elle rester définitive ? *(risque 2)*
7. **Circuit de l'argent.** Avec Stripe Connect, quel montage garantit que Train Time n'encaisse pas pour le compte de tiers sans statut ? Peut-on retenir l'argent jusqu'à la séance, combien de temps, et qui le détient ? Train Time doit-il être déclaré agent d'un prestataire de paiement ? *(risque 3)*
8. **Qui vend la séance.** Le contrat de séance est-il conclu entre l'élève et le coach, Train Time étant intermédiaire ? Quelles conséquences sur les conditions générales, la responsabilité en cas d'accident, les remboursements et la TVA ? *(risque 7)*
9. **Statut de plateforme en ligne.** Quelles informations afficher à l'élève : classement des coachs, mise en avant payante, commission, qualité de professionnel du coach, droits et obligations de chacun ? *(risque 7)*
10. **Séances avec des mineurs.** Les comptes sont réservés aux majeurs, mais un parent pourrait réserver pour son enfant. Est-ce possible dès le lancement, et à quelles conditions (accord, présence, coach autorisé, assurance) ? Sinon, faut-il l'interdire dans les conditions générales ? *(risque 4)*
11. **Droit de rétractation.** Une séance de coaching sportif réservée pour une date précise entre-t-elle dans l'exception des activités de loisirs datées ? Quelle mention afficher avant le paiement, et comment l'articuler avec les trois politiques d'annulation ? *(risque 12)*
12. **Indépendance des coachs.** Quels mécanismes du produit (classement lié à l'activité, coordonnées masquées, suspension, commission différente selon l'origine du client) créent un risque de requalification ou de pratique restrictive ? Faut-il contrôler le SIRET et demander une attestation de vigilance ? *(risques 9 et 19)*

## Priorité 3. Avant la bêta de juin 2027

13. **Conditions générales.** Rédaction des conditions pour l'élève et pour le coach : rôle de Train Time, annulation, remboursement, litiges, suspension, déréférencement, modification de la commission, mandat de facturation. *(risques 7, 13 et 19)*
14. **Médiation de la consommation.** Train Time doit-il désigner un médiateur pour son service ? Chaque coach doit-il en avoir un ? Lequel choisir ? *(risque 11)*
15. **Assurance.** L'assurance de responsabilité civile professionnelle est-elle une obligation légale pour un coach indépendant à domicile ou en extérieur, ou une exigence que Train Time pose par contrat ? Quelle assurance Train Time doit-il souscrire pour lui-même ? *(risque 10)*
16. **DAC7 et obligations des plateformes.** Quelles données collecter sur chaque coach dès son inscription ? Quelles informations lui donner sur ses obligations fiscales et sociales ? Quelles obligations sociales pèsent sur Train Time ? *(risque 8, avec l'expert-comptable)*
17. **Facturation.** Qui facture qui ? Le mandat de facturation est-il la bonne solution ? Comment traiter la facturation électronique au lancement ? *(risque 13, avec l'expert-comptable)*
18. **Avis.** Que doit contenir la page d'information sur les avis ? Peut-on refuser ou retirer un avis, et dans quels cas ? *(risque 14)*
19. **Signalements.** Quelles obligations pour une très petite plateforme : forme du signalement, délais, motivation des décisions, conservation ? *(risque 16)*
20. **Données personnelles.** Validation de la politique de confidentialité et du registre. Faut-il une analyse d'impact avant l'ouverture des comptes ? Combien de temps garder les pièces justificatives d'un coach, y compris refusé ? Quel est le rôle de Stripe pour chaque traitement ? Les garanties de transfert des prestataires américains sont-elles suffisantes ? *(risque 17)*
21. **Marque et logo.** Le logo a été généré avec une IA puis redessiné. Qui en détient les droits ? Peut-on déposer la marque « Train Time » (nom et logo), dans quelles classes, eSport compris ? Y a-t-il des antériorités ? *(risque 15)*
22. **Mentions légales.** Validation du brouillon, y compris les informations à donner sur l'hébergeur. *(risque 22)*

## Priorité 4. Avant la V2 (2028)

23. **Données de santé.** Où passe la limite pour le profil élève (objectifs, niveau), les champs libres et les comptes rendus du coach ? Que faut-il mettre en place avant le coach IA : consentement explicite, hébergement certifié, analyse d'impact, mentions ? *(risque 5)*
24. **Coach IA.** Comment éviter le conseil médical et la qualification de dispositif médical ? Quelles obligations de transparence ? *(risque 5)*
25. **Programme Duo.** Un abonnement forfaitaire payé par un diététicien, un psychologue ou un kinésithérapeute est-il compatible avec leurs règles ? Un paiement unique du client pour le coach et le professionnel de la nutrition est-il possible sans partage d'honoraires ? Le badge Duo et l'envoi de clients entre eux posent-ils un problème de compérage ? À quelles conditions partager le suivi d'un client ? *(risque 6)*
26. **Conseils alimentaires par un coach.** Jusqu'où un coach sportif peut-il aller sans empiéter sur la profession de diététicien ? *(risque 6)*
27. **Compte parent.** Conditions du compte mineur rattaché à un parent, accès du parent aux échanges. *(risque 4)*
28. **Messagerie.** Le filtrage automatique des coordonnées dans les messages privés est-il possible, et avec quelle information ? *(risque 24)*
29. **Crédit d'impôt.** Les séances à domicile payées par la plateforme peuvent-elles ouvrir droit au crédit d'impôt pour l'emploi à domicile, et à quelles conditions ? *(risque 23)*

## Les deux questions eSport (prévues par le plan eSport, à poser dès le premier rendez-vous)

30. **Paiement par un mineur.** Un mineur peut-il payer seul une séance de coaching de jeu vidéo en ligne ? Le compte doit-il être rattaché à un parent qui valide et paie jusqu'à 18 ans ? *(risque 4)*
31. **Statut du coach gaming.** Le coaching de jeux vidéo échappe-t-il bien à la carte professionnelle d'éducateur sportif ? Quel statut exiger d'un coach gaming (numéro SIRET, micro-entreprise), et que faire des coachs qui n'en ont pas encore ? Un coach mineur est-il exclu ? *(risques 2 et 9)*

## Questions pour l'expert-comptable (à ne pas poser à l'avocat seul)

- Franchise de TVA en 2027 : seuil applicable et mention à porter.
- TVA sur la commission quand le coach est en franchise.
- Traitement comptable des sommes qui transitent par Stripe.
- Calendrier et outil de facturation électronique.
- Déclaration annuelle des revenus des coachs : format, calendrier, outil.

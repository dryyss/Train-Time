> **Brouillon à valider par un avocat. Ce texte n'a aucune valeur juridique en l'état.**

# Points de vigilance pour le développement

Mise à jour : 18 décembre 2026. Liste de contrôle à relire avant chaque fusion. Les raisons et les sources sont dans `risques.md`. En cas de doute, choisir l'option qui collecte le moins et qui promet le moins.

## Liste d'attente

- [ ] Seuls ces champs existent : rôle, prénom, e-mail, ville, sport, case « coach gaming ». Pas de nom, de téléphone, d'âge ni de champ libre.
- [ ] La case d'accord n'est jamais cochée d'avance. Le refus est vérifié côté serveur, pas seulement dans le navigateur.
- [ ] Le texte affiché est exactement celui de `texte-consentement-liste-attente.md`, version `2026-12-v1`.
- [ ] Sont enregistrés : l'accord, sa date et son heure, la version du texte.
- [ ] Changer un mot du texte crée une nouvelle version. Une version publiée ne se modifie pas.
- [ ] La case « coach gaming » est séparée de la case d'accord et jamais cochée d'avance.
- [ ] L'adresse IP n'est écrite nulle part en clair : ni en base, ni dans les journaux applicatifs.
- [ ] L'empreinte de l'adresse IP utilise un sel secret (dans `.env.local`), a une durée de vie courte et ne sert qu'à limiter les envois.
- [ ] La mention d'information et le lien vers la politique de confidentialité sont visibles sous le formulaire.
- [ ] Une inscription en double avec le même e-mail ne révèle pas que l'adresse est déjà inscrite.
- [ ] Une désinscription est possible et supprime les informations de la personne.
- [ ] Aucun e-mail n'est envoyé sans décision du propriétaire. Pas d'envoi automatique à l'inscription.
- [ ] La liste ne sert à rien d'autre qu'à prévenir de l'ouverture : pas de sondage, pas de lettre d'information, pas d'import dans un autre outil.
- [ ] L'export de la liste est réservé aux administrateurs.

## Comptes

- [ ] Les comptes sont réservés aux majeurs : mention claire à l'inscription. Aucun champ ni parcours pour un mineur.
- [ ] La « réservation pour un proche » n'est pas construite tant que l'avocat n'a pas répondu.
- [ ] L'acceptation des conditions est une action distincte, tracée avec la date et la version du texte.
- [ ] Aucun mot de passe n'est stocké ni journalisé côté Train Time (connexion par Auth0).
- [ ] Le locataire Auth0, la base Neon, les fonctions et le stockage de fichiers sont dans une région de l'Union européenne. La région réelle est notée dans `registre-traitements.md`.
- [ ] Aucune connexion par un réseau social n'est ajoutée sans vérifier quelles données elle rapporte.
- [ ] Le profil élève ne contient aucun champ de santé : pas de poids, de taille, de blessure, de pathologie, de grossesse. La liste des objectifs évite « perte de poids » et « reprise après blessure ».
- [ ] Les filtres de recherche d'un élève (par exemple « femmes enceintes », « handisport ») ne sont pas enregistrés sur son compte.
- [ ] Les champs libres rappellent de ne pas écrire d'information de santé.

## Suppression et export du compte

- [ ] Chaque utilisateur peut exporter ses données depuis ses réglages, dans un format lisible.
- [ ] Chaque utilisateur peut demander la suppression de son compte depuis ses réglages.
- [ ] La suppression efface ou rend anonyme tout ce qui n'a pas à être gardé, et ne garde que ce que la loi impose (factures).
- [ ] La suppression retire aussi les fichiers téléversés et le compte chez Auth0.
- [ ] Les durées de conservation du registre sont appliquées par le code (tâche planifiée), pas à la main.

## Dossier du coach et pièces justificatives

- [ ] Diplôme, carte professionnelle, pièce d'identité et attestation d'assurance sont stockés dans un espace privé, sans adresse publique devinable.
- [ ] L'accès à une pièce passe par le serveur, qui vérifie le rôle administrateur à chaque demande. Les liens sont temporaires.
- [ ] Le coach ne voit que ses propres pièces. Aucun élève, aucun autre coach, aucun visiteur ne peut y accéder, y compris par l'API de Payload.
- [ ] Un test automatique vérifie qu'une pièce n'est pas accessible sans être administrateur.
- [ ] Les pièces n'apparaissent ni dans les e-mails, ni dans les journaux, ni dans les messages d'erreur, ni dans les données de démonstration.
- [ ] Les types et la taille des fichiers sont limités. Le nom d'origine du fichier n'est pas exposé.
- [ ] La date de fin de validité de la carte professionnelle et de l'assurance est enregistrée. À l'expiration, la fiche n'est plus visible.
- [ ] La décision de vérification est prise par un administrateur, avec la date et l'auteur. Aucune validation automatique.
- [ ] Les pièces d'une candidature refusée sont supprimées dans le délai prévu.
- [ ] Les données de test n'utilisent aucune pièce ni identité réelle.

## Fiche publique du coach

- [ ] Un coach n'est visible qu'après contrôle du diplôme et de la carte professionnelle par un administrateur. Par défaut : non visible.
- [ ] Le mot « certifié » n'apparaît pas avant ce contrôle. Tant que l'avocat n'a pas validé le terme, préférer « diplôme et carte professionnelle contrôlés ».
- [ ] Aucun coach non diplômé n'est affiché.
- [ ] L'adresse personnelle du coach, son e-mail et son téléphone ne sont jamais publics.
- [ ] La fiche ne contient ni faux avis, ni note par défaut, ni chiffre inventé (« 200 élèves », « top coach »).
- [ ] Une page locale ou une fiche n'est indexée par les moteurs que s'il y a un vrai coach vérifié à montrer.
- [ ] Les coachs de démonstration sont clairement fictifs et absents de la production.

## Lieux et promesses

- [ ] Le lieu d'une séance est celui que le coach a déclaré. Le produit ne promet jamais une séance dans la salle de sport du client.
- [ ] « Salle partenaire » n'est proposé que si une salle a réellement signé. Aucun partenaire inventé.
- [ ] L'adresse d'une séance à domicile n'est montrée à l'autre partie qu'après la réservation.
- [ ] Le Programme Duo, le coach IA, l'eSport et le crédit d'impôt sont présentés comme des projets, sans date ferme ni promesse de résultat.
- [ ] Les mots « garantie », « séquestre », « assurance incluse » et « tiers de confiance » ne sont pas employés.
- [ ] Aucun conseil médical ni nutritionnel n'est affiché par le produit.

## Réservation et paiement

- [ ] Stripe reste en mode test. Une clé qui commence par `sk_live` ou `pk_live` arrête le paiement.
- [ ] Les données de carte ne passent jamais par les serveurs de Train Time : saisie sur les composants de Stripe uniquement.
- [ ] Aucun numéro de carte ni IBAN n'est stocké ou journalisé. Seuls les identifiants techniques de Stripe sont gardés.
- [ ] L'argent de l'élève ne transite pas par un compte bancaire de Train Time. Le montage Stripe Connect retenu est noté dans une décision d'architecture, avec la mention « à valider par l'avocat ».
- [ ] La signature des notifications de Stripe est vérifiée. Un même événement n'est pas traité deux fois.
- [ ] La commission et les prix sont des réglages, jamais des constantes dans le code.
- [ ] Le prix affiché à l'élève est le prix total qu'il paie. Aucun frais n'apparaît à la dernière étape.
- [ ] Avant le paiement, l'élève voit : le coach, la date, l'heure, le lieu, le prix, la politique d'annulation.
- [ ] Le bouton de paiement dit clairement que la commande oblige à payer (par exemple « Payer la séance »).
- [ ] Un emplacement est prévu, avant le paiement, pour la mention sur le droit de rétractation que l'avocat fournira.
- [ ] Le document remis après paiement s'appelle « reçu », pas « facture », tant que la facturation n'est pas validée.
- [ ] Le numéro fiscal et les autres données fiscales des coachs ne sont pas collectés tant que la liste exacte n'est pas confirmée. Le schéma prévoit leur place, chiffrée.

## Avis

- [ ] Un avis n'est possible que pour une séance payée et réalisée, une seule fois par séance. La règle est vérifiée côté serveur.
- [ ] L'avis affiche sa date et la date de la séance.
- [ ] Le coach peut répondre publiquement.
- [ ] Aucun avis n'est créé, importé ou modifié par Train Time. Aucun avis dans les données de démonstration en production.
- [ ] Aucun avantage n'est proposé en échange d'un avis.
- [ ] Un avis peut être signalé. Un retrait est motivé et tracé.
- [ ] Le tri des avis est par date par défaut. Tout autre tri est expliqué.
- [ ] L'expression « avis vérifiés » attend la validation de l'avocat et la page d'explication.

## Signalements et modération

- [ ] Un moyen simple de signaler un contenu existe, avec un accusé de réception.
- [ ] Chaque décision (retrait, suspension) enregistre son motif, sa date et son auteur.
- [ ] La personne concernée est informée de la décision et de son motif.

## Cookies et traceurs

- [ ] Aucun traceur publicitaire, aucun outil de mesure d'audience, aucun pixel de réseau social.
- [ ] Aucun script tiers chargé sans nécessité : polices hébergées localement, pas de vidéo ni de carte externe intégrée sans accord préalable.
- [ ] Le script de Stripe n'est chargé que sur les pages de paiement.
- [ ] Tout nouveau cookie est ajouté au tableau de la politique de confidentialité avant la fusion.
- [ ] Si un outil de mesure est ajouté un jour : accord préalable, refus aussi simple que l'acceptation, rien de déposé avant le choix.

## Sécurité et journaux

- [ ] Aucun secret dans le dépôt. `.env.example` à jour, sans valeur.
- [ ] Les journaux ne contiennent ni e-mail complet, ni adresse IP, ni contenu de formulaire, ni pièce.
- [ ] Chaque route vérifie côté serveur que l'utilisateur a le droit de voir la donnée demandée (un élève ne lit pas la séance d'un autre).
- [ ] Les collections Payload ont des règles d'accès explicites. Rien n'est lisible publiquement par défaut.
- [ ] Les comptes administrateurs sont nominatifs. La double authentification est prévue pour les administrateurs et les coachs.
- [ ] La base de production ne sert jamais aux tests. Aucune donnée réelle dans les jeux d'essai.

## Textes juridiques dans le produit

- [ ] Les pages « Mentions légales » et « Politique de confidentialité » affichent leurs champs `[À COMPLÉTER]` tels quels tant que la société n'est pas créée. Aucune raison sociale, aucun SIRET, aucune adresse, aucun nom de médiateur inventés.
- [ ] Ces pages portent la mention « brouillon » et ne sont pas indexées par les moteurs tant qu'elles ne sont pas validées.
- [ ] Les liens vers ces pages sont présents dans le pied de page de toutes les pages.
- [ ] Une adresse de contact existe pour les demandes sur les données personnelles avant toute mise en ligne.

## Ce qui ne se construit pas sans l'avis de l'avocat

- [ ] Coachs non diplômés ou stagiaires.
- [ ] Réservation pour un enfant, compte mineur.
- [ ] Tout champ ou toute fonction touchant à la santé, coach IA.
- [ ] Programme Duo dans l'application, profils de professionnels de santé.
- [ ] Messagerie avec filtrage automatique des coordonnées.
- [ ] Paiement réel.
- [ ] Envoi d'e-mails aux inscrits de la liste d'attente.

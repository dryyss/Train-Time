> **Brouillon à valider par un avocat. Ce texte n'a aucune valeur juridique en l'état.**

# Registre simplifié des traitements

Mise à jour : 18 décembre 2026. Ce registre décrit ce que le produit fait ou fera à court terme. Il doit être relu à chaque nouvelle collecte de données. Les durées sont des propositions à confirmer.

## Identité

| Rubrique | Contenu |
| --- | --- |
| Responsable de traitement | `[À COMPLÉTER : raison sociale, adresse, immatriculation. Société non créée à ce jour]` |
| Représentant | `[À COMPLÉTER : représentant légal]` |
| Contact données personnelles | `[À COMPLÉTER : adresse e-mail dédiée]` |
| Délégué à la protection des données | `[À CONFIRMER par l'avocat : désignation obligatoire ou non]` |

## Vue d'ensemble

| N° | Traitement | État au 18 décembre 2026 |
| --- | --- | --- |
| T1 | Liste d'attente | En cours de construction, non publié |
| T2 | Limitation des envois abusifs | En cours de construction, non publié |
| T3 | Comptes et connexion | Prévu (à l'ouverture) |
| T4 | Dossier de vérification des coachs | Prévu (à l'ouverture) |
| T5 | Fiche publique du coach | Prévu (à l'ouverture) |
| T6 | Réservations et séances | Prévu (à l'ouverture) |
| T7 | Paiements, versements et remboursements | Prévu, en mode test uniquement |
| T8 | Factures, comptabilité et déclaration fiscale | Prévu (à l'ouverture) |
| T9 | Avis | Prévu (à l'ouverture) |
| T10 | Litiges, signalements et modération | Prévu (à l'ouverture) |
| T11 | Administration et journaux techniques | En cours |
| T12 | Demandes d'exercice de droits | Dès la mise en ligne de la liste d'attente |

## T1. Liste d'attente

| Rubrique | Contenu |
| --- | --- |
| Finalité | Prévenir par e-mail de l'ouverture de Train Time. Chiffres globaux par ville et par sport pour préparer l'ouverture |
| Base légale | Consentement (case non pré-cochée, texte versionné `2026-12-v1`) |
| Données | Rôle (élève ou coach), prénom, e-mail, ville, sport, case « coach gaming », accord, date de l'accord, version du texte |
| Personnes concernées | Personnes majeures intéressées par le service, futurs élèves et futurs coachs |
| Destinataires | Administrateurs de Train Time. Sous-traitants : Vercel (hébergement), Neon (base). Prestataire d'envoi d'e-mails : `[À COMPLÉTER : aucun retenu à ce jour]` |
| Transferts hors UE | Possibles vers les États-Unis (sociétés américaines), garanties à lire sur les contrats |
| Durée | Jusqu'à la désinscription, au plus tard 3 ans après l'inscription. Preuve de l'accord et du retrait : `[À COMPLÉTER : proposition 3 ans après la désinscription]` |
| Sécurité | Connexion chiffrée, base à accès restreint, accès à la liste réservé aux administrateurs, export limité, aucun envoi sans décision du propriétaire |

## T2. Limitation des envois abusifs

| Rubrique | Contenu |
| --- | --- |
| Finalité | Empêcher les inscriptions automatisées ou répétées sur le formulaire |
| Base légale | Intérêt légitime (sécurité du service) |
| Données | Empreinte salée de l'adresse IP, date. L'adresse IP n'est pas stockée en clair |
| Personnes concernées | Toute personne qui envoie le formulaire |
| Destinataires | Aucun, traitement technique interne. Sous-traitants : Vercel, Neon |
| Durée | `[À COMPLÉTER : durée appliquée dans le code, proposition 30 jours au plus]` |
| Sécurité | Sel secret hors du dépôt, rotation possible du sel, empreinte non réversible sans le sel, aucune réutilisation à d'autres fins |

## T3. Comptes et connexion

| Rubrique | Contenu |
| --- | --- |
| Finalité | Créer un compte élève ou coach, s'y connecter, gérer son profil |
| Base légale | Exécution du contrat (conditions d'utilisation) |
| Données | Identifiant Auth0, e-mail, prénom, nom, rôle, dates de création et de dernière connexion, acceptation des conditions (date et version) |
| Personnes concernées | Élèves et coachs majeurs |
| Destinataires | Administrateurs. Sous-traitants : Auth0 (connexion), Vercel, Neon |
| Transferts hors UE | Possibles vers les États-Unis, garanties à lire sur les contrats |
| Durée | Durée du compte. Suppression à la demande, ou après 2 ans sans connexion et un avertissement `[À CONFIRMER]` |
| Sécurité | Mots de passe jamais connus de Train Time (gérés par Auth0), sessions sécurisées, double authentification prévue pour les coachs et les administrateurs |

## T4. Dossier de vérification des coachs

| Rubrique | Contenu |
| --- | --- |
| Finalité | Contrôler qu'un coach peut exercer contre rémunération avant de le rendre visible : diplôme, carte professionnelle, assurance |
| Base légale | Exécution du contrat avec le coach et intérêt légitime (protection des élèves) `[À CONFIRMER]` |
| Données | Identité, copie du diplôme, copie de la carte professionnelle (numéro, date de fin de validité), attestation d'assurance (assureur, date de fin), décision de l'administrateur, date et auteur du contrôle |
| Personnes concernées | Coachs |
| Destinataires | Administrateurs uniquement. Jamais le public, jamais les élèves. Sous-traitants : Vercel (fichiers), Neon |
| Durée | Tant que le coach est actif, avec remplacement des pièces à chaque renouvellement. Après fermeture du compte : `[À COMPLÉTER]`. Candidature refusée : suppression sous 3 mois `[À CONFIRMER]` |
| Sécurité | Stockage privé sans adresse publique, liens d'accès temporaires, contrôle du rôle côté serveur, journal des consultations, types et tailles de fichiers limités, aucune pièce dans les e-mails ni dans les journaux |

## T5. Fiche publique du coach

| Rubrique | Contenu |
| --- | --- |
| Finalité | Présenter le coach aux élèves et permettre la recherche |
| Base légale | Exécution du contrat avec le coach |
| Données | Prénom, présentation, photo, sports, prix, lieux d'exercice, disponibilités, statut de vérification, note moyenne |
| Personnes concernées | Coachs vérifiés |
| Destinataires | Public, moteurs de recherche. Sous-traitants : Vercel, Neon |
| Durée | Tant que le coach est visible. Retrait immédiat en cas de suspension, de fermeture du compte ou de pièce expirée |
| Sécurité | Publication seulement après contrôle par un administrateur, adresse précise du coach jamais publiée, champs libres modérés |

## T6. Réservations et séances

| Rubrique | Contenu |
| --- | --- |
| Finalité | Réserver un créneau, organiser la séance, en garder l'historique |
| Base légale | Exécution du contrat |
| Données | Élève, coach, date, heure, lieu, prix, statut (demandée, confirmée, réalisée, annulée), historique des changements |
| Personnes concernées | Élèves et coachs |
| Destinataires | L'élève et le coach concernés, administrateurs. Sous-traitants : Vercel, Neon |
| Durée | Durée du compte, puis archivage limité `[À COMPLÉTER]` |
| Sécurité | Chaque utilisateur ne voit que ses propres séances, contrôle d'accès côté serveur, adresse d'une séance à domicile visible seulement après réservation |

## T7. Paiements, versements et remboursements

| Rubrique | Contenu |
| --- | --- |
| Finalité | Encaisser le prix de la séance, verser sa part au coach, prélever la commission, rembourser |
| Base légale | Exécution du contrat. Obligations légales du prestataire de paiement |
| Données | Montant, devise, dates, statut, identifiants techniques Stripe (client, paiement, compte connecté), commission. Aucun numéro de carte ni coordonnée bancaire complète chez Train Time |
| Personnes concernées | Élèves (payeurs), coachs (bénéficiaires) |
| Destinataires | Stripe (qui collecte lui-même les données de carte, l'identité et les coordonnées bancaires des coachs), administrateurs |
| Transferts hors UE | Possibles (groupe Stripe), garanties à lire sur le contrat |
| Durée | Pièces comptables : 10 ans. Données techniques : `[À COMPLÉTER]` |
| Sécurité | Saisie de la carte sur les composants de Stripe, clés en variables d'environnement, mode test uniquement tant que le propriétaire ne décide pas autrement, vérification de la signature des notifications Stripe, journal des paiements |

## T8. Factures, comptabilité et déclaration fiscale

| Rubrique | Contenu |
| --- | --- |
| Finalité | Établir factures et reçus, tenir la comptabilité, déclarer chaque année à l'administration fiscale les revenus des coachs (dispositif dit DAC7), informer chaque coach du montant déclaré |
| Base légale | Obligation légale |
| Données | Identité et adresse du coach, numéro SIRET, numéro fiscal, date de naissance, montants perçus et commissions par période, identifiant du compte de versement `[liste exacte À CONFIRMER]` |
| Personnes concernées | Coachs, élèves (factures et reçus) |
| Destinataires | Administration fiscale, expert-comptable, administrateurs |
| Durée | 10 ans pour les pièces comptables. Données de la déclaration : `[À COMPLÉTER : durée légale]` |
| Sécurité | Accès réservé aux administrateurs, export chiffré, numéro fiscal chiffré en base |

## T9. Avis

| Rubrique | Contenu |
| --- | --- |
| Finalité | Permettre à un élève de noter et de commenter une séance payée, permettre au coach de répondre |
| Base légale | Exécution du contrat et intérêt légitime (information des élèves) |
| Données | Note, texte, date de l'avis, date de la séance, prénom de l'auteur, réponse du coach, statut de modération |
| Personnes concernées | Élèves, coachs |
| Destinataires | Public, administrateurs |
| Durée | Tant que la fiche du coach est en ligne. Suppression ou anonymisation si l'auteur ferme son compte `[À CONFIRMER]` |
| Sécurité | Un seul avis par séance payée, contrôle côté serveur, signalement possible, modération tracée, rappel de ne pas publier d'information de santé ni de donnée sur un tiers |

## T10. Litiges, signalements et modération

| Rubrique | Contenu |
| --- | --- |
| Finalité | Traiter un litige sur une séance, un signalement de contenu ou de comportement, suspendre un compte |
| Base légale | Obligation légale et intérêt légitime |
| Données | Auteur, personne ou contenu visé, description, pièces jointes, décision, motif, dates |
| Personnes concernées | Élèves, coachs, auteurs de signalements |
| Destinataires | Administrateurs. Autorités si la loi l'impose |
| Durée | `[À COMPLÉTER : proposition 5 ans après la clôture]` |
| Sécurité | Accès réservé aux administrateurs, décisions motivées et tracées |

## T11. Administration et journaux techniques

| Rubrique | Contenu |
| --- | --- |
| Finalité | Administrer le service (back-office Payload), diagnostiquer les erreurs, sécuriser |
| Base légale | Intérêt légitime |
| Données | Comptes administrateurs (e-mail, mot de passe haché), journaux d'accès et d'erreurs, actions d'administration |
| Personnes concernées | Administrateurs, utilisateurs du site |
| Destinataires | Administrateurs. Sous-traitants : Vercel, Neon |
| Durée | `[À COMPLÉTER : proposition 6 mois pour les journaux]` |
| Sécurité | Comptes nominatifs, double authentification, aucun e-mail ni pièce en clair dans les journaux, secrets hors du dépôt |

## T12. Demandes d'exercice de droits

| Rubrique | Contenu |
| --- | --- |
| Finalité | Répondre aux demandes d'accès, de rectification, de suppression, d'opposition, de portabilité et aux retraits d'accord |
| Base légale | Obligation légale |
| Données | Identité du demandeur, nature de la demande, date, réponse apportée |
| Personnes concernées | Toute personne dont les données sont traitées |
| Destinataires | Administrateurs |
| Durée | `[À COMPLÉTER : proposition 5 ans après la réponse]` |
| Sécurité | Réponse sous un mois, vérification d'identité proportionnée, suivi dans un tableau à accès restreint |

## Sous-traitants

| Prestataire | Service | Localisation prévue | Contrat de sous-traitance | Garantie pour les transferts |
| --- | --- | --- | --- | --- |
| Vercel Inc. | Hébergement, stockage de fichiers | `[À COMPLÉTER : région]` | `[À COMPLÉTER : à accepter par le propriétaire]` | Certification au cadre UE et États-Unis et clauses types annoncées par Vercel (lu le 18 décembre 2026) |
| Neon (groupe Databricks) | Base PostgreSQL | Union européenne `[À COMPLÉTER : région]` | `[À COMPLÉTER]` | `[À COMPLÉTER : à lire sur le contrat]` |
| Auth0 (Okta) | Connexion | Union européenne `[À COMPLÉTER : région du locataire]` | `[À COMPLÉTER]` | `[À COMPLÉTER]` |
| Stripe | Paiements | Union européenne et États-Unis | `[À COMPLÉTER]` | `[À COMPLÉTER]` |
| `[À COMPLÉTER : envoi d'e-mails]` | E-mails | `[À COMPLÉTER]` | `[À COMPLÉTER]` | `[À COMPLÉTER]` |

## Ce que le produit ne traite pas

| Sujet | Règle retenue |
| --- | --- |
| Données de santé | Aucun champ. Rappel dans les champs libres. À rouvrir avant tout coach IA, tout suivi partagé ou tout Programme Duo |
| Mineurs | Comptes réservés aux majeurs. La réservation pour un proche n'est pas construite tant que l'avocat n'a pas tranché |
| Traceurs publicitaires et mesure d'audience | Aucun. Tout ajout passe par un accord préalable |
| Prospection | Aucun e-mail commercial. Aucun envoi sans décision du propriétaire |
| Collecte de profils de coachs sur internet | Interdite |
| Décision entièrement automatisée | Aucune. La vérification d'un coach est faite par un administrateur |

## Notes

- Obligation de tenir un registre : RGPD, article 30. Référence non relue en ligne le 18 décembre 2026, à vérifier. L'éventuelle dispense pour les petites structures et ses limites sont à confirmer par l'avocat.
- Analyse d'impact : à évaluer avant l'ouverture des comptes (RGPD, article 35, référence à vérifier).
- Les catégories de données fiscales à collecter pour la déclaration annuelle n'ont pas été relues dans le texte officiel : voir `risques.md`, risque 8.

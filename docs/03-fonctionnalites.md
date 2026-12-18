# Fonctionnalités

*125 fonctionnalités réparties en trois phases : MVP, V2 et V3*

## Vue d'ensemble

Le MVP tient en un parcours : trouver un coach, réserver, payer dans l'app, laisser un avis. Tout ce qui ne sert pas ce parcours attend la V2.

La liste compte 125 fonctionnalités : 51 au MVP, 52 en V2 et 22 en V3. Pour un développeur seul, 51 fonctionnalités en cinq mois sont le haut de la fourchette. En cas de retard, la carte interactive, la séance découverte et la reprogrammation peuvent glisser en V2.

| Phase | Objectif | Période visée | Contenu clé |
| --- | --- | --- | --- |
| MVP | Prouver que des élèves réservent et paient dans l'app en Île-de-France | Bêta en juin 2027, lancement public en septembre 2027 | Web app responsive, profils, recherche, réservation, paiement, avis, back-office |
| V2 | Fidéliser et augmenter le revenu par utilisateur | 2028 | IA de coaching et nutrition, spécialistes, apps mobiles, packs, séances de groupe, visio, outils coach, compte parent |
| V3 | Élargir l'offre | 2029 | Train Time eSport, offre entreprise, programmes à la demande, objets connectés |

Trois choix structurent cette liste. Ils sont proposés ici et restent à confirmer. [À CONFIRMER]

- **Web d'abord.** Le lancement se fait en web app responsive, installable sur téléphone. Un seul développeur livre plus vite et les profils coachs sont référencés sur Google. Les apps iOS et Android arrivent en V2.
- **Une seule plateforme, deux univers.** Train Time et Train Time eSport partagent le compte, le paiement et le back-office. Seuls le catalogue et l'habillage changent.
- **Majeurs au lancement.** Au MVP, seul un adulte ouvre un compte, et un parent peut réserver pour son enfant. Le compte mineur supervisé arrive en V2, avant l'eSport.

## Comptes et profils

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Inscription rapide | MVP | Email, Google, Apple, numéro de téléphone vérifié |
| Compte multi-rôle | MVP | Un même compte peut être élève, coach et spécialiste |
| Profil élève | MVP | Sports pratiqués, niveau, objectifs, disponibilités, budget |
| Profil coach complet | MVP | Présentation, photo, vidéo, diplômes, spécialités, langues, zone d'intervention |
| Publics acceptés | MVP | Enfants, adolescents, seniors, femmes enceintes, handisport, débutants, compétiteurs |
| Page publique du coach | MVP | Adresse partageable, référencée sur Google, avec lien de réservation direct |
| Statut du coach | MVP | Badge « certifié » après contrôle du diplôme et de la carte professionnelle. Cadre des non-diplômés selon l'avis juridique |
| Vérification d'identité | MVP | Pièce d'identité contrôlée par le prestataire de paiement à l'ouverture du compte coach |
| Données personnelles | MVP | Export et suppression du compte depuis les réglages (RGPD) |
| Profil spécialiste | V2 | Profession, numéro RPPS vérifié pour les titres protégés, tarifs, modes de consultation |
| Compte parent | V2 | Compte mineur rattaché, validation des réservations, accès aux échanges |
| Badges coach | V2 | Top coach, réponse rapide, nouveau, plus de 100 séances |
| Parrainage | V2 | Crédit offert au parrain et au filleul, côté élève et côté coach |
| Compte entreprise | V3 | Un employeur ou un club finance et suit les séances de ses membres |

## Recherche et mise en relation

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Recherche par sport et lieu | MVP | Catalogue des disciplines, ville ou rayon autour de soi |
| Carte interactive | MVP | Coachs affichés sur une carte, bascule carte et liste |
| Filtres | MVP | Prix, note, format (domicile, extérieur, salle, en ligne), disponibilité, langue, public |
| Tri des résultats | MVP | Pertinence, distance, prix, note |
| Favoris | MVP | Sauvegarder des coachs |
| Messagerie interne | MVP | Texte et photos entre élève et coach, question possible avant de réserver |
| Coordonnées masquées | MVP | Numéros et emails filtrés avant la première réservation payée |
| Notifications | MVP | Email et notifications web pour les demandes, confirmations et rappels |
| Demande ouverte | V2 | L'élève publie son besoin, les coachs disponibles répondent. Utile pour les sports rares |
| Quiz de matching | V2 | Quelques questions, puis 3 coachs recommandés |
| Suggestions personnalisées | V2 | Selon l'historique et les objectifs de l'élève |
| Alertes | V2 | Notification quand un nouveau coach correspond à la recherche |
| Rappels SMS | V2 | Rappel la veille de la séance |
| Messages vocaux et vidéo | V2 | Dans la messagerie |
| Chat de groupe | V2 | Pour les séances collectives |
| Notifications push mobiles | V2 | Avec les apps iOS et Android |
| Traduction automatique | V3 | Pour les coachs internationaux en ligne |

## Réservation, agenda et séance

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Réservation de créneau | MVP | Instantanée ou sur demande, au choix du coach |
| Agenda coach | MVP | Disponibilités, congés, durée et battement entre séances |
| Lieu de la séance | MVP | Domicile, extérieur, salle ou en ligne. Adresse partagée après paiement |
| Politique d'annulation | MVP | Choisie par le coach parmi trois niveaux : souple, modérée, stricte |
| Reprogrammation | MVP | Proposer un nouveau créneau sans annuler |
| Réservation pour un proche | MVP | Un parent réserve pour son enfant depuis son propre compte |
| Séance découverte | MVP | Tarif réduit paramétrable par le coach pour une première séance |
| Validation de la séance | MVP | Confirmation par les deux parties, validation automatique après 48 h sans litige |
| Historique des séances | MVP | Dates, coachs, montants |
| Packs de séances | V2 | Lot de séances prépayées à prix réduit |
| Séances récurrentes | V2 | Tous les mardis à 18 h, par exemple |
| Séances de groupe | V2 | Nombre de places, prix par participant, minimum pour maintenir la séance |
| Synchronisation calendrier | V2 | Google Agenda, Apple Calendar, Outlook |
| Visio intégrée | V2 | Séances en ligne sans outil externe |
| Validation de présence | V2 | Code ou QR code scanné en début de séance |
| Liste d'attente | V2 | Place libérée proposée automatiquement |
| Compte rendu du coach | V2 | Notes et exercices à faire après chaque séance |
| Carnet d'entraînement et statistiques | V2 | L'élève note ses séances et suit ses objectifs |
| Analyse vidéo | V2 | L'élève envoie une vidéo, le coach l'annote et la commente |
| Dernière minute | V3 | Créneaux disponibles dans l'heure |
| Objets connectés | V3 | Apple Santé, Google Fit, Strava, Garmin |

## Paiement et facturation

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Paiement sécurisé | MVP | Carte, Apple Pay, Google Pay. Argent bloqué jusqu'à la séance |
| Compte de paiement du coach | MVP | Ouverture et vérification via Stripe Connect, versement sur son compte bancaire |
| Commission automatique | MVP | Prélevée avant le versement, taux réglable selon l'origine du client |
| Lien de réservation du coach | MVP | Le coach invite ses propres clients, qui paient dans l'app au taux réduit |
| Remboursements | MVP | Selon la politique d'annulation ou après litige |
| Factures et reçus | MVP | Générés automatiquement pour l'élève et pour le coach |
| Relevé annuel des revenus | MVP | Récapitulatif par coach, base de la déclaration DAC7 de la plateforme |
| Abonnement IA | V2 | Mensuel ou annuel, essai gratuit, résiliation en un clic |
| Abonnements Coach Pro et spécialiste | V2 | Prélèvement mensuel, changement de formule |
| Codes promo | V2 | Campagnes de lancement, partenariats |
| Cartes cadeaux | V2 | Montant libre ou séance offerte |
| Portefeuille de crédits | V2 | Remboursements et parrainage crédités sur le compte |
| Paiement en plusieurs fois | V2 | Pour les packs de séances |
| Pourboire | V3 | Optionnel après la séance, reversé en totalité au coach |
| Avance immédiate du crédit d'impôt | V3 | Si l'éligibilité aux services à la personne est confirmée |
| Facturation entreprise | V3 | Facture mensuelle pour un employeur ou un club |

## Confiance et sécurité

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Avis vérifiés | MVP | Uniquement après une séance payée, avec réponse publique du coach |
| Contrôle des diplômes | MVP | Diplôme et carte professionnelle vérifiés avant l'attribution du badge « certifié » |
| Attestation d'assurance | MVP | Responsabilité civile professionnelle du coach déposée et contrôlée |
| Signalement et blocage | MVP | Sur un profil, un message ou un avis |
| Gestion des litiges | MVP | Ticket ouvert depuis la séance, arbitrage par l'administrateur |
| CGU et consentements | MVP | Acceptation tracée, bandeau cookies, mentions légales |
| Garantie première séance | V2 | Remboursement si la première séance ne convient pas |
| Vérification RPPS | V2 | Contrôle sur l'Annuaire Santé pour les titres protégés : diététicien, psychologue, médecin |
| Contrôle parental | V2 | Validation des réservations et accès aux échanges du mineur |
| Partage de séance | V2 | Lieu, heure et coach envoyés à un proche avant une séance en présentiel |
| Modération assistée | V2 | Détection automatique des messages à risque et des coordonnées |
| Assurance incluse | V3 | Couverture des séances réservées dans l'app, à négocier avec un assureur |

## IA de coaching et nutrition

L'IA arrive en V2, une fois la base de coachs installée. Elle complète le coach sans le remplacer et ne donne aucun conseil médical.

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Assistant conversationnel | V2 | Questions sur la technique, la récupération, l'échauffement |
| Programmes d'entraînement | V2 | Selon le sport, le niveau, le matériel et le temps disponible |
| Plans alimentaires | V2 | Idées de repas adaptées à l'objectif, sans prise en charge de pathologie |
| Garde-fous santé | V2 | Aucun diagnostic. Renvoi vers un professionnel dès qu'un symptôme ou une blessure est évoqué, vigilance sur les régimes extrêmes |
| Transparence | V2 | Mention claire que l'utilisateur échange avec une IA |
| Recommandation de coachs et de spécialistes | V2 | L'IA propose un profil de la plateforme quand c'est pertinent |
| Suivi des progrès | V2 | Recommandations ajustées selon les séances réalisées |
| Version gratuite limitée | V2 | Quelques questions par mois pour faire découvrir l'IA, puis essai de 7 jours |
| Programme partagé avec le coach | V3 | Avec l'accord de l'élève, le coach voit et ajuste le programme proposé par l'IA |
| Données des objets connectés | V3 | L'IA tient compte de l'activité mesurée par la montre ou le téléphone |

## Espace coach et spécialistes

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Tableau de bord | MVP | Séances à venir, revenus, demandes en attente |
| Gestion des tarifs | MVP | Séance, séance découverte, frais de déplacement |
| Suivi des versements | MVP | Montants versés et à venir, commission détaillée |
| Fichier clients | V2 | Fiche par élève, historique, notes privées |
| Statistiques du profil | V2 | Vues, taux de conversion, position dans les recherches |
| Export comptable | V2 | Récapitulatif pour la déclaration URSSAF |
| Promotions | V2 | Réductions temporaires, offres de bienvenue |
| Offre Coach Pro | V2 | Mise en avant dans les résultats et accès aux outils avancés |
| Agenda du spécialiste | V2 | Créneaux de consultation, en cabinet ou en visio |
| Vente de programmes | V3 | Programmes vidéo ou PDF à la demande |
| Événements et stages | V3 | Stages et sorties de groupe organisés par les coachs |

## Engagement et fidélité

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Défis et badges | V2 | Séries de séances, objectifs mensuels |
| Programme de fidélité | V2 | Points convertibles en séances ou en mois d'abonnement IA |
| Partenaires d'entraînement | V3 | Trouver un élève du même niveau près de chez soi |
| Fil d'actualité | V3 | Conseils et contenus publiés par les coachs |

## Back-office administrateur

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Validation des profils | MVP | Pièces d'identité, diplômes, attestations d'assurance |
| Modération | MVP | Profils, photos, avis et messages signalés |
| Litiges et remboursements | MVP | Historique de la séance, échanges, décision |
| Suivi financier | MVP | Volume de séances, commissions, versements |
| Paramétrage des commissions | MVP | Taux standard, taux client apporté, exceptions par coach |
| Catalogue des disciplines | MVP | Sports, catégories, synonymes de recherche |
| Suspension de comptes | MVP | Suspension temporaire ou bannissement |
| Tableau de bord d'activité | MVP | Inscriptions, réservations, taux de conversion, sports et zones les plus demandés |
| Export DAC7 | MVP | Déclaration annuelle des revenus des coachs à l'administration fiscale |
| Gestion des abonnements | V2 | IA, Coach Pro, spécialistes : suivi, remboursements, résiliations |
| Outils de support | V2 | Historique d'un utilisateur, réponses types |
| Ouverture de nouvelles zones | V2 | Liste d'attente par ville, activation d'une métropole |

## Train Time eSport

Train Time eSport reprend toute la plateforme sport et y ajoute huit fonctionnalités propres au jeu vidéo. Le compte mineur supervisé, livré en V2, en est le prérequis, car ce public compte beaucoup de mineurs.

| Fonctionnalité | Phase | Détail |
| --- | --- | --- |
| Univers eSport | V3 | Même compte et même paiement, catalogue de jeux à la place des sports |
| Rang vérifié | V3 | Connexion au compte de jeu par l'API officielle, rang affiché sur le profil du coach |
| Analyse de replay | V3 | Le joueur envoie une partie enregistrée, le coach la commente |
| Coaching en direct | V3 | Partage d'écran et voix pendant la partie |
| Séances d'équipe | V3 | Coaching de groupe pour une équipe constituée |
| Intégration Discord | V3 | Notifications et prise de rendez-vous depuis Discord |
| IA eSport | V3 | Analyse de statistiques de jeu, conseils de progression, gestion du stress |
| Passerelle avec le sport | V3 | Préparation physique et mentale des joueurs par les coachs et spécialistes de Train Time |

## Exigences techniques transverses

| Brique | Choix proposé | Remarque |
| --- | --- | --- |
| Application | Web app responsive et installable au lancement, apps iOS et Android en V2 avec React Native | Un seul développeur, pages coachs référencées sur Google |
| Site et espace coach | Next.js | Stack déjà maîtrisée |
| Back-office | Payload CMS | Modération, catalogue, paramétrage |
| Base de données | PostgreSQL avec PostGIS | Recherche par distance |
| Paiements | Stripe Connect | Vérification des coachs, argent bloqué, commission, versements |
| IA | API d'un modèle de langage | Historique par utilisateur, garde-fous |
| Notifications | Email et notifications web, puis push mobile | Confirmations et rappels de séance |
| Hébergement | Vercel pour le web, données hébergées en Europe | Hébergeur certifié HDS dès que l'IA stocke des données de santé |
| Sécurité | Chiffrement des données sensibles, sauvegardes, journal des paiements, double authentification pour les coachs et l'administration | À prévoir dès le MVP |
| Qualité | Temps de chargement court, accessibilité, statistiques d'usage conformes au RGPD | Mesure des conversions dès la bêta |

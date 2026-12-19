# Train Time Studio

Proposition UX autonome, conçue à partir du brief et des cinq documents fournis. Le projet ne lit aucun composant, style, média ou secret de l’autre application.

## Avant l’ouverture

La page d’accueil associe le mouvement d’une photo de sport à un titre court, un repère de calendrier et deux entrées : rejoindre la liste ou découvrir l’offre coach. Le carrousel change de sport à la demande. La priorité va à la liste d’attente, jamais à une fausse réservation. Le bouton « Explorer la démo » donne accès aux futurs espaces.

Le formulaire sépare élèves et coachs sans demander de mot de passe ni de justificatif. La discipline et la ville sont facultatives. La bêta est prévue en juin 2027 et l’ouverture en Île-de-France en septembre 2027. Ces dates restent prévisionnelles.

## Navigation

- Élève : recherche libre, comparaison par lieu, créneau et tarif, fiche, réservation, récapitulatif, simulation de paiement. Depuis la confirmation, simuler la fin pour tester l’avis, ou signaler une séance non réalisée pour tester un litige.
- Coach : démarrer par la candidature pour voir le parcours de contrôle, ou par l’espace déjà vérifié d’Inès pour explorer l’agenda, les tarifs, les versements et le lien direct. Le profil fictif d’Inès est distinct de la candidature.
- Plateforme : examiner un dossier après l’envoi simulé des pièces, traiter un signalement, régler les taux. Ces vues de démonstration sont librement accessibles depuis le plan. Une version réelle exigerait des droits distincts.
- Le plan des écrans donne accès aux vues secondaires, y compris leurs états vides. Le bouton de retour du navigateur reste utilisable.

## Choix de conception à valider

Fond ivoire, aplats noirs, dégradé chaud réservé au grand titre et au monogramme dessiné pour la proposition. Titres étroits et inclinés pour garder une grande taille sur téléphone. Inter pour les textes, libellés et montants. Les photos de sport et portraits ont été créés pour la maquette et n’identifient aucun coach réel.

Les tarifs et taux de départ sont les hypothèses des documents. Le coach modifie l’exemple depuis « Tarifs », la plateforme depuis « Commissions ». Pas de notes préremplies, de chiffres de traction ou de salles inventées. Seuls les formats déclarés sont sélectionnables. La carte est schématique et la visio ne comprend pas d’appel intégré.

## Limites

Prototype visuel, pas un service ouvert. Les interactions sont stockées en mémoire jusqu’au rechargement. Certains écrans sont illustratifs : pièces, compte de paiement, authentification, publication, notifications, reçus et export. L’agenda du coach n’alimente pas le catalogue de créneaux d’exemple. Aucun paiement, e-mail, SMS, document ou avis n’est envoyé. Les textes juridiques sont des brouillons à valider par un avocat.

## Lancer en local

Depuis `train-time-studio`, avec Node.js 22.13+ : `npm ci`, puis `npm run dev`. Ouvrir `http://127.0.0.1:3217/` ou directement `http://127.0.0.1:3217/#/plan`.

Contrôles : `npm run check`, `npm run lint`, `npm test`, `npm run build`. La compilation génère un site statique dans `out/`, prévisualisable avec `npm start` lorsque le serveur de développement est arrêté. Les photos WebP et polices sont locales.

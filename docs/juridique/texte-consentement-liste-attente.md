> **Brouillon à valider par un avocat. Ce texte n'a aucune valeur juridique en l'état.**

# Texte d'accord de la liste d'attente

- Version du texte : `2026-12-v1`
- Date de rédaction : 18 décembre 2026
- Finalité unique : être prévenu par e-mail de l'ouverture de Train Time.

## 1. Texte exact de la case à cocher

La case n'est jamais cochée d'avance. Sans elle, l'inscription est refusée.

> J'accepte que Train Time utilise les informations de ce formulaire pour me prévenir par e-mail de l'ouverture du service. Je peux me désinscrire à tout moment.

C'est ce texte, mot pour mot, qui est enregistré avec la version `2026-12-v1`.

## 2. Mention d'information courte, à afficher sous le formulaire

> Tes informations servent uniquement à te prévenir de l'ouverture de Train Time dans ta ville et pour ton sport. Elles ne sont ni vendues ni utilisées pour de la publicité. Tu peux te désinscrire à tout moment, par le lien présent dans chaque e-mail ou en écrivant à `[À COMPLÉTER : adresse de contact]`. Inscription réservée aux personnes de 18 ans ou plus. Responsable : `[À COMPLÉTER : nom du responsable de traitement]`. Pour tout savoir sur tes données et tes droits : [politique de confidentialité](./politique-de-confidentialite.md).

## 3. Textes associés

| Emplacement | Texte proposé |
| --- | --- |
| Erreur si la case n'est pas cochée | Coche la case pour confirmer ton accord. Sans lui, on ne peut pas te prévenir. |
| Confirmation après inscription | C'est noté. On te prévient par e-mail dès que Train Time ouvre près de chez toi. |
| Libellé de la case « coach gaming » (facultative, côté coach) | Je propose aussi du coaching de jeux vidéo. |
| Lien de désinscription dans les futurs e-mails | Me désinscrire de la liste d'attente |
| Confirmation de désinscription | Ta désinscription est prise en compte. Tes informations ont été retirées de la liste d'attente. |

La case « coach gaming » n'est pas un accord : elle ne doit pas être mélangée avec la case d'accord, ni cochée d'avance.

## 4. Ce qui doit être enregistré à chaque inscription

- Les champs du formulaire : rôle (élève ou coach), prénom, e-mail, ville, sport, case « coach gaming ».
- L'accord : valeur `true`, date et heure (UTC), version du texte (`2026-12-v1`).
- L'adresse IP n'est pas enregistrée en clair. Seule une empreinte salée sert à limiter les envois abusifs.

Le texte exact de chaque version doit rester consultable (ce fichier, versionné dans le dépôt). Une version publiée ne se modifie jamais : tout changement de mot crée une nouvelle version (`2027-01-v2`, etc.) et les anciens accords gardent leur version d'origine.

## 5. Limites de cet accord

Cet accord couvre une seule chose : prévenir de l'ouverture. Il ne couvre pas :

- l'envoi d'une lettre d'information, d'offres ou de contenus ;
- l'envoi d'un questionnaire ou d'un sondage (par exemple le sondage prévu auprès des coachs) ;
- le partage des adresses avec un partenaire ;
- la création automatique d'un compte à l'ouverture.

Pour l'un de ces usages, il faut un accord distinct, recueilli par une case séparée et un nouveau texte versionné.

### Option à décider (non incluse dans la version `2026-12-v1`)

Si le propriétaire souhaite pouvoir interroger les inscrits sur le projet, une seconde case facultative peut être ajoutée, avec sa propre trace :

> J'accepte aussi de recevoir un e-mail pour donner mon avis sur le projet Train Time.

## 6. Notes pour l'avocat

- Base légale visée : le consentement (RGPD, article 6, paragraphe 1, point a, et article 7), qui sert aussi d'accord préalable à la prospection par e-mail (Code des postes et des communications électroniques, article L34-5).
- Source lue le 18 décembre 2026 : [CNIL, la prospection commerciale par courrier électronique](https://www.cnil.fr/fr/la-prospection-commerciale-par-courrier-electronique). La page indique que le consentement doit être libre, spécifique, éclairé et univoque, qu'une case pré-cochée est interdite, que l'acceptation de conditions générales ne suffit pas, et que chaque message doit indiquer l'identité de l'émetteur et un moyen simple de refuser les envois suivants.
- Le texte des articles n'a pas pu être relu sur Légifrance le 18 décembre 2026 (accès refusé à l'outil de lecture).
- À confirmer par l'avocat : la mention « réservée aux personnes de 18 ans ou plus » suffit-elle sans autre contrôle de l'âge pour une simple liste d'attente ; faut-il une confirmation par e-mail (double accord) lors du premier envoi ; combien de temps garder la preuve de l'accord après une désinscription.
- Aucun e-mail n'est envoyé à ce stade. Aucune confirmation par e-mail n'existe donc pour l'instant : une adresse saisie par erreur ou par un tiers ne peut pas être détectée avant le premier envoi.

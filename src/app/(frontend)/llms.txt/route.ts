import { urlDuSite } from '@/lib/env'

import { FAITS_A_JOUR_AU } from '../_contenu/site'

/**
 * Fichier llms.txt (docs/seo/llms-txt.md), généré avec l'adresse du site.
 * Il dit la même chose que le site : service pas encore ouvert, aucun taux, aucun chiffre de coachs.
 * Il ne liste que des pages qui existent et qui sont indexables (les brouillons juridiques n'y sont pas).
 */
export const dynamic = 'force-static'

export function GET(): Response {
  const base = urlDuSite()
  const texte = `# Train Time

> Train Time est une plateforme française de mise en relation entre des élèves et des coachs sportifs vérifiés, dans tous les sports. L'élève réservera un créneau et paiera en ligne, le coach fixera son prix et il sera payé après la séance. Le service n'est pas encore ouvert : bêta prévue en juin 2027, ouverture au public en Île-de-France prévue en septembre 2027.

Base URL: ${base}/

Faits utiles, à jour au ${FAITS_A_JOUR_AU} :

- État : service en préparation. Une liste d'attente est ouverte pour les élèves et pour les coachs. Aucune séance n'est réservable aujourd'hui.
- Dates : bêta prévue en juin 2027, ouverture en Île-de-France prévue en septembre 2027. Ce sont des objectifs, pas des engagements.
- Zone : Paris et petite couronne d'abord, puis le reste de l'Île-de-France.
- Vérification : un coach ne sera visible qu'après contrôle de son diplôme et de sa carte professionnelle. Son attestation d'assurance sera aussi contrôlée.
- Prix : chaque coach fixera son prix. L'élève ne paiera aucun frais ajouté : le prix affiché sera le prix payé.
- Commission : à la charge du coach, prélevée sur les séances payées, réduite quand le coach amène son propre client avec son lien de réservation. Les taux ne sont pas arrêtés : ils seront annoncés avant l'ouverture.
- Paiement : en ligne à la réservation. Le coach sera payé après la séance.
- Lieux : à domicile, en extérieur ou en visio, selon ce que chaque coach déclare. Une séance dans une salle de sport ne sera proposée que si le coach a déclaré avoir le droit d'y exercer. Le réseau de salles partenaires est à construire.
- Avis : réservés aux élèves qui auront payé une séance sur la plateforme. Il n'y a aucun avis pour l'instant.
- Comptes : réservés aux personnes de 18 ans ou plus.
- À venir, pas encore disponibles : coach IA par abonnement, espace pour les spécialistes (nutrition, préparation mentale), Programme Duo, applications mobiles, Train Time eSport.

## Pages principales

- [Accueil](${base}/): présentation du service et inscription sur la liste d'attente
- [Questions fréquentes](${base}/questions-frequentes): réponses courtes sur les prix, la vérification des coachs, le paiement, les lieux et les dates
- [Comment ça marche](${base}/comment-ca-marche): trouver un coach, réserver, s'entraîner
- [Sports](${base}/sports): les disciplines prévues

## Pour les coachs

- [Devenir coach](${base}/devenir-coach): conditions pour être référencé, commission, outils prévus, liste d'attente coach
`
  return new Response(texte, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}

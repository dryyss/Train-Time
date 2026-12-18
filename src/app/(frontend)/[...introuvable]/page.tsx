import { notFound } from 'next/navigation'

/**
 * Toute adresse inconnue du site public renvoie un vrai statut 404,
 * affiché par not-found.tsx dans la mise en page du site.
 */
export default function AdresseInconnue(): never {
  notFound()
}

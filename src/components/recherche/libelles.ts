/**
 * Libellés et formats communs à la recherche, à la fiche et à la réservation.
 * Fichier pur : importable côté serveur comme côté client.
 */

export type Lieu = 'domicile' | 'exterieur' | 'salle_client' | 'cabinet' | 'visio'
export type Metier = 'coach_sportif' | 'dieteticien' | 'psychologue' | 'preparateur_mental'
export type Politique = 'souple' | 'moderee' | 'stricte'

/** Lieu d'une séance, dit à l'élève. */
export const LIBELLES_LIEU: Record<Lieu, string> = {
  domicile: 'À domicile',
  exterieur: 'En extérieur',
  salle_client: 'Dans ta salle',
  cabinet: 'Au cabinet',
  visio: 'En visio',
}

export const LIBELLES_PUBLIC: Record<string, string> = {
  debutants: 'Débutants',
  confirmes: 'Confirmés',
  competiteurs: 'Compétiteurs',
  seniors: 'Seniors',
}

export const LIBELLES_LANGUE: Record<string, string> = {
  fr: 'Français',
  en: 'Anglais',
  es: 'Espagnol',
  pt: 'Portugais',
  it: 'Italien',
  de: 'Allemand',
  ar: 'Arabe',
  zh: 'Chinois',
}

export const LIBELLES_POLITIQUE: Record<Politique, string> = {
  souple: 'Souple',
  moderee: 'Modérée',
  stricte: 'Stricte',
}

/** Métier écrit sur une carte ou une fiche. */
export const LIBELLES_METIER_COURT: Record<Metier, string> = {
  coach_sportif: 'Coach sportif',
  dieteticien: 'Diététicien ou diététicienne',
  psychologue: 'Psychologue',
  preparateur_mental: 'Préparateur mental',
}

export const METIERS_SPECIALISTES = ['dieteticien', 'psychologue', 'preparateur_mental'] as const

export const estSpecialiste = (metier: string): boolean => metier !== 'coach_sportif'

const euros = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const eurosRonds = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })

/** « 45 € » ou « 45,50 € », à partir d'un montant en centimes. */
export function formaterPrix(centimes: number): string {
  return (centimes % 100 === 0 ? eurosRonds : euros).format(centimes / 100)
}

/** « 45 min », « 1 h », « 1 h 30 ». */
export function formaterDuree(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const heures = Math.floor(minutes / 60)
  const reste = minutes % 60
  return reste === 0 ? `${heures} h` : `${heures} h ${String(reste).padStart(2, '0')}`
}

/** « à 3 km », « à moins de 1 km ». */
export function formaterDistance(km: number): string {
  return km < 1 ? 'à moins de 1 km' : `à ${Math.round(km)} km`
}

const noteFr = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** « 4,8 » */
export function formaterNote(note: number): string {
  return noteFr.format(note)
}

const jourCourt = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})
const dateSimple = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** « lundi 29 mars », en heure de Paris. */
export function formaterJourCourt(date: Date | string): string {
  return jourCourt.format(new Date(date))
}

/** « 29 mars 2027 », en heure de Paris. */
export function formaterDate(date: Date | string): string {
  return dateSimple.format(new Date(date))
}

/** Deux lettres au plus, pour remplacer une photo absente. */
export function initiales(nom: string): string {
  const mots = nom.trim().split(/\s+/).filter(Boolean)
  const lettres = mots.length > 1 ? [mots[0]?.[0], mots[mots.length - 1]?.[0]] : [mots[0]?.[0], mots[0]?.[1]]
  return lettres.filter(Boolean).join('').toUpperCase()
}

/** « 1 avis », « 12 avis ». */
export function compterAvis(nombre: number): string {
  return `${nombre} avis`
}

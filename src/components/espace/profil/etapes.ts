import type { ElementManquant } from '@/lib/coachs'
import type { TypePiece } from '@/lib/coachs/regles'
import type { Coach } from '@/payload-types'

/** Étapes du profil professionnel. Fichier pur : importable côté serveur comme côté client. */
export const ETAPES_PROFIL = [
  { cle: 'identite', titre: 'Métier et présentation' },
  { cle: 'seances', titre: 'Séances et tarif' },
  { cle: 'lieux', titre: 'Ville et lieux' },
  { cle: 'disponibilites', titre: 'Disponibilités' },
] as const

export type EtapeProfil = (typeof ETAPES_PROFIL)[number]['cle']

export const CHEMIN_DOSSIER = '/espace/coach'
export const CHEMIN_JUSTIFICATIFS = '/espace/coach/justificatifs'

export const cheminEtape = (etape: EtapeProfil): string => `/espace/coach/profil/${etape}`

export function estEtapeProfil(valeur: string): valeur is EtapeProfil {
  return ETAPES_PROFIL.some((etape) => etape.cle === valeur)
}

/** Étape suivante, ou `null` après la dernière. */
export function etapeSuivante(etape: EtapeProfil): EtapeProfil | null {
  const index = ETAPES_PROFIL.findIndex((candidate) => candidate.cle === etape)
  return ETAPES_PROFIL[index + 1]?.cle ?? null
}

/** Où corriger chaque élément manquant du dossier. */
const OU_CORRIGER: Record<ElementManquant['cle'], string> = {
  accroche: cheminEtape('identite'),
  presentation: cheminEtape('identite'),
  numeroRpps: cheminEtape('identite'),
  sports: cheminEtape('seances'),
  tarifSeance: cheminEtape('seances'),
  ville: cheminEtape('lieux'),
  lieux: cheminEtape('lieux'),
  rayonKm: cheminEtape('lieux'),
  precisionsSalle: cheminEtape('lieux'),
  adresseCabinet: cheminEtape('lieux'),
  disponibilites: cheminEtape('disponibilites'),
  diplome: CHEMIN_JUSTIFICATIFS,
  carte_professionnelle: CHEMIN_JUSTIFICATIFS,
}

export function cheminPourManquant(cle: ElementManquant['cle']): string {
  return OU_CORRIGER[cle] ?? CHEMIN_DOSSIER
}

export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'] as const

/** 1 = lundi, 7 = dimanche. */
export const nomDuJour = (jour: number): string => JOURS[jour - 1] ?? 'Jour'

export const DUREES_SEANCE = [30, 45, 60, 75, 90, 120] as const

export const LIBELLES_PUBLIC: Record<NonNullable<Coach['publics']>[number], string> = {
  debutants: 'Débutants',
  confirmes: 'Confirmés',
  competiteurs: 'Compétiteurs',
  seniors: 'Seniors',
}

export const LIBELLES_LANGUE: Record<NonNullable<Coach['langues']>[number], string> = {
  fr: 'Français',
  en: 'Anglais',
  es: 'Espagnol',
  pt: 'Portugais',
  it: 'Italien',
  de: 'Allemand',
  ar: 'Arabe',
  zh: 'Chinois',
}

/** Politiques d'annulation, expliquées sans chiffres : les délais exacts sont des réglages de la plateforme. */
export const POLITIQUES: ReadonlyArray<{
  valeur: NonNullable<Coach['politiqueAnnulation']>
  libelle: string
  description: string
}> = [
  {
    valeur: 'souple',
    libelle: 'Souple',
    description: "Le client peut annuler jusqu'à peu de temps avant la séance et être remboursé.",
  },
  {
    valeur: 'moderee',
    libelle: 'Modérée',
    description: "Le client est remboursé s'il annule assez tôt. Plus tard, une partie de la séance reste due.",
  },
  {
    valeur: 'stricte',
    libelle: 'Stricte',
    description: "Le client doit annuler bien à l'avance pour être remboursé. Une annulation tardive reste due.",
  },
]

/** Nom d'une pièce selon le métier : pour un préparateur mental, le « diplôme » est un justificatif de formation. */
export function libellePiece(type: TypePiece, metier: Coach['metier']): string {
  if (type === 'diplome') return metier === 'preparateur_mental' ? 'Justificatif de formation' : 'Diplôme'
  if (type === 'carte_professionnelle') return 'Carte professionnelle'
  return "Attestation d'assurance"
}

/** Taille maximale d'une pièce téléversée par le formulaire : 4 Mo (la limite de l'hébergeur est de 4,5 Mo par envoi). */
export const TAILLE_MAX_TELEVERSEMENT = 4 * 1024 * 1024

export const TYPES_FICHIER_ACCEPTES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] as const

/** « lundi|18:00|20:00 » côté formulaire : jour (1 à 7), début, fin. */
export const encoderCreneau = (creneau: { jour: number; debut: string; fin: string }): string =>
  `${creneau.jour}|${creneau.debut}|${creneau.fin}`

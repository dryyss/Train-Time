import { z } from 'zod'

import {
  DUREE_SEANCE_MAX,
  DUREE_SEANCE_MIN,
  FORMAT_HEURE,
  LANGUES_COACH,
  LIEUX_COACH,
  POLITIQUES_ANNULATION,
  PUBLICS_COACH,
  RAYON_KM_MAX,
  TARIF_SEANCE_MAX_CENTIMES,
  TARIF_SEANCE_MIN_CENTIMES,
} from '@/collections/Coachs'

import { FORMAT_RPPS, METIERS_COACH } from './regles'
import type { ChampProfilCoach, Disponibilite, ErreursProfilCoach } from './types'

const texteOuVide = (max: number, message: string) =>
  z
    .string({ error: message })
    .trim()
    .max(max, message)
    .nullable()
    .transform((valeur) => valeur || null)

const MESSAGE_HEURE = 'Indique les heures au format HH:MM (exemple : 18:30).'

const creneau = z
  .object({
    jour: z.number({ error: 'Choisis un jour de la semaine.' }).int().min(1).max(7),
    debut: z.string({ error: MESSAGE_HEURE }).regex(FORMAT_HEURE, MESSAGE_HEURE),
    fin: z.string({ error: MESSAGE_HEURE }).regex(FORMAT_HEURE, MESSAGE_HEURE),
  })
  .refine((valeur) => valeur.fin > valeur.debut, {
    error: 'Chaque créneau doit finir après son heure de début.',
  })

/** Deux créneaux du même jour ne se chevauchent pas. */
function sansChevauchement(creneaux: Disponibilite[]): boolean {
  const tries = [...creneaux].sort((a, b) => a.jour - b.jour || a.debut.localeCompare(b.debut))
  return tries.every((actuel, index) => {
    const precedent = tries[index - 1]
    return !precedent || precedent.jour !== actuel.jour || precedent.fin <= actuel.debut
  })
}

const tarif = `Indique un tarif entre ${TARIF_SEANCE_MIN_CENTIMES / 100} € et ${TARIF_SEANCE_MAX_CENTIMES / 100} € la séance.`
const duree = `Indique une durée entre ${DUREE_SEANCE_MIN} et ${DUREE_SEANCE_MAX} minutes.`
const rayon = `Indique un rayon de déplacement entre 1 et ${RAYON_KM_MAX} km.`

const MESSAGE_RPPS = 'Indique ton numéro RPPS : il compte 11 chiffres.'

export const schemaProfilCoach = z
  .object({
    metier: z.enum(METIERS_COACH, { error: 'Choisis ton métier dans la liste.' }),
    numeroRpps: z
      .string({ error: MESSAGE_RPPS })
      .transform((valeur) => valeur.replace(/\s+/g, ''))
      .refine((valeur) => valeur === '' || FORMAT_RPPS.test(valeur), { error: MESSAGE_RPPS })
      .nullable()
      .transform((valeur) => valeur || null),
    nomAffiche: z
      .string({ error: 'Indique le nom à afficher sur ta fiche.' })
      .trim()
      .min(2, 'Indique le nom à afficher sur ta fiche (2 caractères au minimum).')
      .max(60, 'Le nom affiché peut faire 60 caractères au maximum. Raccourcis-le un peu.'),
    accroche: texteOuVide(140, 'L’accroche peut faire 140 caractères au maximum. Raccourcis-la un peu.'),
    presentation: texteOuVide(2000, 'La présentation peut faire 2 000 caractères au maximum. Raccourcis-la un peu.'),
    photo: z.uuid('Cette photo est introuvable. Choisis-en une autre.').nullable(),
    sports: z
      .array(z.uuid('Ce sport est introuvable. Choisis-le dans la liste.'), {
        error: 'Choisis tes sports dans la liste.',
      })
      .max(10, 'Tu peux choisir 10 sports au maximum.'),
    publics: z.array(z.enum(PUBLICS_COACH, { error: 'Choisis les publics dans la liste.' })),
    langues: z.array(z.enum(LANGUES_COACH, { error: 'Choisis les langues dans la liste.' })),
    tarifSeance: z
      .number({ error: tarif })
      .int(tarif)
      .min(TARIF_SEANCE_MIN_CENTIMES, tarif)
      .max(TARIF_SEANCE_MAX_CENTIMES, tarif)
      .nullable(),
    dureeSeance: z.number({ error: duree }).int(duree).min(DUREE_SEANCE_MIN, duree).max(DUREE_SEANCE_MAX, duree).nullable(),
    lieux: z.array(z.enum(LIEUX_COACH, { error: 'Choisis les lieux dans la liste.' })),
    rayonKm: z.number({ error: rayon }).int(rayon).min(1, rayon).max(RAYON_KM_MAX, rayon).nullable(),
    precisionsSalle: texteOuVide(500, 'Ce texte peut faire 500 caractères au maximum. Raccourcis-le un peu.'),
    adresseCabinet: texteOuVide(200, 'L’adresse du cabinet peut faire 200 caractères au maximum. Raccourcis-la un peu.'),
    codeCommune: z.string({ error: 'Choisis ta ville dans la liste proposée.' }).trim().nullable(),
    disponibilites: z
      .array(creneau, { error: 'Ajoute tes créneaux un par un.' })
      .max(50, 'Tu peux enregistrer 50 créneaux au maximum.')
      .refine(sansChevauchement, { error: 'Deux créneaux du même jour se chevauchent. Ajuste leurs heures.' }),
    politiqueAnnulation: z.enum(POLITIQUES_ANNULATION, { error: 'Choisis une politique d’annulation dans la liste.' }),
  })
  .partial()

export type ProfilCoachValide = z.infer<typeof schemaProfilCoach>

const CHAMPS = Object.keys(schemaProfilCoach.shape) as ChampProfilCoach[]

export function erreursParChamp(erreur: z.ZodError): ErreursProfilCoach {
  const erreurs: ErreursProfilCoach = {}
  for (const probleme of erreur.issues) {
    const champ = CHAMPS.find((nom) => nom === probleme.path[0])
    if (champ && !erreurs[champ]) erreurs[champ] = probleme.message
  }
  return erreurs
}

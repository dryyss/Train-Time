import type {
  Access,
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  CollectionConfig,
  TextareaFieldValidation,
} from 'payload'

import { recalculerNoteCoach } from '../lib/avis/note'
import { adminSeulement, adminSeulementChamp, estAdministrateur, personne, personneChamp } from './acces'

/**
 * Avis d'un élève après une séance payée et réalisée : un seul par réservation.
 * La création passe par `laisserAvis` (`src/lib/avis`), qui vérifie la règle côté serveur.
 * Train Time ne crée, n'importe et ne réécrit aucun avis : un administrateur peut seulement le masquer,
 * avec un motif. Lecture publique seulement si l'avis est publié.
 */

export const NOTE_MIN = 1
export const NOTE_MAX = 5
export const COMMENTAIRE_AVIS_MAX = 1000
export const REPONSE_AVIS_MAX = 1000

const lireAvis: Access = ({ req }) => (estAdministrateur(req) ? true : { statut: { equals: 'publie' } })

const identifiant = (valeur: unknown): string | undefined => {
  if (typeof valeur === 'string') return valeur
  if (valeur && typeof valeur === 'object' && 'id' in valeur && typeof valeur.id === 'string') return valeur.id
  return undefined
}

const validerMotif: TextareaFieldValidation = (valeur, { siblingData }) => {
  if ((siblingData as { statut?: unknown }).statut === 'masque' && !valeur?.trim()) {
    return 'Indique pourquoi cet avis est masqué : un retrait est toujours motivé.'
  }
  return true
}

const daterMasquage: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data.statut === 'masque' && originalDoc?.statut !== 'masque') data.masqueLe = new Date().toISOString()
  if (data.statut === 'publie') data.masqueLe = null
  return data
}

const recalculerApresChangement: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const coach = identifiant(doc.coach)
  const ancien = identifiant(previousDoc?.coach)
  if (coach) await recalculerNoteCoach(req.payload, coach, req)
  if (ancien && ancien !== coach) await recalculerNoteCoach(req.payload, ancien, req)
  return doc
}

const recalculerApresSuppression: CollectionAfterDeleteHook = async ({ doc, req }) => {
  const coach = identifiant(doc.coach)
  if (coach) await recalculerNoteCoach(req.payload, coach, req)
  return doc
}

export const Avis: CollectionConfig = {
  slug: 'avis',
  labels: { singular: 'Avis', plural: 'Avis' },
  // Sans ce nom, Payload génère le type `Avi`.
  typescript: { interface: 'Avis' },
  admin: {
    group: 'Réservations',
    defaultColumns: ['createdAt', 'coach', 'note', 'statut'],
    listSearchableFields: ['commentaire'],
    description: 'Un avis ne se réécrit pas. Pour le retirer, passe-le à « Masqué » et indique le motif.',
  },
  access: {
    create: personne,
    read: lireAvis,
    update: adminSeulement,
    delete: adminSeulement,
  },
  hooks: {
    beforeChange: [daterMasquage],
    afterChange: [recalculerApresChangement],
    afterDelete: [recalculerApresSuppression],
  },
  fields: [
    {
      name: 'reservation',
      label: 'Réservation',
      type: 'relationship',
      relationTo: 'reservations',
      required: true,
      unique: true,
      index: true,
      access: { read: adminSeulementChamp, update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'eleve',
      label: 'Élève',
      type: 'relationship',
      relationTo: 'utilisateurs',
      required: true,
      index: true,
      access: { read: adminSeulementChamp, update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'coach',
      label: 'Coach',
      type: 'relationship',
      relationTo: 'coachs',
      required: true,
      index: true,
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'dateSeance',
      label: 'Date de la séance',
      type: 'date',
      required: true,
      access: { update: personneChamp },
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'note',
      label: 'Note (1 à 5)',
      type: 'number',
      required: true,
      min: NOTE_MIN,
      max: NOTE_MAX,
      validate: (valeur: unknown) =>
        (typeof valeur === 'number' && Number.isInteger(valeur) && valeur >= NOTE_MIN && valeur <= NOTE_MAX) ||
        'La note est un nombre entier de 1 à 5.',
      access: { update: personneChamp },
      admin: { readOnly: true, step: 1 },
    },
    {
      name: 'commentaire',
      label: 'Commentaire',
      type: 'textarea',
      maxLength: COMMENTAIRE_AVIS_MAX,
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'reponseCoach',
      label: 'Réponse du coach',
      type: 'textarea',
      maxLength: REPONSE_AVIS_MAX,
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'reponduLe',
      label: 'Réponse du',
      type: 'date',
      access: { update: personneChamp },
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'statut',
      label: 'Statut',
      type: 'select',
      required: true,
      defaultValue: 'publie',
      index: true,
      options: [
        { label: 'Publié', value: 'publie' },
        { label: 'Masqué', value: 'masque' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'motifMasquage',
      label: 'Motif du masquage',
      type: 'textarea',
      maxLength: 500,
      validate: validerMotif,
      access: { read: adminSeulementChamp },
      admin: { position: 'sidebar', condition: (donnees) => donnees?.statut === 'masque' },
    },
    {
      name: 'masqueLe',
      label: 'Masqué le',
      type: 'date',
      access: { read: adminSeulementChamp },
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
}

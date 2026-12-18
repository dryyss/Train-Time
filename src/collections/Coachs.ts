import {
  APIError,
  type Access,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type FieldHook,
  type TextFieldSingleValidation,
  type TextareaFieldValidation,
} from 'payload'

import {
  CONTEXTE_RECALCUL_ASSURANCE,
  FORMAT_RPPS,
  LIBELLES_METIER,
  METIERS_COACH,
  dossierModifiable,
  exigeRpps,
  piecesExigees,
  type MetierCoach,
} from '../lib/coachs/regles'
import { slugifier } from '../lib/texte'
import { adminSeulement, adminSeulementChamp, estAdministrateur, personneChamp } from './acces'

/**
 * Une seule collection pour tous les professionnels (coach sportif, diététicien, psychologue, préparateur mental),
 * distingués par `metier`. Aucune donnée de santé ici : ni motif de consultation, ni pathologie, ni objectif de santé.
 *
 * RÈGLE CENTRALE : un coach n'est lisible publiquement que si `statut = verifie`.
 * Seul un administrateur passe un coach à `verifie`, `refuse` ou `suspendu`.
 * Le code applicatif (API locale sans administrateur) ne peut que créer un brouillon,
 * puis passer de `brouillon` ou `refuse` à `en_attente`.
 */

export const STATUTS_COACH = ['brouillon', 'en_attente', 'verifie', 'refuse', 'suspendu'] as const
export type StatutCoach = (typeof STATUTS_COACH)[number]

export const LIEUX_COACH = ['domicile', 'exterieur', 'salle_client', 'cabinet', 'visio'] as const
// Décision P05 : pas d'enfants, d'adolescents ni de femmes enceintes tant que l'avocat n'a pas répondu.
export const PUBLICS_COACH = ['debutants', 'confirmes', 'competiteurs', 'seniors'] as const
export const LANGUES_COACH = ['fr', 'en', 'es', 'pt', 'it', 'de', 'ar', 'zh'] as const
export const POLITIQUES_ANNULATION = ['souple', 'moderee', 'stricte'] as const

/** Garde-fous de saisie (une faute de frappe ne doit pas publier une séance à 3 centimes), pas une grille de prix. */
export const TARIF_SEANCE_MIN_CENTIMES = 500
export const TARIF_SEANCE_MAX_CENTIMES = 100_000
export const DUREE_SEANCE_MIN = 15
export const DUREE_SEANCE_MAX = 240
export const RAYON_KM_MAX = 100

export const FORMAT_HEURE = /^([01]\d|2[0-3]):[0-5]\d$/

const lireCoachs: Access = ({ req }) => (estAdministrateur(req) ? true : { statut: { equals: 'verifie' } })

const genererSlug: FieldHook = async ({ data, operation, originalDoc, req, value }) => {
  if (operation === 'update' && originalDoc) return (originalDoc as { slug?: string }).slug
  const base = slugifier(typeof value === 'string' && value ? value : String(data?.nomAffiche ?? '')) || 'coach'
  for (let numero = 1; numero < 1000; numero += 1) {
    const candidat = numero === 1 ? base : `${base}-${numero}`
    const { totalDocs } = await req.payload.count({
      collection: 'coachs',
      where: { slug: { equals: candidat } },
      req,
    })
    if (totalDocs === 0) return candidat
  }
  return `${base}-${Date.now()}`
}

const garderUtilisateur: FieldHook = ({ operation, originalDoc, value }) => {
  if (operation !== 'update' || !originalDoc) return value
  const actuel = (originalDoc as { utilisateur?: unknown }).utilisateur
  return actuel && typeof actuel === 'object' && 'id' in actuel ? actuel.id : actuel
}

const validerPrecisionsSalle: TextareaFieldValidation = (valeur, { siblingData }) => {
  const lieux = (siblingData as { lieux?: unknown }).lieux
  if (Array.isArray(lieux) && lieux.includes('salle_client') && !valeur?.trim()) {
    return 'Précise dans quelles salles tu as le droit d’exercer : c’est obligatoire quand tu proposes la salle du client.'
  }
  if (valeur && valeur.length > 500) return 'Ce texte peut faire 500 caractères au maximum.'
  return true
}

/** La salle de l'élève est réservée aux coachs sportifs. */
const validerLieux = (valeur: unknown, { siblingData }: { siblingData: unknown }): string | true => {
  const metier = (siblingData as { metier?: unknown }).metier
  if (Array.isArray(valeur) && valeur.includes('salle_client') && metier && metier !== 'coach_sportif') {
    return 'La salle de l’élève est réservée aux coachs sportifs. Retire ce lieu.'
  }
  return true
}

const validerAdresseCabinet: TextareaFieldValidation = (valeur, { siblingData }) => {
  const lieux = (siblingData as { lieux?: unknown }).lieux
  if (Array.isArray(lieux) && lieux.includes('cabinet') && !valeur?.trim()) {
    return 'Indique l’adresse du cabinet : c’est obligatoire quand tu reçois au cabinet.'
  }
  if (valeur && valeur.length > 200) return 'Cette adresse peut faire 200 caractères au maximum.'
  return true
}

const validerRpps: TextFieldSingleValidation = (valeur) =>
  !valeur || FORMAT_RPPS.test(valeur) || 'Le numéro RPPS compte 11 chiffres, sans espace.'

const validerHeure: TextFieldSingleValidation = (valeur) =>
  (typeof valeur === 'string' && FORMAT_HEURE.test(valeur)) || 'Indique une heure au format HH:MM (exemple : 18:30).'

const validerFin: TextFieldSingleValidation = (valeur, { siblingData }) => {
  if (typeof valeur !== 'string' || !FORMAT_HEURE.test(valeur)) {
    return 'Indique une heure au format HH:MM (exemple : 18:30).'
  }
  const debut = (siblingData as { debut?: unknown }).debut
  if (typeof debut === 'string' && valeur <= debut) return 'L’heure de fin doit être après l’heure de début.'
  return true
}

const garderStatut: CollectionBeforeChangeHook = async ({ data, operation, originalDoc, req }) => {
  const admin = estAdministrateur(req)
  const precedent = operation === 'update' ? originalDoc : undefined
  const avant: StatutCoach | undefined = precedent?.statut
  const apres: StatutCoach = data.statut ?? avant ?? 'brouillon'
  const metier: MetierCoach = data.metier ?? precedent?.metier ?? 'coach_sportif'
  const numeroRpps: string | null = (data.numeroRpps === undefined ? precedent?.numeroRpps : data.numeroRpps) ?? null

  // Badges : « coach fondateur » ne se donne que par un administrateur ;
  // « assurance contrôlée » ne vient que du contrôle d'une attestation (hook de `justificatifs`).
  if (!admin) data.coachFondateur = precedent?.coachFondateur ?? false
  if (!req.context?.[CONTEXTE_RECALCUL_ASSURANCE]) data.assuranceControlee = precedent?.assuranceControlee ?? false

  if (!admin) {
    const autorise =
      operation === 'create'
        ? apres === 'brouillon'
        : apres === avant || (apres === 'en_attente' && (avant === 'brouillon' || avant === 'refuse'))
    if (!autorise) {
      throw new APIError('Seul un administrateur peut vérifier, refuser ou suspendre un coach.', 403)
    }
    // Une fois le dossier envoyé, ce qui a été (ou sera) contrôlé ne change plus sans un administrateur.
    if (precedent && !dossierModifiable(avant)) {
      const metierChange = data.metier !== undefined && data.metier !== precedent.metier
      const rppsChange = data.numeroRpps !== undefined && (data.numeroRpps ?? null) !== (precedent.numeroRpps ?? null)
      if (metierChange || rppsChange) {
        throw new APIError(
          'Le métier et le numéro RPPS ne se modifient plus une fois le dossier envoyé : seul un administrateur peut le faire.',
          403,
        )
      }
    }
    return data
  }

  if (apres === 'verifie' && avant !== 'verifie') {
    // Aucune validation automatique : chaque pièce exigée pour le métier doit avoir été contrôlée une par une.
    const identifiant = precedent?.id
    for (const type of piecesExigees(metier)) {
      const { totalDocs } = identifiant
        ? await req.payload.count({
            collection: 'justificatifs',
            where: {
              and: [{ coach: { equals: identifiant } }, { type: { equals: type } }, { statut: { equals: 'valide' } }],
            },
            req,
          })
        : { totalDocs: 0 }
      if (totalDocs === 0) {
        throw new APIError(
          metier === 'coach_sportif'
            ? 'Ce coach ne peut pas être vérifié : valide d’abord son diplôme et sa carte professionnelle dans les justificatifs.'
            : 'Ce professionnel ne peut pas être vérifié : valide d’abord son diplôme (ou son justificatif de formation) dans les justificatifs.',
          400,
        )
      }
    }
    if (exigeRpps(metier) && !(numeroRpps && FORMAT_RPPS.test(numeroRpps))) {
      throw new APIError(
        'Ce professionnel ne peut pas être vérifié : son numéro RPPS manque. Contrôle son inscription au RPPS avant de valider.',
        400,
      )
    }
    data.verifieLe = new Date().toISOString()
    data.verifiePar = req.user?.id
  }
  return data
}

export const Coachs: CollectionConfig = {
  slug: 'coachs',
  labels: { singular: 'Coach', plural: 'Coachs' },
  admin: {
    group: 'Professionnels',
    useAsTitle: 'nomAffiche',
    // `updatedAt` tient lieu de date de dépôt : l'envoi en vérification est la dernière modification du dossier.
    defaultColumns: ['nomAffiche', 'metier', 'ville', 'statut', 'updatedAt'],
    listSearchableFields: ['nomAffiche', 'ville', 'slug', 'numeroRpps'],
    description:
      'Coachs sportifs et spécialistes. Un professionnel n’est visible sur le site qu’au statut « Vérifié ». Les pièces et les décisions sont en haut de chaque fiche.',
  },
  access: {
    create: adminSeulement,
    read: lireCoachs,
    update: adminSeulement,
    delete: adminSeulement,
  },
  hooks: {
    beforeChange: [garderStatut],
  },
  fields: [
    {
      // Administration : pièces du dossier et décisions (valider, refuser, suspendre). Aucune donnée stockée.
      name: 'dossierVerification',
      type: 'ui',
      admin: { components: { Field: '/components/admin/DossierCoach' }, disableListColumn: true },
    },
    {
      name: 'utilisateur',
      label: 'Compte',
      type: 'relationship',
      relationTo: 'utilisateurs',
      required: true,
      unique: true,
      index: true,
      access: { read: adminSeulementChamp },
      hooks: { beforeValidate: [garderUtilisateur] },
      admin: { readOnly: true },
    },
    {
      name: 'statut',
      label: 'Statut de vérification',
      type: 'select',
      required: true,
      defaultValue: 'brouillon',
      index: true,
      options: [
        { label: 'Brouillon', value: 'brouillon' },
        { label: 'En attente de vérification', value: 'en_attente' },
        { label: 'Vérifié (visible)', value: 'verifie' },
        { label: 'Refusé', value: 'refuse' },
        { label: 'Suspendu', value: 'suspendu' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Passe à « Vérifié » seulement après avoir validé le diplôme et la carte professionnelle dans les justificatifs.',
      },
    },
    {
      name: 'motifRefus',
      label: 'Motif du refus ou de la suspension',
      type: 'textarea',
      access: { read: adminSeulementChamp },
      admin: { position: 'sidebar' },
    },
    {
      name: 'verifieLe',
      label: 'Vérifié le',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'verifiePar',
      label: 'Vérifié par',
      type: 'relationship',
      relationTo: 'admins',
      access: { read: adminSeulementChamp },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'metier',
      label: 'Métier',
      type: 'select',
      required: true,
      defaultValue: 'coach_sportif',
      index: true,
      options: METIERS_COACH.map((value) => ({ label: LIBELLES_METIER[value], value })),
    },
    {
      // Titres protégés (diététicien, psychologue). Sert au contrôle, jamais publié.
      name: 'numeroRpps',
      label: 'Numéro RPPS',
      type: 'text',
      validate: validerRpps,
      access: { read: adminSeulementChamp },
      admin: {
        description: '11 chiffres. Exigé pour un diététicien ou un psychologue. Jamais affiché sur la fiche.',
        condition: (donnees) => donnees?.metier === 'dieteticien' || donnees?.metier === 'psychologue',
      },
    },
    { name: 'nomAffiche', label: 'Nom affiché', type: 'text', required: true, minLength: 2, maxLength: 60 },
    {
      name: 'slug',
      label: 'Adresse de la fiche',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      hooks: { beforeValidate: [genererSlug] },
      admin: { readOnly: true, description: 'Créée à partir du nom affiché, elle ne change plus ensuite.' },
    },
    { name: 'accroche', label: 'Accroche', type: 'text', maxLength: 140 },
    {
      name: 'presentation',
      label: 'Présentation',
      type: 'textarea',
      maxLength: 2000,
      admin: { description: 'Aucune information de santé dans ce texte.' },
    },
    { name: 'photo', label: 'Photo', type: 'upload', relationTo: 'media' },
    { name: 'sports', label: 'Sports', type: 'relationship', relationTo: 'sports', hasMany: true },
    {
      name: 'publics',
      label: 'Publics',
      type: 'select',
      hasMany: true,
      options: [
        { label: 'Débutants', value: 'debutants' },
        { label: 'Confirmés', value: 'confirmes' },
        { label: 'Compétiteurs', value: 'competiteurs' },
        { label: 'Seniors', value: 'seniors' },
      ],
    },
    {
      name: 'langues',
      label: 'Langues parlées',
      type: 'select',
      hasMany: true,
      defaultValue: ['fr'],
      options: [
        { label: 'Français', value: 'fr' },
        { label: 'Anglais', value: 'en' },
        { label: 'Espagnol', value: 'es' },
        { label: 'Portugais', value: 'pt' },
        { label: 'Italien', value: 'it' },
        { label: 'Allemand', value: 'de' },
        { label: 'Arabe', value: 'ar' },
        { label: 'Chinois', value: 'zh' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'tarifSeance',
          label: 'Tarif de la séance (en centimes)',
          type: 'number',
          min: TARIF_SEANCE_MIN_CENTIMES,
          max: TARIF_SEANCE_MAX_CENTIMES,
          validate: (valeur: unknown) => {
            if (valeur === null || valeur === undefined) return true
            if (typeof valeur !== 'number' || !Number.isInteger(valeur)) {
              return 'Le tarif est un nombre entier de centimes (4500 pour 45 €).'
            }
            if (valeur < TARIF_SEANCE_MIN_CENTIMES || valeur > TARIF_SEANCE_MAX_CENTIMES) {
              return `Le tarif doit être compris entre ${TARIF_SEANCE_MIN_CENTIMES / 100} € et ${TARIF_SEANCE_MAX_CENTIMES / 100} €.`
            }
            return true
          },
          admin: { step: 1, description: 'Fixé par le coach. 4500 = 45 €.' },
        },
        {
          name: 'dureeSeance',
          label: 'Durée de la séance (minutes)',
          type: 'number',
          defaultValue: 60,
          min: DUREE_SEANCE_MIN,
          max: DUREE_SEANCE_MAX,
          admin: { step: 5 },
        },
      ],
    },
    {
      name: 'lieux',
      label: 'Lieux proposés',
      type: 'select',
      hasMany: true,
      validate: validerLieux,
      options: [
        { label: 'Au domicile de l’élève', value: 'domicile' },
        { label: 'En extérieur', value: 'exterieur' },
        { label: 'Dans la salle de l’élève', value: 'salle_client' },
        { label: 'Au cabinet du professionnel', value: 'cabinet' },
        { label: 'En visio', value: 'visio' },
      ],
    },
    {
      // Non publiée : l'adresse n'est transmise à l'élève qu'après le paiement.
      name: 'adresseCabinet',
      label: 'Adresse du cabinet',
      type: 'textarea',
      validate: validerAdresseCabinet,
      access: { read: adminSeulementChamp },
      admin: { description: 'Obligatoire si « Au cabinet du professionnel » est coché. Non publiée.' },
    },
    {
      name: 'rayonKm',
      label: 'Rayon de déplacement (km)',
      type: 'number',
      min: 1,
      max: RAYON_KM_MAX,
      admin: { step: 1, description: 'Pour les séances à domicile.' },
    },
    {
      name: 'precisionsSalle',
      label: 'Salles où le coach déclare avoir le droit d’exercer',
      type: 'textarea',
      validate: validerPrecisionsSalle,
      access: { read: adminSeulementChamp },
      admin: {
        description:
          'Coach sportif seulement. Obligatoire si « Dans la salle de l’élève » est coché. Déclaration du coach, non publiée.',
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'ville', label: 'Ville', type: 'text', maxLength: 100 },
        { name: 'codePostal', label: 'Code postal', type: 'text', maxLength: 5 },
        { name: 'codeCommune', label: 'Code commune (INSEE)', type: 'text', maxLength: 5, index: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'latitude', label: 'Latitude', type: 'number', min: -90, max: 90 },
        { name: 'longitude', label: 'Longitude', type: 'number', min: -180, max: 180 },
      ],
    },
    {
      name: 'disponibilites',
      label: 'Disponibilités',
      labels: { singular: 'Créneau', plural: 'Créneaux' },
      type: 'array',
      maxRows: 50,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'jour',
              label: 'Jour (1 = lundi, 7 = dimanche)',
              type: 'number',
              required: true,
              min: 1,
              max: 7,
              validate: (valeur: unknown) =>
                (typeof valeur === 'number' && Number.isInteger(valeur) && valeur >= 1 && valeur <= 7) ||
                'Choisis un jour entre 1 (lundi) et 7 (dimanche).',
            },
            { name: 'debut', label: 'Début (HH:MM)', type: 'text', required: true, validate: validerHeure },
            { name: 'fin', label: 'Fin (HH:MM)', type: 'text', required: true, validate: validerFin },
          ],
        },
      ],
    },
    {
      name: 'politiqueAnnulation',
      label: 'Politique d’annulation',
      type: 'select',
      defaultValue: 'moderee',
      options: [
        { label: 'Souple', value: 'souple' },
        { label: 'Modérée', value: 'moderee' },
        { label: 'Stricte', value: 'stricte' },
      ],
    },
    {
      name: 'coachFondateur',
      label: 'Coach fondateur',
      type: 'checkbox',
      defaultValue: false,
      access: { create: adminSeulementChamp, update: adminSeulementChamp },
      admin: { position: 'sidebar', description: 'Badge donné à la main aux premiers coachs de la plateforme.' },
    },
    {
      name: 'assuranceControlee',
      label: 'Assurance contrôlée',
      type: 'checkbox',
      defaultValue: false,
      access: { create: personneChamp, update: personneChamp },
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Calculé : vrai tant qu’une attestation d’assurance est validée dans les justificatifs.',
      },
    },
    {
      name: 'stripeCompteId',
      label: 'Compte Stripe connecté',
      type: 'text',
      index: true,
      access: { read: adminSeulementChamp },
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'paiementsActifs',
      label: 'Paiements actifs',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      // Calculée à partir des avis publiés. Aucune note par défaut.
      name: 'noteMoyenne',
      label: 'Note moyenne',
      type: 'number',
      min: 1,
      max: 5,
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      name: 'nombreAvis',
      label: 'Nombre d’avis',
      type: 'number',
      defaultValue: 0,
      min: 0,
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}

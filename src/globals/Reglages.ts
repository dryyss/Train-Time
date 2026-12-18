import type { Field, GlobalConfig, NumberField, NumberFieldSingleValidation } from 'payload'

import { adminSeulement } from '../collections/acces'

/**
 * Réglages de la plateforme. C'est le SEUL endroit où vivent les taux de commission,
 * les délais et les règles d'annulation : le code les lit avec `lireReglages()` (src/lib/reglages.ts),
 * il ne les recopie jamais en constantes.
 */

const entier = (
  name: string,
  label: string,
  defaultValue: number,
  bornes: { min: number; max: number },
  description?: string,
  validate?: NumberFieldSingleValidation,
): NumberField => ({
  name,
  label,
  type: 'number',
  hasMany: false,
  required: true,
  ...(validate ? { validate } : {}),
  defaultValue,
  min: bornes.min,
  max: bornes.max,
  admin: { step: 1, ...(description ? { description } : {}) },
})

const validerPartiel: NumberFieldSingleValidation = (valeur, { siblingData }) => {
  const total = (siblingData as Partial<DefautsPolitique>).totalJusquaHeures
  if (typeof valeur !== 'number' || !Number.isFinite(valeur) || valeur < 0) {
    return 'Indique un nombre d’heures positif.'
  }
  if (typeof total === 'number' && valeur > total) {
    return 'Le remboursement partiel ne peut pas commencer avant la fin du remboursement total.'
  }
  return true
}

type DefautsPolitique = { totalJusquaHeures: number; partielJusquaHeures: number; partielPourcentage: number }

/**
 * Une politique d'annulation : remboursement total jusqu'à `totalJusquaHeures` avant la séance,
 * puis `partielPourcentage` % jusqu'à `partielJusquaHeures`, puis rien.
 */
const politique = (name: string, label: string, defauts: DefautsPolitique): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    {
      type: 'row',
      fields: [
        entier(
          'totalJusquaHeures',
          'Remboursement total jusqu’à (heures avant la séance)',
          defauts.totalJusquaHeures,
          { min: 0, max: 24 * 60 },
        ),
        entier(
          'partielJusquaHeures',
          'Remboursement partiel jusqu’à (heures avant la séance)',
          defauts.partielJusquaHeures,
          { min: 0, max: 24 * 60 },
          'Même valeur que le remboursement total s’il n’y a pas de remboursement partiel.',
          validerPartiel,
        ),
        entier('partielPourcentage', 'Part remboursée ensuite (%)', defauts.partielPourcentage, {
          min: 0,
          max: 100,
        }),
      ],
    },
  ],
})

export const Reglages: GlobalConfig = {
  slug: 'reglages',
  label: 'Réglages',
  admin: { group: 'Réglages' },
  access: {
    read: adminSeulement,
    update: adminSeulement,
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Commission',
      fields: [
        {
          name: 'tauxCommissionStandard',
          label: 'Commission standard (%)',
          type: 'number',
          required: true,
          defaultValue: 15,
          min: 0,
          max: 50,
          admin: { description: 'Élève trouvé par la plateforme. Le taux est figé sur chaque réservation.' },
        },
        {
          name: 'tauxCommissionClientApporte',
          label: 'Commission pour un client apporté par le coach (%)',
          type: 'number',
          required: true,
          defaultValue: 5,
          min: 0,
          max: 50,
        },
        {
          name: 'tauxCommissionSpecialiste',
          label: 'Commission sur la consultation d’un spécialiste (%)',
          type: 'number',
          required: true,
          defaultValue: 0,
          min: 0,
          max: 50,
          admin: {
            description:
              'Métiers autres que coach sportif (diététicien, psychologue, préparateur mental). 0 : consultation réglée sans commission.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Réservation',
      fields: [
        entier(
          'delaiValidationAutoHeures',
          'Validation automatique de la séance après (heures)',
          48,
          { min: 1, max: 24 * 30 },
          'Sans réponse de l’élève, la séance est validée et le coach est payé.',
        ),
        entier('reservationDelaiMinHeures', 'Délai minimal avant une séance (heures)', 12, {
          min: 0,
          max: 24 * 14,
        }),
        entier('reservationHorizonJours', 'Réservation possible jusqu’à (jours à l’avance)', 28, {
          min: 1,
          max: 365,
        }),
      ],
    },
    {
      name: 'annulation',
      label: 'Règles d’annulation',
      type: 'group',
      fields: [
        politique('souple', 'Politique souple', {
          totalJusquaHeures: 24,
          partielJusquaHeures: 24,
          partielPourcentage: 0,
        }),
        politique('moderee', 'Politique modérée', {
          totalJusquaHeures: 48,
          partielJusquaHeures: 24,
          partielPourcentage: 50,
        }),
        politique('stricte', 'Politique stricte', {
          totalJusquaHeures: 7 * 24,
          partielJusquaHeures: 48,
          partielPourcentage: 50,
        }),
      ],
    },
  ],
}

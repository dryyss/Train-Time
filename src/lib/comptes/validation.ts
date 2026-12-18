import { z } from 'zod'

/**
 * Confirmation d'un compte à la première connexion. Fichier pur (aucun import du serveur).
 * Aucune donnée de santé, aucune date de naissance : seulement la déclaration de majorité.
 */
export const DESTINATIONS_COMPTE = ['eleve', 'coach'] as const
export type DestinationCompte = (typeof DESTINATIONS_COMPTE)[number]

export type ChampConfirmation = 'prenom' | 'nom' | 'majeur' | 'conditions' | 'profil'

export type ErreursConfirmation = Partial<Record<ChampConfirmation, string>>

export const schemaConfirmationCompte = z.object({
  prenom: z
    .string({ error: 'Indique ton prénom.' })
    .trim()
    .min(1, 'Indique ton prénom.')
    .max(60, 'Ton prénom peut faire 60 caractères au maximum.'),
  nom: z
    .string({ error: 'Indique ton nom.' })
    .trim()
    .min(1, 'Indique ton nom.')
    .max(80, 'Ton nom peut faire 80 caractères au maximum.'),
  majeur: z.literal(true, {
    error: 'Coche la case pour confirmer que tu as 18 ans ou plus. Les comptes sont réservés aux majeurs.',
  }),
  conditions: z.literal(true, {
    error: "Coche la case pour accepter les conditions d'utilisation.",
  }),
  profil: z.enum(DESTINATIONS_COMPTE, {
    error: 'Dis-nous si tu cherches un coach ou si tu es coach ou spécialiste.',
  }),
})

const CHAMPS = Object.keys(schemaConfirmationCompte.shape) as ChampConfirmation[]

export function erreursDeConfirmation(erreur: z.ZodError): ErreursConfirmation {
  const erreurs: ErreursConfirmation = {}
  for (const probleme of erreur.issues) {
    const champ = CHAMPS.find((nom) => nom === probleme.path[0])
    if (champ && !erreurs[champ]) erreurs[champ] = probleme.message
  }
  return erreurs
}

import type { Payload } from 'payload'

import { versCsv, type CelluleCsv } from './csv'

/**
 * Export de la liste d'attente, réservé aux administrateurs (le contrôle est fait par l'endpoint).
 * L'empreinte de l'adresse IP n'est JAMAIS exportée : elle n'est même pas lue en base (`select`).
 * La liste ne sert qu'à prévenir de l'ouverture : pas d'import dans un autre outil sans nouvel accord.
 */
export const COLONNES_EXPORT_LISTE_ATTENTE = [
  'Rôle',
  'Prénom',
  'E-mail',
  'Ville',
  'Sport',
  'Coach de jeux vidéo',
  'Accord donné',
  'Version du texte',
  "Date de l'accord (UTC)",
  "Date d'inscription (UTC)",
] as const

const LIBELLES_ROLE: Record<string, string> = { eleve: 'Élève', coach: 'Coach' }

const TAILLE_PAGE = 500

export async function exporterListeAttenteCsv(payload: Payload): Promise<{ csv: string; nombre: number }> {
  const lignes: CelluleCsv[][] = []
  for (let page = 1; ; page += 1) {
    const resultat = await payload.find({
      collection: 'liste-attente',
      sort: 'createdAt',
      limit: TAILLE_PAGE,
      page,
      depth: 0,
      select: {
        role: true,
        prenom: true,
        email: true,
        ville: true,
        sport: true,
        coachGaming: true,
        consentement: true,
        consentementVersion: true,
        consentementLe: true,
        createdAt: true,
      },
    })
    for (const inscription of resultat.docs) {
      lignes.push([
        LIBELLES_ROLE[inscription.role] ?? inscription.role,
        inscription.prenom,
        inscription.email,
        inscription.ville,
        inscription.sport,
        inscription.role === 'coach' ? (inscription.coachGaming ? 'oui' : 'non') : '',
        inscription.consentement ? 'oui' : 'non',
        inscription.consentementVersion,
        inscription.consentementLe,
        inscription.createdAt,
      ])
    }
    if (!resultat.hasNextPage) break
  }
  return { csv: versCsv(COLONNES_EXPORT_LISTE_ATTENTE, lignes), nombre: lignes.length }
}

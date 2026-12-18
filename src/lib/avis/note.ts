import type { Payload } from 'payload'

import { lignes, sql, type RequeteTransaction } from '../reservations/sql'

/**
 * Recalcule la note moyenne et le nombre d'avis d'un coach à partir de ses avis publiés.
 * Une seule instruction SQL : deux avis enregistrés en même temps ne peuvent pas fausser le compte.
 * Sans avis publié, la note est vide : il n'y a jamais de note par défaut.
 * Appelé par les hooks de la collection `avis` (création, modification, suppression).
 */
export async function recalculerNoteCoach(
  payload: Payload,
  coachId: string,
  req?: Partial<RequeteTransaction>,
): Promise<void> {
  await lignes(
    payload,
    sql`
      update coachs
      set
        note_moyenne = (
          select round(avg(a.note)::numeric, 2) from avis a where a.coach_id = ${coachId}::uuid and a.statut = 'publie'
        ),
        nombre_avis = (
          select count(*) from avis a where a.coach_id = ${coachId}::uuid and a.statut = 'publie'
        )
      where id = ${coachId}::uuid
    `,
    req,
  )
}

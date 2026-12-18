/**
 * Tâches planifiées. Chacune est idempotente et se contente de rapprocher l'état de la base de ce
 * qu'il devrait être : la relancer, ou en manquer une exécution, ne casse rien.
 *
 * Elles sont appelées par `GET /api/taches/quotidien` et `GET /api/taches/frequent`, protégées par
 * l'en-tête `Authorization: Bearer <CRON_SECRET>` (convention des tâches planifiées de Vercel :
 * https://vercel.com/docs/cron-jobs/manage-cron-jobs#securing-cron-jobs).
 */
import { timingSafeEqual } from 'node:crypto'

import { purgerEmpreintesIp } from '@/lib/liste-attente'
import { envoyerNotification } from '@/lib/notifications'
import { obtenirPayload } from '@/lib/payload'
import { lireReglages } from '@/lib/reglages'
import { expirerReservationsNonPayees, validerSeancesAutomatiquement } from '@/lib/reservations'
import { lignes, sql } from '@/lib/reservations/sql'

import {
  INDISPONIBLE,
  PAIEMENT_INDISPONIBLE,
  dejaReussi,
  detailsDe,
  echec,
  horloge,
  idDe,
  lireReservationBrute,
  nomErreur,
  prestataireActif,
  rembourserEleve,
  verserAuProfessionnel,
} from './commun'
import { notifierInvitationAvis, notifierPaiementNonAbouti, notifierSeance } from './notifier'
import type { OptionsParcours, ResultatParcours } from './types'

const HEURE = 3_600_000
const JOUR = 24 * HEURE
const LOT = 200

/** Passe à `expiree` les réservations jamais payées dont la garde du créneau est finie, et prévient l'élève. */
export async function expirerNonPayees(
  options?: Pick<OptionsParcours, 'maintenant'>,
): Promise<ResultatParcours<{ expirees: number }>> {
  const resultat = await expirerReservationsNonPayees(options)
  if (!resultat.ok) return echec(resultat.message, resultat.code)
  try {
    const payload = await obtenirPayload()
    // Chaque réservation n'expire qu'une fois : le message ne part qu'une fois.
    for (const id of resultat.expirees) {
      const reservation = await lireReservationBrute(payload, id)
      if (reservation) await notifierPaiementNonAbouti(payload, reservation, null)
    }
  } catch {
    // Les réservations sont expirées : une notification manquée ne change pas le résultat.
  }
  return { ok: true, expirees: resultat.expirees.length }
}

type BilanVersements = { verses: number; enAttente: number }

/**
 * Valide les séances payées restées sans réponse de l'élève après le délai des réglages, puis verse
 * la part du professionnel. Une séance en litige n'est jamais validée ici.
 */
export async function validerSeancesPassees(
  options?: OptionsParcours,
): Promise<ResultatParcours<{ validees: number } & BilanVersements>> {
  const prestataire = prestataireActif(options)
  if (!prestataire) return PAIEMENT_INDISPONIBLE
  const resultat = await validerSeancesAutomatiquement({ maintenant: options?.maintenant, limite: LOT })
  if (!resultat.ok) return echec(resultat.message, resultat.code)

  const payload = await obtenirPayload()
  const bilan: BilanVersements = { verses: 0, enAttente: 0 }
  for (const reservation of resultat.versementsALiberer) {
    try {
      const etat = await verserAuProfessionnel(payload, prestataire, reservation)
      if (etat === 'verse') bilan.verses += 1
      if (etat === 'en_attente') bilan.enAttente += 1
    } catch (erreur) {
      // La séance est validée : `rejouerVersementsEnAttente` rattrapera ce versement.
      bilan.enAttente += 1
      payload.logger.error(`Validation automatique : versement non traité (${nomErreur(erreur)})`)
    }
    await notifierInvitationAvis(payload, reservation)
  }
  return { ok: true, validees: resultat.versementsALiberer.length, ...bilan }
}

/**
 * Verse ce qui est dû et ne l'a pas encore été : séances validées, ou annulées tard par l'élève, sans
 * versement réussi au journal. C'est un rapprochement : il rattrape aussi bien un refus du
 * prestataire (fonds pas encore disponibles) qu'une panne survenue entre la validation et le versement.
 */
export async function rejouerVersementsEnAttente(options?: OptionsParcours): Promise<ResultatParcours<BilanVersements>> {
  const prestataire = prestataireActif(options)
  if (!prestataire) return PAIEMENT_INDISPONIBLE
  const payload = await obtenirPayload()
  try {
    const aVerser = await lignes<{ id: string }>(
      payload,
      sql`
        select r.id
        from reservations r
        where (
            r.statut = 'terminee'
            or (r.statut = 'annulee_eleve' and r.payee_le is not null and coalesce(r.montant_rembourse, 0) < r.prix)
          )
          and r.montant_coach > 0
          and not exists (
            select 1 from paiements p
            where p.reservation_id = r.id and p.type = 'versement' and p.statut = 'reussi'
          )
        order by r.updated_at
        limit ${LOT}
      `,
    )
    const bilan: BilanVersements = { verses: 0, enAttente: 0 }
    for (const { id } of aVerser) {
      const reservation = await lireReservationBrute(payload, id)
      if (!reservation) continue
      const etat = await verserAuProfessionnel(payload, prestataire, reservation)
      if (etat === 'verse') bilan.verses += 1
      if (etat === 'en_attente') bilan.enAttente += 1
    }
    return { ok: true, ...bilan }
  } catch (erreur) {
    payload.logger.error(`Versements : reprise impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/** Refait les remboursements que le prestataire n'avait pas pu faire (lignes `en_attente` du journal). */
export async function rejouerRemboursementsEnAttente(
  options?: OptionsParcours,
): Promise<ResultatParcours<{ rembourses: number; enAttente: number }>> {
  const prestataire = prestataireActif(options)
  if (!prestataire) return PAIEMENT_INDISPONIBLE
  const payload = await obtenirPayload()
  try {
    const { docs } = await payload.find({
      collection: 'paiements',
      where: { and: [{ type: { equals: 'remboursement' } }, { statut: { equals: 'en_attente' } }] },
      sort: 'createdAt',
      limit: LOT,
      depth: 0,
    })
    const bilan = { rembourses: 0, enAttente: 0 }
    for (const ligne of docs) {
      const { cle, motif } = detailsDe(ligne)
      if (typeof cle !== 'string' || typeof motif !== 'string') continue
      if (await dejaReussi(payload, cle)) continue
      const etat = await rembourserEleve(payload, prestataire, {
        reservationId: idDe(ligne.reservation),
        montant: ligne.montant,
        motif,
        referencePaiement: ligne.reference,
      })
      if (etat === 'fait') bilan.rembourses += 1
      if (etat === 'en_attente') bilan.enAttente += 1
    }
    return { ok: true, ...bilan }
  } catch (erreur) {
    payload.logger.error(`Remboursements : reprise impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

// Marques « message déjà envoyé », gardées dans le magasin clé-valeur de Payload (`payload.kv`).
const PREFIXE_MARQUE = 'notification:'
const DUREE_MARQUE_JOURS = 60

/**
 * Rappels liés à l'heure : rappel de la séance la veille (élève et professionnel), puis demande de
 * confirmation à l'élève une fois la séance passée. Une marque par réservation empêche le doublon.
 */
export async function envoyerRappels(
  options?: Pick<OptionsParcours, 'maintenant'>,
): Promise<ResultatParcours<{ rappels: number; confirmations: number }>> {
  const maintenant = horloge(options)
  const payload = await obtenirPayload()
  try {
    const { delaiValidationAutoHeures } = await lireReglages()
    const marquer = async (cle: string): Promise<boolean> => {
      if (await payload.kv.has(cle)) return false
      await payload.kv.set(cle, { le: maintenant.toISOString() })
      return true
    }

    // Séances qui commencent dans 12 à 36 heures : avec un passage par jour, chacune est vue une fois.
    const { docs: aVenir } = await payload.find({
      collection: 'reservations',
      where: {
        and: [
          { statut: { equals: 'confirmee' } },
          { debut: { greater_than: new Date(maintenant.getTime() + 12 * HEURE).toISOString() } },
          { debut: { less_than_equal: new Date(maintenant.getTime() + 36 * HEURE).toISOString() } },
        ],
      },
      limit: LOT,
      depth: 0,
    })
    let rappels = 0
    for (const reservation of aVenir) {
      if (!(await marquer(`${PREFIXE_MARQUE}rappel:${reservation.id}`))) continue
      rappels += 1
      await notifierSeance(payload, reservation, async ({ eleve, pro, seance, lienEleve, lienPro }) => {
        await envoyerNotification('rappel_seance', { destinataire: eleve, role: 'eleve', seance, lien: lienEleve })
        if (pro) await envoyerNotification('rappel_seance', { destinataire: pro, role: 'pro', seance, lien: lienPro })
      })
    }

    // Séances passées, pas encore validées, dans le délai de validation automatique.
    const { docs: passees } = await payload.find({
      collection: 'reservations',
      where: {
        and: [
          { statut: { equals: 'confirmee' } },
          { fin: { less_than_equal: maintenant.toISOString() } },
          { fin: { greater_than: new Date(maintenant.getTime() - delaiValidationAutoHeures * HEURE).toISOString() } },
        ],
      },
      limit: LOT,
      depth: 0,
    })
    let confirmations = 0
    for (const reservation of passees) {
      if (!(await marquer(`${PREFIXE_MARQUE}a_confirmer:${reservation.id}`))) continue
      confirmations += 1
      await notifierSeance(payload, reservation, ({ eleve, seance, lienEleve }) =>
        envoyerNotification('seance_a_confirmer', {
          destinataire: eleve,
          seance: { ...seance, adresse: null },
          delaiHeures: delaiValidationAutoHeures,
          lien: lienEleve,
        }),
      )
    }
    return { ok: true, rappels, confirmations }
  } catch (erreur) {
    payload.logger.error(`Rappels : envoi impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Purge des données qui n'ont plus à être gardées : empreintes d'adresse IP de la liste d'attente
 * (`purgerEmpreintesIp`) et marques de rappel de plus de 60 jours.
 */
export async function purgerDonnees(
  options?: Pick<OptionsParcours, 'maintenant'>,
): Promise<ResultatParcours<{ empreintesIp: number; marques: number }>> {
  const maintenant = horloge(options)
  const payload = await obtenirPayload()
  try {
    const empreintesIp = await purgerEmpreintesIp(maintenant)
    let marques = 0
    const limite = maintenant.getTime() - DUREE_MARQUE_JOURS * JOUR
    for (const cle of await payload.kv.keys()) {
      if (!cle.startsWith(PREFIXE_MARQUE)) continue
      const valeur = await payload.kv.get<{ le?: unknown }>(cle)
      const le = typeof valeur?.le === 'string' ? new Date(valeur.le).getTime() : Number.NaN
      if (Number.isNaN(le) || le < limite) {
        await payload.kv.delete(cle)
        marques += 1
      }
    }
    return { ok: true, empreintesIp, marques }
  } catch (erreur) {
    payload.logger.error(`Purge : impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

// ---------------------------------------------------------------------------------------------
// Points d'entrée HTTP
// ---------------------------------------------------------------------------------------------

export type GroupeDeTaches = 'quotidien' | 'frequent'

type Environnement = Record<string, string | undefined>

/**
 * `non_configure` : `CRON_SECRET` absent, les tâches ne tournent pas.
 * `refuse` : l'en-tête `Authorization` n'est pas `Bearer <CRON_SECRET>`.
 */
export function accesTache(
  autorisation: string | null,
  env: Environnement = process.env,
): 'ok' | 'non_configure' | 'refuse' {
  const secret = (env.CRON_SECRET ?? '').trim()
  if (secret === '') return 'non_configure'
  const attendu = Buffer.from(`Bearer ${secret}`, 'utf8')
  const recu = Buffer.from(autorisation ?? '', 'utf8')
  return attendu.length === recu.length && timingSafeEqual(attendu, recu) ? 'ok' : 'refuse'
}

type BilanTache = Record<string, number> | { erreur: string }

/** Résumé d'une tâche pour la réponse HTTP : des compteurs, jamais de donnée personnelle. */
function resume(resultat: ResultatParcours<object>): BilanTache {
  if (!resultat.ok) return { erreur: resultat.code ?? 'echec' }
  const compteurs: Record<string, number> = {}
  for (const [nom, valeur] of Object.entries(resultat)) {
    if (typeof valeur === 'number') compteurs[nom] = valeur
  }
  return compteurs
}

/**
 * Lance un groupe de tâches. `frequent` : expiration des réservations impayées, validation automatique,
 * reprise des versements et des remboursements. `quotidien` : les mêmes, plus les rappels et la purge
 * (un hébergement limité à une tâche par jour reste donc complet avec `quotidien` seul).
 */
export async function lancerTaches(
  groupe: GroupeDeTaches,
  options?: OptionsParcours,
): Promise<{ ok: boolean; taches: Record<string, BilanTache> }> {
  const taches: Record<string, BilanTache> = {}
  const executer = async (nom: string, tache: () => Promise<ResultatParcours<object>>) => {
    try {
      taches[nom] = resume(await tache())
    } catch {
      taches[nom] = { erreur: 'exception' }
    }
  }
  await executer('expirerNonPayees', () => expirerNonPayees(options))
  await executer('validerSeancesPassees', () => validerSeancesPassees(options))
  await executer('rejouerVersementsEnAttente', () => rejouerVersementsEnAttente(options))
  await executer('rejouerRemboursementsEnAttente', () => rejouerRemboursementsEnAttente(options))
  if (groupe === 'quotidien') {
    await executer('envoyerRappels', () => envoyerRappels(options))
    await executer('purgerDonnees', () => purgerDonnees(options))
  }
  return { ok: Object.values(taches).every((tache) => !('erreur' in tache)), taches }
}

/**
 * Réponse d'une route de tâches. Sans `CRON_SECRET` : 503, rien n'est fait. Mauvais en-tête : 401.
 * Sinon les tâches tournent : 200, ou 500 si l'une d'elles a échoué (visible dans les journaux de l'hébergeur).
 */
export async function repondreTaches(request: Request, groupe: GroupeDeTaches): Promise<Response> {
  const acces = accesTache(request.headers.get('authorization'))
  if (acces === 'non_configure') {
    return Response.json(
      { ok: false, erreur: 'CRON_SECRET absent : les tâches planifiées sont désactivées.' },
      { status: 503 },
    )
  }
  if (acces === 'refuse') return Response.json({ ok: false, erreur: 'Accès refusé.' }, { status: 401 })
  const bilan = await lancerTaches(groupe)
  return Response.json(bilan, { status: bilan.ok ? 200 : 500, headers: { 'Cache-Control': 'no-store' } })
}

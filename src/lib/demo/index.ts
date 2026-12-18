/**
 * Données de démonstration : une douzaine de professionnels FICTIFS, vérifiés, répartis sur Paris et la
 * petite couronne, pour essayer la recherche et la réservation en local.
 *
 * Lancement : `pnpm seed:demo`. Idempotent. REFUSE de tourner en production, et sur toute base qui
 * n'est pas locale. N'écrit aucun avis, aucune note, aucune photo.
 */
import { trouverCommune } from '@/lib/communes'
import { urlBaseDeDonnees } from '@/lib/env'
import { obtenirPayload } from '@/lib/payload'
import { lignes, sql } from '@/lib/reservations/sql'
import { initialiserSports } from '@/lib/sports'

import { PROFESSIONNELS_DEMO, type ProfessionnelDemo } from './donnees'

export { PROFESSIONNELS_DEMO, type ProfessionnelDemo } from './donnees'

type Environnement = Record<string, string | undefined>

const HOTES_LOCAUX = ['127.0.0.1', 'localhost']

/** Pourquoi les données de démonstration sont refusées dans cet environnement, ou `null` si elles sont permises. */
export function refusDonneesDemo(env: Environnement = process.env): string | null {
  if (env.NODE_ENV === 'production') {
    return 'Les données de démonstration ne se chargent jamais en production.'
  }
  // Sans `DATABASE_URL`, hors production, c'est la base Docker locale (voir `urlBaseDeDonnees`).
  const url = env === process.env ? urlBaseDeDonnees() : (env.DATABASE_URL ?? '')
  let hote: string
  try {
    hote = new URL(url).hostname
  } catch {
    return "Les données de démonstration sont refusées : l'adresse de la base de données est illisible."
  }
  if (!HOTES_LOCAUX.includes(hote)) {
    return `Les données de démonstration sont refusées sur « ${hote} » : elles ne se chargent que sur une base locale (127.0.0.1 ou localhost).`
  }
  return null
}

export type BilanDemo = { sportsCrees: number; professionnelsCrees: number; professionnelsDejaPresents: number }

const identifiantDe = (pro: ProfessionnelDemo): string => pro.identifiant ?? `demo|pro-${pro.cle}`
const emailDe = (pro: ProfessionnelDemo): string => pro.email ?? `pro-${pro.cle}@demo.traintime.test`

/**
 * Charge les données de démonstration. Lève une erreur si l'environnement n'est pas une base locale.
 * Un professionnel déjà présent (repéré par son identifiant de connexion) n'est ni recréé ni modifié.
 */
export async function chargerDonneesDemo(options?: { env?: Environnement }): Promise<BilanDemo> {
  const refus = refusDonneesDemo(options?.env ?? process.env)
  if (refus) throw new Error(refus)

  const payload = await obtenirPayload()
  const { crees: sportsCrees } = await initialiserSports()

  const slugs = [...new Set(PROFESSIONNELS_DEMO.flatMap((pro) => pro.sports))]
  const { docs: sports } = await payload.find({
    collection: 'sports',
    where: { slug: { in: slugs } },
    pagination: false,
    depth: 0,
    select: { slug: true },
  })
  const idSport = new Map(sports.map((sport) => [sport.slug, sport.id]))

  const bilan: BilanDemo = { sportsCrees, professionnelsCrees: 0, professionnelsDejaPresents: 0 }
  for (const pro of PROFESSIONNELS_DEMO) {
    const commune = trouverCommune(pro.codeCommune)
    if (!commune) throw new Error(`Commune inconnue dans les données de démonstration : ${pro.codeCommune}.`)

    const { docs: comptes } = await payload.find({
      collection: 'utilisateurs',
      where: { auth0Id: { equals: identifiantDe(pro) } },
      limit: 1,
      depth: 0,
    })
    let compte = comptes[0]
    if (!compte) {
      compte = await payload.create({
        collection: 'utilisateurs',
        data: {
          auth0Id: identifiantDe(pro),
          email: emailDe(pro),
          prenom: pro.prenom,
          nom: pro.nom,
          roles: ['eleve', 'coach'],
        },
        depth: 0,
      })
    } else if (!compte.roles.includes('coach')) {
      compte = await payload.update({
        collection: 'utilisateurs',
        id: compte.id,
        data: { roles: [...compte.roles, 'coach'] },
        depth: 0,
      })
    }

    const { totalDocs: dejaLa } = await payload.count({
      collection: 'coachs',
      where: { utilisateur: { equals: compte.id } },
    })
    if (dejaLa > 0) {
      bilan.professionnelsDejaPresents += 1
      continue
    }

    const coach = await payload.create({
      collection: 'coachs',
      data: {
        utilisateur: compte.id,
        slug: '',
        statut: 'brouillon',
        metier: pro.metier,
        numeroRpps: pro.numeroRpps ?? null,
        nomAffiche: pro.nomAffiche,
        accroche: pro.accroche,
        presentation: pro.presentation,
        sports: pro.sports.flatMap((slug) => idSport.get(slug) ?? []),
        publics: pro.publics,
        langues: pro.langues,
        tarifSeance: pro.tarifSeance,
        dureeSeance: pro.dureeSeance,
        lieux: pro.lieux,
        rayonKm: pro.rayonKm ?? null,
        precisionsSalle: pro.precisionsSalle ?? null,
        adresseCabinet: pro.adresseCabinet ?? null,
        ville: commune.nom,
        codePostal: commune.cp,
        codeCommune: commune.code,
        latitude: commune.lat,
        longitude: commune.lng,
        disponibilites: pro.disponibilites,
        politiqueAnnulation: pro.politiqueAnnulation,
      },
      depth: 0,
    })

    // Le code applicatif ne peut créer qu'un brouillon : seul un administrateur vérifie un coach, après
    // contrôle des justificatifs. Les fiches de démonstration n'ont pas de justificatifs : leur statut et
    // leurs badges sont écrits directement en base, ce qui n'est possible que sur une base locale.
    await lignes(
      payload,
      sql`
        update coachs
        set statut = 'verifie'::enum_coachs_statut,
            verifie_le = now() - make_interval(days => ${pro.verifieDepuisJours}),
            coach_fondateur = ${pro.coachFondateur === true},
            assurance_controlee = ${pro.assuranceControlee === true}
        where id = ${coach.id}::uuid
      `,
    )
    bilan.professionnelsCrees += 1
  }
  return bilan
}

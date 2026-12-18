import { LIEUX_COACH } from '@/collections/Coachs'
import { badgesDuCoach, type BadgeCoach } from '@/lib/coachs/badges'
import { METIERS_COACH, type MetierCoach } from '@/lib/coachs/regles'
import { trouverCommune } from '@/lib/communes'
import { obtenirPayload } from '@/lib/payload'
import type { Coach, Media, Sport } from '@/payload-types'

import { lignes, sql } from '../reservations/sql'

/**
 * Recherche des professionnels (coachs sportifs et spécialistes) et lecture d'une fiche publique.
 *
 * Seuls les professionnels `verifie` sortent d'ici, et seulement avec des champs publics : jamais le
 * compte, le compte Stripe, le motif de refus, le numéro RPPS, l'adresse du cabinet ni les salles déclarées.
 *
 * La distance est calculée en SQL avec la formule de haversine (ARCHITECTURE.md, section 7), entre la
 * commune de l'élève et celle du professionnel. Accès à drizzle : `payload.db.drizzle`
 * (https://payloadcms.com/docs/database/postgres). Les tables sont celles que Payload crée :
 * `coachs`, `coachs_lieux` (liste des lieux), `coachs_rels` (relation vers `sports`).
 */

/**
 * Rayon de recherche quand le lieu ne dépend pas du rayon de déplacement du professionnel, en kilomètres.
 * Il n'existe pas de réglage pour cette valeur : c'est le paramètre `rayonMaxKm` de `rechercherCoachs`,
 * et ceci est sa valeur par défaut.
 */
export const RAYON_RECHERCHE_KM_DEFAUT = 30
export const RESULTATS_PAR_PAGE_DEFAUT = 12
export const RESULTATS_PAR_PAGE_MAX = 48
/** Nombre d'avis renvoyés avec une fiche, du plus récent au plus ancien. */
export const AVIS_PAR_FICHE_MAX = 50

export type LieuCoach = (typeof LIEUX_COACH)[number]

export type CriteresRecherche = {
  /** Adresse (slug) d'un sport du catalogue. Facultatif. */
  sport?: string | null
  /**
   * Un métier ou plusieurs. Sans valeur : tous les métiers. La page des coachs passe `coach_sportif`,
   * celle des spécialistes les trois autres.
   */
  metier?: string | string[] | null
  /** Code INSEE de la commune de l'élève (`src/lib/communes.ts`). */
  codeCommune?: string | null
  lieu?: LieuCoach | null
  page?: number
  parPage?: number
  /** Rayon de recherche en kilomètres. Par défaut : `RAYON_RECHERCHE_KM_DEFAUT`. */
  rayonMaxKm?: number
}

/** Ce que tout le monde peut voir d'un professionnel vérifié. */
export type CoachPublic = {
  id: string
  slug: string
  nomAffiche: string
  metier: MetierCoach
  /** Toujours `verifie` : un professionnel non vérifié ne sort jamais d'ici. */
  statut: 'verifie'
  verifieLe: string | null
  coachFondateur: boolean
  assuranceControlee: boolean
  /** Calculés par `badgesDuCoach` (`@/lib/coachs/badges`). */
  badges: BadgeCoach[]
  accroche: string | null
  presentation: string | null
  photo: { url: string; alt: string; vignette: string | null } | null
  sports: { id: string; nom: string; slug: string }[]
  publics: NonNullable<Coach['publics']>
  langues: NonNullable<Coach['langues']>
  /** En centimes. */
  tarifSeance: number | null
  /** En minutes. */
  dureeSeance: number | null
  lieux: LieuCoach[]
  rayonKm: number | null
  ville: string | null
  codePostal: string | null
  politiqueAnnulation: NonNullable<Coach['politiqueAnnulation']>
  /** Le professionnel peut recevoir un paiement en ligne. */
  paiementsActifs: boolean
  /** Vide tant qu'il n'y a pas d'avis publié : jamais de note par défaut. */
  noteMoyenne: number | null
  nombreAvis: number
}

export type CoachTrouve = CoachPublic & {
  /** Distance entre la commune de l'élève et celle du professionnel, arrondie à 0,1 km. `null` sans commune. */
  distanceKm: number | null
}

export type ResultatRecherche = {
  coachs: CoachTrouve[]
  total: number
  page: number
  parPage: number
  pages: number
  /** La commune utilisée pour la distance, ou `null` si aucune n'a été donnée. */
  commune: { code: string; nom: string } | null
  /** Un code de commune a été donné mais n'existe pas dans le référentiel : aucun résultat. */
  communeInconnue: boolean
}

export type AvisPublic = {
  id: string
  note: number
  commentaire: string | null
  /** Date de l'avis (texte ISO). */
  publieLe: string
  /** Date de la séance (texte ISO). */
  dateSeance: string
  /** Prénom de l'élève, s'il l'a renseigné. Jamais son nom. */
  prenom: string | null
  reponseCoach: string | null
  reponduLe: string | null
}

export type FicheCoach = CoachPublic & {
  /** Avis publiés, du plus récent au plus ancien (tri par date : `AVIS_PAR_FICHE_MAX` au plus). */
  avis: AvisPublic[]
}

const texte = (valeur: string | null | undefined): string | null => valeur?.trim() || null
const objet = <T extends { id: string }>(valeur: string | T | null | undefined): T | null =>
  valeur && typeof valeur === 'object' ? valeur : null

/** Ne recopie que les champs publics, un par un : un champ ajouté à la collection ne fuit pas par oubli. */
function versCoachPublic(coach: Coach, maintenant: Date): CoachPublic {
  const photo = objet<Media>(coach.photo)
  const badges = badgesDuCoach(
    {
      statut: coach.statut,
      metier: coach.metier,
      assuranceControlee: coach.assuranceControlee,
      coachFondateur: coach.coachFondateur,
      verifieLe: coach.verifieLe,
    },
    maintenant,
  )
  return {
    id: coach.id,
    slug: coach.slug,
    nomAffiche: coach.nomAffiche,
    metier: coach.metier,
    statut: 'verifie',
    verifieLe: coach.verifieLe ?? null,
    coachFondateur: coach.coachFondateur === true,
    assuranceControlee: coach.assuranceControlee === true,
    badges,
    accroche: texte(coach.accroche),
    presentation: texte(coach.presentation),
    photo: photo?.url ? { url: photo.url, alt: photo.alt, vignette: photo.sizes?.vignette?.url ?? null } : null,
    sports: (coach.sports ?? [])
      .map((sport) => objet<Sport>(sport))
      .filter((sport): sport is Sport => sport !== null && sport.actif !== false)
      .map((sport) => ({ id: sport.id, nom: sport.nom, slug: sport.slug })),
    publics: coach.publics ?? [],
    langues: coach.langues ?? [],
    tarifSeance: coach.tarifSeance ?? null,
    dureeSeance: coach.dureeSeance ?? null,
    lieux: coach.lieux ?? [],
    rayonKm: coach.rayonKm ?? null,
    ville: texte(coach.ville),
    codePostal: texte(coach.codePostal),
    politiqueAnnulation: coach.politiqueAnnulation ?? 'moderee',
    paiementsActifs: coach.paiementsActifs === true,
    noteMoyenne: typeof coach.noteMoyenne === 'number' ? coach.noteMoyenne : null,
    nombreAvis: coach.nombreAvis ?? 0,
  }
}

function metiersDemandes(metier: CriteresRecherche['metier']): MetierCoach[] | null {
  if (metier === undefined || metier === null || metier === '') return null
  const demandes = (Array.isArray(metier) ? metier : [metier]).filter(Boolean)
  if (demandes.length === 0) return null
  return METIERS_COACH.filter((connu) => demandes.includes(connu))
}

const entier = (valeur: unknown, defaut: number, max: number): number =>
  typeof valeur === 'number' && Number.isFinite(valeur) ? Math.min(max, Math.max(1, Math.floor(valeur))) : defaut

/**
 * Cherche des professionnels vérifiés.
 *
 * Avec une commune, chaque résultat porte sa distance et la liste est triée par distance :
 * - `lieu = visio` : la distance ne filtre pas ;
 * - `lieu = domicile` : la commune de l'élève doit être dans le rayon de déplacement du professionnel ;
 * - `lieu = exterieur`, `salle_client` ou `cabinet` : le professionnel est à `rayonMaxKm` au plus ;
 * - sans lieu : il propose la visio, ou il est à `rayonMaxKm` au plus.
 * Sans commune, aucune distance : la liste est triée par note, puis par nom.
 */
export async function rechercherCoachs(criteres: CriteresRecherche = {}): Promise<ResultatRecherche> {
  const parPage = entier(criteres.parPage, RESULTATS_PAR_PAGE_DEFAUT, RESULTATS_PAR_PAGE_MAX)
  const page = entier(criteres.page, 1, 10_000)
  const rayonMax =
    typeof criteres.rayonMaxKm === 'number' && criteres.rayonMaxKm > 0 ? criteres.rayonMaxKm : RAYON_RECHERCHE_KM_DEFAUT

  const codeCommune = texte(criteres.codeCommune)
  const commune = codeCommune ? trouverCommune(codeCommune) : null
  const vide = (inconnue: boolean): ResultatRecherche => ({
    coachs: [],
    total: 0,
    page,
    parPage,
    pages: 0,
    commune: commune ? { code: commune.code, nom: commune.nom } : null,
    communeInconnue: inconnue,
  })
  if (codeCommune && !commune) return vide(true)

  const lieu = criteres.lieu || null
  if (lieu && !LIEUX_COACH.includes(lieu)) return vide(false)
  const metiers = metiersDemandes(criteres.metier)
  if (metiers && metiers.length === 0) return vide(false)
  const sport = texte(criteres.sport)

  const filtres = [sql`c.statut = 'verifie'`]
  if (metiers) {
    filtres.push(sql`c.metier::text in (${sql.join(metiers.map((metier) => sql`${metier}`), sql`, `)})`)
  }
  if (sport) {
    filtres.push(sql`exists (
      select 1 from coachs_rels r
      inner join sports s on s.id = r.sports_id
      where r.parent_id = c.id and r.path = 'sports' and s.slug = ${sport} and s.actif is not false
    )`)
  }
  if (lieu) {
    filtres.push(sql`exists (select 1 from coachs_lieux l where l.parent_id = c.id and l.value::text = ${lieu})`)
  }

  // Formule de haversine, rayon moyen de la Terre : 6 371 km. `least(1, ...)` protège `asin` des arrondis.
  const distance = commune
    ? sql`(2 * 6371 * asin(least(1, sqrt(
        power(sin(radians(c.latitude::float8 - ${commune.lat}::float8) / 2), 2)
        + cos(radians(${commune.lat}::float8)) * cos(radians(c.latitude::float8))
          * power(sin(radians(c.longitude::float8 - ${commune.lng}::float8) / 2), 2)
      ))))`
    : sql`null::float8`

  let regleDistance = sql`true`
  if (commune) {
    if (lieu === 'domicile') regleDistance = sql`t.distance_km <= t.rayon_km::float8`
    else if (lieu === 'visio') regleDistance = sql`true`
    else if (lieu) regleDistance = sql`t.distance_km <= ${rayonMax}::float8`
    else regleDistance = sql`(t.visio or t.distance_km <= ${rayonMax}::float8)`
  }

  const payload = await obtenirPayload()
  const trouves = await lignes<{ id: string; distance_km: number | string | null; total: number | string }>(
    payload,
    sql`
      select t.id, t.distance_km, count(*) over () as total
      from (
        select
          c.id,
          c.nom_affiche,
          c.note_moyenne,
          c.rayon_km,
          ${distance} as distance_km,
          exists (select 1 from coachs_lieux v where v.parent_id = c.id and v.value::text = 'visio') as visio
        from coachs c
        where ${sql.join(filtres, sql` and `)}
      ) t
      where ${regleDistance}
      order by t.distance_km asc nulls last, t.note_moyenne desc nulls last, t.nom_affiche asc, t.id asc
      limit ${parPage} offset ${(page - 1) * parPage}
    `,
  )
  if (trouves.length === 0) {
    // Page au-delà de la dernière, ou aucun résultat : le total vient d'un comptage à part.
    if (page === 1) return vide(false)
    const premiere = await rechercherCoachs({ ...criteres, page: 1, parPage: 1 })
    return { ...vide(false), total: premiere.total, pages: Math.ceil(premiere.total / parPage) }
  }

  const ids = trouves.map((ligne) => ligne.id)
  const { docs } = await payload.find({
    collection: 'coachs',
    // La condition sur le statut est répétée ici : même si la requête SQL changeait, rien de non vérifié ne sortirait.
    where: { and: [{ id: { in: ids } }, { statut: { equals: 'verifie' } }] },
    pagination: false,
    depth: 1,
  })
  const parId = new Map(docs.map((coach) => [coach.id, coach]))
  const maintenant = new Date()
  const total = Number(trouves[0]?.total ?? 0)

  const coachs: CoachTrouve[] = []
  for (const ligne of trouves) {
    const coach = parId.get(ligne.id)
    if (!coach) continue
    const distanceKm = ligne.distance_km === null ? null : Math.round(Number(ligne.distance_km) * 10) / 10
    coachs.push({ ...versCoachPublic(coach, maintenant), distanceKm })
  }

  return {
    coachs,
    total,
    page,
    parPage,
    pages: Math.ceil(total / parPage),
    commune: commune ? { code: commune.code, nom: commune.nom } : null,
    communeInconnue: false,
  }
}

/**
 * La fiche publique d'un professionnel vérifié, avec ses sports et ses avis publiés, ou `null`
 * (adresse inconnue, professionnel non vérifié, suspendu ou refusé).
 */
export async function lireCoachPublic(slug: string): Promise<FicheCoach | null> {
  if (typeof slug !== 'string' || !slug.trim()) return null
  const payload = await obtenirPayload()
  const { docs } = await payload.find({
    collection: 'coachs',
    where: { and: [{ slug: { equals: slug.trim() } }, { statut: { equals: 'verifie' } }] },
    limit: 1,
    depth: 1,
  })
  const coach = docs[0]
  if (!coach) return null

  const { docs: avis } = await payload.find({
    collection: 'avis',
    where: { and: [{ coach: { equals: coach.id } }, { statut: { equals: 'publie' } }] },
    sort: '-createdAt',
    limit: AVIS_PAR_FICHE_MAX,
    depth: 0,
  })
  const idsEleves = [...new Set(avis.map((un) => (typeof un.eleve === 'string' ? un.eleve : un.eleve.id)))]
  const prenoms = new Map<string, string | null>()
  if (idsEleves.length > 0) {
    const { docs: eleves } = await payload.find({
      collection: 'utilisateurs',
      where: { id: { in: idsEleves } },
      pagination: false,
      depth: 0,
      select: { prenom: true },
    })
    for (const eleve of eleves) prenoms.set(eleve.id, texte(eleve.prenom))
  }

  return {
    ...versCoachPublic(coach, new Date()),
    avis: avis.map((un) => ({
      id: un.id,
      note: un.note,
      commentaire: texte(un.commentaire),
      publieLe: un.createdAt,
      dateSeance: un.dateSeance,
      prenom: prenoms.get(typeof un.eleve === 'string' ? un.eleve : un.eleve.id) ?? null,
      reponseCoach: texte(un.reponseCoach),
      reponduLe: un.reponduLe ?? null,
    })),
  }
}

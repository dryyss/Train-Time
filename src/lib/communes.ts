import donnees from '@/data/communes-idf.json'

import { normaliser } from './texte'

/** Commune ou arrondissement d'Île-de-France (source : geo.api.gouv.fr, Licence Ouverte). */
export type Commune = {
  /** Code INSEE. */
  code: string
  nom: string
  /** Code postal principal. */
  cp: string
  /** Département. */
  dep: string
  lat: number
  lng: number
  pop: number
}

// Le fichier est trié par population décroissante : les résultats gardent cet ordre.
const COMMUNES: readonly Commune[] = donnees
const INDEX: readonly { commune: Commune; nom: string }[] = COMMUNES.map((commune) => ({
  commune,
  nom: normaliser(commune.nom),
}))
const PAR_CODE = new Map(COMMUNES.map((commune) => [commune.code, commune]))

export function trouverCommune(code: string | null | undefined): Commune | null {
  return (code && PAR_CODE.get(code.trim())) || null
}

/**
 * Cherche une commune par son nom (sans tenir compte des accents ni de la casse) ou par son code postal.
 * Les noms qui commencent par la recherche passent avant ceux qui la contiennent, puis par population.
 */
export function rechercherCommunes(recherche: string, limite = 8): Commune[] {
  const texte = normaliser(recherche)
  if (!texte) return []

  if (/^\d+$/.test(texte)) {
    return COMMUNES.filter((commune) => commune.cp.startsWith(texte) || commune.code === texte).slice(0, limite)
  }

  const commencent = INDEX.filter(({ nom }) => nom.startsWith(texte))
  const contiennent = INDEX.filter(({ nom }) => !nom.startsWith(texte) && nom.includes(texte))
  return [...commencent, ...contiennent].slice(0, limite).map(({ commune }) => commune)
}

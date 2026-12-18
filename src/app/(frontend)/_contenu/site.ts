import type { Metadata } from 'next'

import { urlDuSite } from '@/lib/env'

/**
 * Réglages du site public lus par les métadonnées, le plan du site, robots.txt,
 * les données structurées et llms.txt (docs/seo/reglages-techniques.md).
 */

export const NOM_DU_SITE = 'Train Time'

export const TITRE_PAR_DEFAUT = 'Train Time : trouve un coach sportif vérifié en Île-de-France'

export const DESCRIPTION_PAR_DEFAUT =
  "Train Time met en relation élèves et coachs sportifs vérifiés, dans tous les sports. Ouverture en Île-de-France en septembre 2027. Rejoins la liste d'attente."

/** Date de dernière mise à jour des faits affichés (questions fréquentes, llms.txt). */
export const FAITS_A_JOUR_AU = '18 décembre 2026'

/**
 * Décision P08 : tant que SITE_INDEXABLE ne vaut pas `true`, tout le site est en `noindex`
 * et robots.txt ferme l'exploration. Seul le propriétaire passe cette variable à `true`.
 */
export function siteIndexable(): boolean {
  return process.env.SITE_INDEXABLE === 'true'
}

/** Adresse absolue d'un chemin du site (`/questions-frequentes`). */
export function adresseAbsolue(chemin: string): string {
  return `${urlDuSite()}${chemin.startsWith('/') ? chemin : `/${chemin}`}`
}

type OptionsPage = {
  titre: string
  description: string
  /** Chemin de la page, qui sert de canonique : `/questions-frequentes`. */
  chemin: string
  /** Titre complet, sans le suffixe « | Train Time » (accueil). */
  titreAbsolu?: boolean
  /** Page jamais indexée, même quand le site l'est (brouillons juridiques, décision P09). */
  jamaisIndexee?: boolean
}

/** Métadonnées d'une page : titre, description, canonique et consigne d'indexation. */
export function metadonneesPage({ titre, description, chemin, titreAbsolu, jamaisIndexee }: OptionsPage): Metadata {
  const indexable = siteIndexable() && !jamaisIndexee
  return {
    title: titreAbsolu ? { absolute: titre } : titre,
    description,
    alternates: { canonical: chemin },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  }
}

import { rechercherCommunes, trouverCommune, type Commune } from '@/lib/communes'

import { METIERS_SPECIALISTES, type Lieu } from './libelles'

export type Mode = 'coachs' | 'specialistes'

export type ParametresAdresse = Record<string, string | string[] | undefined>

/** Lieux proposés dans le filtre de chaque page, dans l'ordre d'affichage. */
export const LIEUX_PAR_MODE: Record<Mode, ReadonlyArray<{ valeur: Lieu; libelle: string }>> = {
  coachs: [
    { valeur: 'domicile', libelle: 'À domicile' },
    { valeur: 'exterieur', libelle: 'En extérieur' },
    { valeur: 'salle_client', libelle: 'Dans une salle' },
    { valeur: 'visio', libelle: 'En visio' },
  ],
  specialistes: [
    { valeur: 'cabinet', libelle: 'Au cabinet' },
    { valeur: 'visio', libelle: 'En visio' },
    { valeur: 'domicile', libelle: 'À domicile' },
  ],
}

export const CHEMIN_PAR_MODE: Record<Mode, string> = { coachs: '/coachs', specialistes: '/specialistes' }

export type CriteresLus = {
  sport: string
  metier: string
  /** Texte saisi dans le champ « Ville ». */
  ville: string
  commune: Commune | null
  /** Un texte a été saisi mais aucune commune d'Île-de-France ne correspond. */
  villeInconnue: boolean
  lieu: Lieu | ''
  page: number
  /** Au moins un filtre ou une page : la page de résultats n'est pas indexée. */
  filtree: boolean
}

const premier = (valeur: string | string[] | undefined): string =>
  ((Array.isArray(valeur) ? valeur[0] : valeur) ?? '').trim().slice(0, 100)

/** Lit et nettoie les paramètres de l'adresse. Rien de ce qui est lu ici n'est enregistré sur un compte. */
export function lireCriteres(mode: Mode, parametres: ParametresAdresse): CriteresLus {
  const sport = mode === 'coachs' ? premier(parametres.sport) : ''
  const metierDemande = mode === 'specialistes' ? premier(parametres.metier) : ''
  const metier = (METIERS_SPECIALISTES as readonly string[]).includes(metierDemande) ? metierDemande : ''

  const lieuDemande = premier(parametres.lieu)
  const lieu = LIEUX_PAR_MODE[mode].find((propose) => propose.valeur === lieuDemande)?.valeur ?? ''

  const ville = premier(parametres.ville)
  let commune = trouverCommune(premier(parametres.commune))
  if (!commune && ville) {
    // Sans JavaScript, seul le texte arrive : « Montreuil », « 93100 » ou « Montreuil (93100) ».
    commune = rechercherCommunes(ville.replace(/\s*\(\d{5}\)\s*$/, ''), 1)[0] ?? null
  }

  const pageDemandee = Number.parseInt(premier(parametres.page), 10)
  const page = Number.isFinite(pageDemandee) && pageDemandee > 1 ? Math.min(pageDemandee, 10_000) : 1

  return {
    sport,
    metier,
    ville,
    commune,
    villeInconnue: ville !== '' && !commune,
    lieu,
    page,
    filtree: Boolean(sport || metier || lieu || ville || commune || page > 1),
  }
}

/** Adresse d'une page de résultats, avec les filtres en cours. `sans` retire un filtre (pour élargir). */
export function adresseRecherche(
  mode: Mode,
  criteres: CriteresLus,
  options: { page?: number; sans?: ReadonlyArray<'sport' | 'metier' | 'ville' | 'lieu'> } = {},
): string {
  const sans = options.sans ?? []
  const parametres = new URLSearchParams()
  if (criteres.sport && !sans.includes('sport')) parametres.set('sport', criteres.sport)
  if (criteres.metier && !sans.includes('metier')) parametres.set('metier', criteres.metier)
  if (criteres.commune && !sans.includes('ville')) {
    parametres.set('ville', `${criteres.commune.nom} (${criteres.commune.cp})`)
    parametres.set('commune', criteres.commune.code)
  }
  if (criteres.lieu && !sans.includes('lieu')) parametres.set('lieu', criteres.lieu)
  if (options.page && options.page > 1) parametres.set('page', String(options.page))
  const requete = parametres.toString()
  return requete ? `${CHEMIN_PAR_MODE[mode]}?${requete}` : CHEMIN_PAR_MODE[mode]
}

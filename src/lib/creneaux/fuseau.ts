/**
 * Heure de Paris, sans dépendance : tout passe par `Intl`, qui connaît les changements d'heure.
 * Les dates sont stockées en UTC et affichées dans le fuseau `Europe/Paris` (voir ARCHITECTURE.md).
 */
export const FUSEAU = 'Europe/Paris'

export type DateLocale = {
  annee: number
  /** 1 à 12. */
  mois: number
  jour: number
  heure: number
  minute: number
}

const lecteur = new Intl.DateTimeFormat('en-GB', {
  timeZone: FUSEAU,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

function lire(date: Date): DateLocale & { seconde: number } {
  const valeurs: Record<string, number> = {}
  for (const partie of lecteur.formatToParts(date)) {
    if (partie.type !== 'literal') valeurs[partie.type] = Number(partie.value)
  }
  return {
    annee: valeurs.year ?? 0,
    mois: valeurs.month ?? 0,
    jour: valeurs.day ?? 0,
    heure: valeurs.hour ?? 0,
    minute: valeurs.minute ?? 0,
    seconde: valeurs.second ?? 0,
  }
}

/** Date et heure de Paris d'un instant. */
export function enHeureDeParis(date: Date): DateLocale {
  const { annee, mois, jour, heure, minute } = lire(date)
  return { annee, mois, jour, heure, minute }
}

/** Décalage de Paris par rapport à UTC à cet instant, en millisecondes (1 h en hiver, 2 h en été). */
function decalage(instant: number): number {
  const l = lire(new Date(instant))
  const commeUtc = Date.UTC(l.annee, l.mois - 1, l.jour, l.heure, l.minute, l.seconde)
  return commeUtc - Math.floor(instant / 1000) * 1000
}

/**
 * Instant UTC d'une date et d'une heure de Paris.
 * Le jour, l'heure et la minute peuvent déborder (jour 32, heure 24) : ils sont normalisés.
 *
 * Deux cas particuliers, les nuits de changement d'heure :
 * - l'heure n'existe pas (dernier dimanche de mars, entre 2 h et 3 h) : on avance d'une heure (2 h 30 devient 3 h 30) ;
 * - l'heure existe deux fois (dernier dimanche d'octobre, entre 2 h et 3 h) : on prend la seconde, en heure d'hiver.
 */
export function instantDeParis(
  annee: number,
  mois: number,
  jour: number,
  heure: number = 0,
  minute: number = 0,
): Date {
  const voulu = Date.UTC(annee, mois - 1, jour, heure, minute)
  const premier = voulu - decalage(voulu)
  const second = voulu - decalage(premier)
  if (second === premier) return new Date(premier)
  const estVoulu = (instant: number) => instant + decalage(instant) === voulu
  if (estVoulu(second) && !estVoulu(premier)) return new Date(second)
  if (estVoulu(premier) && !estVoulu(second)) return new Date(premier)
  return new Date(Math.max(premier, second))
}

/** Jour de la semaine d'une date de calendrier : 1 = lundi, 7 = dimanche. */
export function jourDeSemaine(annee: number, mois: number, jour: number): number {
  const js = new Date(Date.UTC(annee, mois - 1, jour)).getUTCDay()
  return js === 0 ? 7 : js
}

/** Clé du jour à Paris, `AAAA-MM-JJ` : utile pour regrouper des créneaux par jour. */
export function cleJourParis(date: Date): string {
  const { annee, mois, jour } = enHeureDeParis(date)
  return `${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}`
}

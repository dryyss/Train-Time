import { FUSEAU } from './fuseau'

type DateOuTexte = Date | string

const jourEtHeure = new Intl.DateTimeFormat('fr-FR', {
  timeZone: FUSEAU,
  hourCycle: 'h23',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

function parties(date: DateOuTexte): Record<string, string> {
  const valeurs: Record<string, string> = {}
  for (const partie of jourEtHeure.formatToParts(new Date(date))) {
    if (partie.type !== 'literal') valeurs[partie.type] = partie.value
  }
  return valeurs
}

/** « lundi 29 mars 2027 », en heure de Paris. */
export function formaterJour(date: DateOuTexte): string {
  const p = parties(date)
  const jour = p.day === '1' ? '1er' : p.day
  return `${p.weekday} ${jour} ${p.month} ${p.year}`
}

/** « 09:30 », en heure de Paris. */
export function formaterHeure(date: DateOuTexte): string {
  const p = parties(date)
  return `${p.hour}:${p.minute}`
}

/** « lundi 29 mars 2027 à 09:30 », en heure de Paris. */
export function formaterCreneau(date: DateOuTexte): string {
  return `${formaterJour(date)} à ${formaterHeure(date)}`
}

/** « lundi 29 mars 2027, de 09:30 à 10:30 », en heure de Paris. */
export function formaterPlage(debut: DateOuTexte, fin: DateOuTexte): string {
  return `${formaterJour(debut)}, de ${formaterHeure(debut)} à ${formaterHeure(fin)}`
}

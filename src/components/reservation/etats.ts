/**
 * État d'une réservation, dit à l'élève, et actions possibles. Fichier pur.
 * Les mêmes règles sont revérifiées côté serveur par `@/lib/reservations` : ici, on décide seulement quoi afficher.
 */
type ReservationPourEtat = {
  statut: 'en_attente_paiement' | 'confirmee' | 'terminee' | 'expiree' | 'annulee_eleve' | 'annulee_coach' | 'litige'
  debut: string
  fin: string
  expireLe: string | null
  termineeLe: string | null
  avis: { id: string; note: number } | null
}

export type CleEtat = 'a_payer' | 'expiree' | 'confirmee' | 'a_confirmer' | 'terminee' | 'annulee' | 'litige'

export type EtatLisible = {
  cle: CleEtat
  libelle: string
  /** Une phrase qui dit où en est la séance et quoi faire. */
  resume: string
  /** La séance est encore devant : elle va dans « À venir ». */
  aVenir: boolean
}

export function etatDeReservation(reservation: ReservationPourEtat, professionnel: string, maintenant: Date = new Date()): EtatLisible {
  const instant = maintenant.getTime()
  const commencee = new Date(reservation.debut).getTime() <= instant

  switch (reservation.statut) {
    case 'en_attente_paiement': {
      const gardee = reservation.expireLe !== null && new Date(reservation.expireLe).getTime() > instant
      return gardee
        ? {
            cle: 'a_payer',
            libelle: 'En attente de paiement',
            resume: 'Ton créneau est gardé le temps de payer. Sans paiement, il est libéré.',
            aVenir: true,
          }
        : {
            cle: 'expiree',
            libelle: 'Non payée',
            resume: "Le délai pour payer est dépassé : le créneau a été libéré. Rien n'a été débité.",
            aVenir: false,
          }
    }
    case 'expiree':
      return {
        cle: 'expiree',
        libelle: 'Non payée',
        resume: "Cette réservation n'a pas été payée : le créneau a été libéré. Rien n'a été débité.",
        aVenir: false,
      }
    case 'confirmee':
      return commencee
        ? {
            cle: 'a_confirmer',
            libelle: 'Confirmée',
            resume: `La séance est passée. Confirme qu'elle a eu lieu, ou signale un problème.`,
            aVenir: false,
          }
        : { cle: 'confirmee', libelle: 'Confirmée', resume: `La séance est payée. ${professionnel} t'attend.`, aVenir: true }
    case 'terminee':
      return {
        cle: 'terminee',
        libelle: 'Terminée',
        resume: reservation.avis ? 'La séance est validée. Merci pour ton avis.' : 'La séance est validée. Tu peux laisser un avis.',
        aVenir: false,
      }
    case 'annulee_eleve':
      return { cle: 'annulee', libelle: 'Annulée', resume: 'Tu as annulé cette séance.', aVenir: false }
    case 'annulee_coach':
      return {
        cle: 'annulee',
        libelle: 'Annulée',
        resume: `${professionnel} a annulé cette séance. Tu es remboursé en totalité.`,
        aVenir: false,
      }
    case 'litige':
      return {
        cle: 'litige',
        libelle: 'En litige',
        resume: "Un problème a été signalé. L'équipe de Train Time regarde le dossier et te répond.",
        aVenir: false,
      }
  }
}

/** Contrôles communs à tous les prestataires : une demande incohérente ne part jamais. */
import { ErreurPaiement, type CreerPaiement, type LibererVersement, type Rembourser } from './types'

function exigerTexte(valeur: string, nom: string): void {
  if (typeof valeur !== 'string' || valeur.trim() === '') {
    throw new ErreurPaiement('demande_invalide', `${nom} est obligatoire.`)
  }
}

function exigerMontantPositif(valeur: number, nom: string): void {
  if (!Number.isSafeInteger(valeur) || valeur <= 0) {
    throw new ErreurPaiement(
      'demande_invalide',
      `${nom} doit être un nombre entier de centimes, strictement positif (reçu : ${valeur}).`,
    )
  }
}

export function verifierDemandePaiement(demande: CreerPaiement): void {
  exigerTexte(demande.reservationId, 'La réservation')
  exigerTexte(demande.compteCoachId, 'Le compte de paiement du coach')
  exigerTexte(demande.libelle, 'Le libellé')
  exigerTexte(demande.emailEleve, "L'e-mail de l'élève")
  exigerTexte(demande.urlSucces, "L'adresse de retour après paiement")
  exigerTexte(demande.urlAnnulation, "L'adresse de retour après abandon")
  exigerMontantPositif(demande.montant, 'Le montant')
  if (!Number.isSafeInteger(demande.commission) || demande.commission < 0 || demande.commission > demande.montant) {
    throw new ErreurPaiement(
      'demande_invalide',
      `La commission doit être un nombre entier de centimes compris entre 0 et le montant (reçu : ${demande.commission}).`,
    )
  }
}

export function verifierDemandeVersement(demande: LibererVersement): void {
  exigerTexte(demande.reservationId, 'La réservation')
  exigerTexte(demande.compteCoachId, 'Le compte de paiement du coach')
  exigerTexte(demande.referencePaiement, 'La référence du paiement')
  exigerMontantPositif(demande.montant, 'Le montant du versement')
}

export function verifierDemandeRemboursement(demande: Rembourser): void {
  exigerTexte(demande.reservationId, 'La réservation')
  exigerTexte(demande.referencePaiement, 'La référence du paiement')
  exigerMontantPositif(demande.montant, 'Le montant du remboursement')
}

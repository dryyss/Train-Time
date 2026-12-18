/**
 * Parcours complet d'une réservation : paiement, annulation, validation, versement, litige, reçu,
 * compte de paiement et revenus du professionnel. Côté serveur uniquement.
 *
 * Toutes les fonctions qui agissent pour quelqu'un prennent l'utilisateur connecté, vérifient que la
 * réservation ou la fiche lui appartient, et renvoient `{ ok: true, ... }` ou `{ ok: false, message }`.
 * Chaque mouvement d'argent est écrit dans le journal `paiements` ; le prestataire n'est jamais
 * rappelé pour une opération déjà journalisée comme réussie.
 */
export { CHEMINS_PARCOURS } from './chemins'
export { etatComptePaiement, ouvrirComptePaiement, type EtatComptePaiement } from './compte'
export { codeInvitation, origineDepuisCode } from './invitation'
export {
  COMMENTAIRE_DECISION_MAX,
  DECISIONS_LITIGE,
  appliquerDecisionLitige,
  litigeDeReservation,
  type DecisionAppliquee,
  type DecisionLitige,
  type DemandeDecisionLitige,
  type LitigeVu,
} from './litiges'
export {
  demarrerPaiement,
  refuserPaiementSimule,
  traiterEvenementPaiement,
  validerPaiementSimule,
  type ActionEvenement,
  type ResultatEvenement,
} from './paiement'
export { MENTION_RECU, numeroDeRecu, recuDeReservation, type Recu } from './recu'
export { revenusDuCoach, type EtatRevenu, type MouvementRevenu, type TotauxRevenus } from './revenus'
export { annulerEtRembourser, confirmerSeanceEtLibererVersement, ouvrirLitigeEtNotifier } from './seance'
export {
  accesTache,
  envoyerRappels,
  expirerNonPayees,
  lancerTaches,
  purgerDonnees,
  rejouerRemboursementsEnAttente,
  rejouerVersementsEnAttente,
  repondreTaches,
  validerSeancesPassees,
  type GroupeDeTaches,
} from './taches'
export type {
  EchecParcours,
  EtatRemboursement,
  EtatVersement,
  OptionsParcours,
  ResultatParcours,
} from './types'

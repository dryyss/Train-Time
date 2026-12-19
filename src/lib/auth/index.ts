/**
 * Authentification des élèves et des coachs, derrière une interface :
 * Auth0 quand les clés sont là, connexion de démonstration sinon (hors production seulement).
 * Côté serveur uniquement. Les administrateurs, eux, se connectent sur /admin avec Payload.
 */
export { CHEMINS_AUTH, EN_TETE_CHEMIN, cheminRetourSur, lienConnexion } from './chemins'
export { IDENTITES_DEMO, type IdentiteDemo } from './demo'
export { fournisseurAuth, type FournisseurAuth } from './fournisseur'
export {
  fermerSessionDemo,
  infosConnexion,
  lireSession,
  ouvrirSessionDemo,
  type InfosConnexion,
  type ResultatSessionDemo,
} from './session'
export type { SessionTrainTime } from './types'
export { exigerCoach, exigerUtilisateur, profilPourSession, utilisateurCourant } from './utilisateur'

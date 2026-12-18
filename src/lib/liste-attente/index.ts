/**
 * Liste d'attente : contrat entre le formulaire (interface) et l'enregistrement (base).
 * Le texte d'accord et sa version viennent de docs/juridique/texte-consentement-liste-attente.md.
 *
 * Ce fichier tire Payload : il s'importe côté serveur (action serveur, route).
 * Un composant client importe le texte et les types depuis `@/lib/liste-attente/consentement`.
 */

export {
  TEXTE_CONSENTEMENT,
  VERSION_CONSENTEMENT,
  type ChampInscription,
  type ContexteInscription,
  type ResultatInscription,
  type RoleListeAttente,
} from './consentement'
export { inscrireSurListeAttente, purgerEmpreintesIp } from './inscrire'

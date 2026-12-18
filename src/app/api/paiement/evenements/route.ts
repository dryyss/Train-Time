import { ErreurPaiement, prestatairePaiement, type EvenementPaiement, type PrestatairePaiement } from '@/lib/paiement'
import { traiterEvenementPaiement } from '@/lib/parcours/paiement'

/**
 * Point d'entrée des événements du prestataire de paiement (webhook Stripe, ou événements signés de
 * la simulation). Le corps est lu BRUT : c'est lui qui est signé.
 *
 * Réponses : 400 si la signature est absente ou invalide ; 503 si aucun prestataire n'est configuré ;
 * 500 si une panne passagère empêche de traiter l'événement (le prestataire le renverra) ; 200 sinon,
 * y compris pour un événement déjà traité ou sans effet.
 *
 * Cette route statique passe devant la route attrape-tout de Payload (`(payload)/api/[...slug]`) :
 * Next.js sert un segment fixe avant un segment dynamique, comme pour `(payload)/api/graphql`.
 */
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const reponse = (corps: Record<string, unknown>, status: number): Response =>
  Response.json(corps, { status, headers: { 'Cache-Control': 'no-store' } })

export async function POST(request: Request): Promise<Response> {
  let prestataire: PrestatairePaiement
  try {
    prestataire = prestatairePaiement()
  } catch {
    return reponse({ recu: false, erreur: 'prestataire_non_configure' }, 503)
  }

  const corps = await request.text()
  let evenement: EvenementPaiement
  try {
    evenement = await prestataire.lireEvenement({ corps, signature: request.headers.get(prestataire.enteteSignature) })
  } catch (erreur) {
    if (erreur instanceof ErreurPaiement && erreur.code === 'signature_invalide') {
      return reponse({ recu: false, erreur: 'signature_invalide' }, 400)
    }
    return reponse({ recu: false, erreur: 'evenement_illisible' }, 500)
  }

  const resultat = await traiterEvenementPaiement(evenement)
  if (!resultat.ok && resultat.aRejouer) return reponse({ recu: false, erreur: 'a_rejouer' }, 500)
  return reponse({ recu: true }, 200)
}

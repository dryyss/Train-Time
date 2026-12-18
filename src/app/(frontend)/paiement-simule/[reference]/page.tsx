import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { formaterPrix, LIBELLES_LIEU } from '@/components/recherche/libelles'
import { BoutonEnvoi } from '@/components/reservation/BoutonEnvoi'
import { Carte, Conteneur, TitreSection } from '@/components/ui'
import { exigerCompteConfirme } from '@/lib/comptes'
import { formaterHeure, formaterJour } from '@/lib/creneaux'
import { nomPrestataire } from '@/lib/paiement'
import { lireReservation } from '@/lib/reservations'

import { payerEnSimulation, refuserEnSimulation } from '../actions'

export const metadata: Metadata = {
  title: 'Paiement simulé',
  robots: { index: false, follow: false },
}

type Props = { params: Promise<{ reference: string }> }

const PREFIXE = 'sim_paiement_'

function simulationActive(): boolean {
  try {
    return nomPrestataire() === 'simulation'
  } catch {
    return false
  }
}

/**
 * Fausse page de paiement, pour le développement : elle n'existe que si le prestataire actif est la simulation.
 * Les paramètres `succes` et `annulation` de l'adresse sont ignorés : le retour se fait toujours sur la
 * page de la réservation.
 */
export default async function PagePaiementSimule({ params }: Props) {
  if (!simulationActive()) notFound()

  const { reference: brute } = await params
  let reference = ''
  try {
    reference = decodeURIComponent(brute)
  } catch {
    reference = ''
  }
  if (!reference.startsWith(PREFIXE)) notFound()
  const reservationId = reference.slice(PREFIXE.length)

  const utilisateur = await exigerCompteConfirme(`/paiement-simule/${encodeURIComponent(reference)}`)
  const lue = await lireReservation(utilisateur, reservationId)
  if (!lue.ok || lue.role !== 'eleve') notFound()
  const { reservation } = lue

  // Déjà payée, annulée ou expirée : il n'y a plus rien à payer ici.
  if (reservation.statut !== 'en_attente_paiement') redirect(`/espace/reservations/${reservation.id}`)

  return (
    <Conteneur className="max-w-3xl py-8 sm:py-12">
      <p role="note" className="rounded-carte border-2 border-dashed border-encre bg-blanc p-5 text-lg font-semibold">
        Paiement simulé : aucun argent n&apos;est débité. Cet écran n&apos;existe qu&apos;en développement.
      </p>

      <TitreSection niveau="h1" titre="Payer la séance" className="mt-8" />

      <Carte className="mt-8">
        <h2 className="text-lg font-bold">Récapitulatif</h2>
        <dl className="mt-4 space-y-3">
          {reservation.coach ? (
            <div>
              <dt className="text-sm font-semibold text-gris">Avec</dt>
              <dd>{reservation.coach.nomAffiche}</dd>
            </div>
          ) : null}
          {reservation.sport ? (
            <div>
              <dt className="text-sm font-semibold text-gris">Sport</dt>
              <dd>{reservation.sport.nom}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-sm font-semibold text-gris">Date</dt>
            <dd className="chiffres first-letter:uppercase">
              {formaterJour(reservation.debut)}, de {formaterHeure(reservation.debut)} à {formaterHeure(reservation.fin)}{' '}
              (heure de Paris)
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gris">Lieu</dt>
            <dd>{LIBELLES_LIEU[reservation.lieu]}</dd>
          </div>
          <div className="border-t border-trait pt-3">
            <dt className="text-sm font-semibold text-gris">Prix</dt>
            <dd className="titre chiffres text-4xl">{formaterPrix(reservation.prix)}</dd>
          </div>
        </dl>
        <p className="mt-2 font-semibold">Tu paies le prix affiché, sans frais ajoutés.</p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <form action={payerEnSimulation}>
            <input type="hidden" name="reservationId" value={reservation.id} />
            <BoutonEnvoi libelleEnCours="Paiement en cours" pleineLargeur>
              Payer (simulation)
            </BoutonEnvoi>
          </form>
          <form action={refuserEnSimulation}>
            <input type="hidden" name="reservationId" value={reservation.id} />
            <BoutonEnvoi libelleEnCours="Refus en cours" variante="contour" pleineLargeur>
              Refuser le paiement
            </BoutonEnvoi>
          </form>
        </div>
      </Carte>
    </Conteneur>
  )
}

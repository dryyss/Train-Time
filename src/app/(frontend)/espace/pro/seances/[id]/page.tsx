import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ConfirmationAnnulation } from '@/components/pro/ConfirmationAnnulation'
import { LienTexte, Message, Montant } from '@/components/pro/Elements'
import { EnAttenteVerification } from '@/components/pro/EnAttenteVerification'
import {
  annulable,
  etatAffiche,
  formaterEuros,
  formaterTaux,
  libelleEtat,
  libelleLieu,
  phraseVersement,
  prenomClient,
} from '@/components/pro/format'
import { Bouton, Carte, Pastille, TitreSection } from '@/components/ui'
import { formaterHeure, formaterJour } from '@/lib/creneaux'
import { lireReservation } from '@/lib/reservations'

import { CHEMIN_DOSSIER, CHEMIN_PRO, exigerPro } from '../../_donnees/acces'
import { lireRevenus } from '../../_donnees/parcours'

export const metadata: Metadata = { title: 'Détail' }

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ annuler?: string | string[]; annulee?: string | string[] }>
}

const premier = (valeur: string | string[] | undefined) => (Array.isArray(valeur) ? valeur[0] : valeur)

export default async function PageSeance({ params, searchParams }: Props) {
  const { id } = await params
  const chemin = `${CHEMIN_PRO}/seances/${id}`
  const pro = await exigerPro(chemin)
  if (!pro.verifie) {
    return <EnAttenteVerification statut={pro.coach.statut} mots={pro.mots} cheminDossier={CHEMIN_DOSSIER} />
  }
  const { mots } = pro

  // Seulement ses propres séances, reçues en tant que professionnel. Tout le reste est introuvable.
  const lue = await lireReservation(pro.utilisateur, id)
  if (!lue.ok || lue.role !== 'coach') notFound()
  const reservation = lue.reservation

  const parametres = await searchParams
  const maintenant = new Date()
  const etat = etatAffiche(reservation, maintenant)
  const peutAnnuler = annulable(reservation, maintenant)
  const confirmation = peutAnnuler && premier(parametres.annuler) === '1'
  const annulee = premier(parametres.annulee)
  const vientDEtreAnnulee = (annulee === '1' || annulee === 'attente') && etat === 'annulee_pro'
  const payee = etat === 'a_venir' || etat === 'a_confirmer' || etat === 'terminee' || etat === 'litige'
  // État réel du versement, lu dans le journal des paiements par le backend.
  const revenus = reservation.payeeLe ? await lireRevenus(pro.utilisateur) : null
  const mouvement = revenus?.ok ? revenus.mouvements.find((ligne) => ligne.reservationId === reservation.id) : undefined
  const adresseChezLeClient = reservation.lieu === 'domicile' || reservation.lieu === 'exterieur' || reservation.lieu === 'salle_client'

  return (
    <div className="space-y-8">
      <LienTexte href={`${CHEMIN_PRO}/seances`}>Retour à mes {mots.seances}</LienTexte>

      <TitreSection
        niveau="h1"
        surtitre={formaterJour(reservation.debut)}
        titre={`${mots.Seance} avec ${prenomClient(reservation)}`}
      />

      {vientDEtreAnnulee ? (
        <Message type="succes">
          {!reservation.montantRembourse
            ? `La ${mots.seance} est annulée. Le client n'avait pas encore payé : rien ne lui a été prélevé.`
            : annulee === 'attente'
              ? `La ${mots.seance} est annulée. Le remboursement du client, soit ${formaterEuros(reservation.montantRembourse)}, part dès que le prestataire de paiement le permet. Tu n'as rien à faire.`
              : `La ${mots.seance} est annulée. Le client est remboursé en totalité, soit ${formaterEuros(reservation.montantRembourse)}.`}
        </Message>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-8">
        <Carte>
          <h2 className="sr-only">Rendez-vous</h2>
          <Pastille>{libelleEtat(etat)}</Pastille>
          <p className="titre chiffres mt-5 text-[clamp(3rem,17vw,5.5rem)] leading-none">
            <time dateTime={reservation.debut}>{formaterHeure(reservation.debut)}</time>
          </p>
          <p className="chiffres mt-2 text-gris">Jusqu&apos;à {formaterHeure(reservation.fin)}, heure de Paris</p>

          <dl className="mt-6 space-y-4 border-t border-trait pt-6">
            <div>
              <dt className="text-sm text-gris">Client</dt>
              <dd className="text-lg font-semibold wrap-anywhere">{prenomClient(reservation)}</dd>
            </div>
            {reservation.sport ? (
              <div>
                <dt className="text-sm text-gris">Sport</dt>
                <dd className="text-lg font-semibold">{reservation.sport.nom}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-sm text-gris">Lieu</dt>
              <dd className="text-lg font-semibold">{libelleLieu(reservation.lieu)}</dd>
            </div>
            {reservation.lieu !== 'visio' ? (
              <div>
                <dt className="text-sm text-gris">Adresse</dt>
                {reservation.adresse ? (
                  <dd className="text-lg font-semibold wrap-anywhere">{reservation.adresse}</dd>
                ) : (
                  <dd className="text-gris">
                    {adresseChezLeClient && !payee
                      ? "L'adresse donnée par le client s'affichera ici une fois la réservation payée."
                      : 'Aucune adresse renseignée.'}
                  </dd>
                )}
              </div>
            ) : null}
            <div>
              <dt className="text-sm text-gris">Message du client</dt>
              {reservation.message ? (
                <dd className="whitespace-pre-line wrap-anywhere">{reservation.message}</dd>
              ) : (
                <dd className="text-gris">
                  {payee ? "Le client n'a pas laissé de message." : "Le message du client s'affichera ici une fois la réservation payée."}
                </dd>
              )}
            </div>
          </dl>
        </Carte>

        <Carte>
          <h2 className="titre text-xl sm:text-2xl">Montant</h2>
          <dl className="mt-5 space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <dt>Prix payé par le client</dt>
              <dd className="font-semibold">
                <Montant centimes={reservation.prix} />
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 text-gris">
              <dt>
                Commission Train Time (<span className="chiffres">{formaterTaux(reservation.tauxCommission)}</span>)
              </dt>
              <dd>
                <Montant centimes={reservation.commission} />
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-trait pt-3">
              <dt className="font-semibold">Ta part</dt>
              <dd className="titre text-2xl">
                <Montant centimes={reservation.montantCoach} />
              </dd>
            </div>
          </dl>
          {reservation.origine === 'coach' ? (
            <p className="mt-4 text-sm text-gris">Ce client est venu par ton lien de réservation.</p>
          ) : null}

          <h3 className="mt-6 font-semibold">Versement</h3>
          <p className="mt-1 text-gris">{phraseVersement(reservation, maintenant, mots)}</p>
          {mouvement?.etat === 'verse' ? (
            <p className="mt-2 font-semibold">
              Versé{mouvement.verseLe ? ` le ${formaterJour(mouvement.verseLe)}` : ''} :{' '}
              <Montant centimes={mouvement.montantCoach} />
            </p>
          ) : null}
          {mouvement?.etat === 'en_attente_de_versement' ? (
            <p className="mt-2 font-semibold">
              En attente de versement : <Montant centimes={mouvement.montantCoach} />
            </p>
          ) : null}
          {payee ? (
            <LienTexte href={`${CHEMIN_PRO}/revenus`} className="mt-1">
              Voir mes revenus
            </LienTexte>
          ) : null}
        </Carte>
      </div>

      {confirmation ? (
        <ConfirmationAnnulation reservationId={reservation.id} mot={mots.seance} cheminRetour={chemin}>
          {etat === 'a_venir' ? (
            <p>
              Le client sera remboursé en totalité, soit <strong className="chiffres">{formaterEuros(reservation.prix)}</strong>.
              Tu ne touches rien pour cette {mots.seance}.
            </p>
          ) : (
            <p>Le client n&apos;a pas encore payé : rien ne lui sera prélevé et le créneau sera libéré.</p>
          )}
          <p>Cette annulation est définitive : tu ne pourras pas revenir en arrière.</p>
        </ConfirmationAnnulation>
      ) : null}

      {peutAnnuler && !confirmation ? (
        <section aria-labelledby="titre-annuler" className="border-t border-trait pt-6">
          <h2 id="titre-annuler" className="text-lg font-bold">
            Un empêchement ?
          </h2>
          <p className="mt-1 max-w-2xl text-gris">
            Tu peux annuler jusqu&apos;au début de la {mots.seance}. Si tu annules, le client est remboursé en totalité.
          </p>
          <Bouton href={`${chemin}?annuler=1#annulation`} variante="contour" className="mt-4">
            Annuler la {mots.seance}
          </Bouton>
        </section>
      ) : null}
    </div>
  )
}

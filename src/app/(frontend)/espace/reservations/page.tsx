import type { Metadata } from 'next'

import { estSpecialiste, formaterPrix, LIBELLES_LIEU } from '@/components/recherche/libelles'
import { PhotoCoach } from '@/components/recherche/PhotoCoach'
import { etatDeReservation, type EtatLisible } from '@/components/reservation/etats'
import { FormulaireAction } from '@/components/reservation/FormulaireAction'
import { Bouton, Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'
import { exigerCompteConfirme } from '@/lib/comptes'
import { formaterHeure, formaterJour } from '@/lib/creneaux'
import { mesReservations, type ReservationEleve } from '@/lib/reservations'

import { payerMaReservation } from './actions'

export const metadata: Metadata = { title: 'Mes réservations' }

type Ligne = { reservation: ReservationEleve; etat: EtatLisible }

function nomDuProfessionnel(reservation: ReservationEleve): string {
  return reservation.coach?.nomAffiche ?? 'Le professionnel'
}

function CarteSeance({ reservation, etat }: Ligne) {
  const nom = nomDuProfessionnel(reservation)
  return (
    <Carte balise="li" className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <PhotoCoach nom={nom} photo={reservation.coach?.photo ?? null} taille={56} />
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-bold wrap-anywhere">
            {reservation.sport ? `${reservation.sport.nom} avec ${nom}` : `Séance avec ${nom}`}
          </h3>
          <p className="chiffres mt-1 first-letter:uppercase">
            {formaterJour(reservation.debut)}, de {formaterHeure(reservation.debut)} à {formaterHeure(reservation.fin)}
          </p>
          <p className="text-sm text-gris">
            {LIBELLES_LIEU[reservation.lieu]} · <span className="chiffres">{formaterPrix(reservation.prix)}</span>
          </p>
        </div>
      </div>
      <div>
        <Pastille>{etat.libelle}</Pastille>
        <p className="mt-2 text-gris">{etat.resume}</p>
      </div>
      <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        {etat.cle === 'a_payer' ? (
          <FormulaireAction
            action={payerMaReservation}
            champs={{ reservationId: reservation.id }}
            libelle="Payer"
            libelleEnCours="Ouverture du paiement"
          />
        ) : null}
        <Bouton
          href={`/espace/reservations/${reservation.id}`}
          variante="contour"
          aria-label={`Voir la séance du ${formaterJour(reservation.debut)} avec ${nom}`}
        >
          Voir la séance
        </Bouton>
      </div>
    </Carte>
  )
}

/** Mes séances : à venir d'abord (la plus proche en premier), puis passées (la plus récente en premier). */
export default async function PageMesReservations() {
  const utilisateur = await exigerCompteConfirme('/espace/reservations')
  const resultat = await mesReservations(utilisateur)
  const maintenant = new Date()

  const lignes: Ligne[] = resultat.ok
    ? resultat.reservations.map((reservation) => ({
        reservation,
        etat: etatDeReservation(
          reservation,
          reservation.coach && estSpecialiste(reservation.coach.metier) ? 'Le professionnel' : 'Ton coach',
          maintenant,
        ),
      }))
    : []
  const aVenir = lignes.filter((ligne) => ligne.etat.aVenir).reverse()
  const passees = lignes.filter((ligne) => !ligne.etat.aVenir)

  return (
    <Conteneur className="py-10 sm:py-14">
      <TitreSection
        niveau="h1"
        surtitre="Ton espace"
        titre="Mes réservations"
        intro="Tes séances à venir, puis celles qui sont passées. Les heures sont celles de Paris."
      />

      {!resultat.ok ? (
        <div role="alert" className="mt-8 max-w-3xl rounded-carte border-2 border-erreur bg-blanc p-6">
          <h2 className="text-xl font-bold">Tes réservations ne s&apos;affichent pas pour le moment</h2>
          <p className="mt-2 text-gris">{resultat.message}</p>
        </div>
      ) : lignes.length === 0 ? (
        <div className="mt-8 max-w-3xl">
          <h2 className="titre text-xl sm:text-2xl">Aucune séance pour l&apos;instant</h2>
          <p className="mt-3 text-lg">
            Ta première séance apparaîtra ici dès que tu auras réservé. Tu y retrouveras l&apos;heure, le lieu et ton
            reçu.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Bouton href="/coachs">Chercher un coach</Bouton>
            <Bouton href="/specialistes" variante="contour">
              Chercher un spécialiste
            </Bouton>
          </div>
        </div>
      ) : (
        <>
          <section aria-labelledby="titre-a-venir" className="mt-10">
            <h2 id="titre-a-venir" className="titre text-xl sm:text-2xl">
              À venir
            </h2>
            {aVenir.length > 0 ? (
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {aVenir.map((ligne) => (
                  <CarteSeance key={ligne.reservation.id} {...ligne} />
                ))}
              </ul>
            ) : (
              <div className="mt-4 max-w-3xl">
                <p className="text-gris">Aucune séance à venir.</p>
                <Bouton href="/coachs" className="mt-4">
                  Réserver une séance
                </Bouton>
              </div>
            )}
          </section>

          {passees.length > 0 ? (
            <section aria-labelledby="titre-passees" className="mt-12">
              <h2 id="titre-passees" className="titre text-xl sm:text-2xl">
                Passées
              </h2>
              <ul className="mt-5 grid gap-5 md:grid-cols-2">
                {passees.map((ligne) => (
                  <CarteSeance key={ligne.reservation.id} {...ligne} />
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}
    </Conteneur>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { etatInitial } from '@/components/espace/etat'
import { estSpecialiste, formaterDuree, formaterPrix, LIBELLES_LIEU, LIBELLES_METIER_COURT, type Lieu } from '@/components/recherche/libelles'
import { expliquerAnnulation } from '@/components/reservation/annulation'
import { grouperParJour, type JourDeCreneaux } from '@/components/reservation/creneaux'
import { FormulaireReservation } from '@/components/reservation/FormulaireReservation'
import { Conteneur, TitreSection } from '@/components/ui'
import { exigerCompteConfirme } from '@/lib/comptes'
import { lireCoachPublic } from '@/lib/recherche'
import { lireReglages } from '@/lib/reglages'
import {
  ADRESSE_RESERVATION_MAX,
  AIDE_MESSAGE_RESERVATION,
  creneauxDisponibles,
  DUREE_BLOCAGE_MINUTES_DEFAUT,
  MESSAGE_RESERVATION_MAX,
} from '@/lib/reservations'

export const metadata: Metadata = {
  title: 'Réserver une séance',
  robots: { index: false, follow: false },
}

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const premier = (valeur: string | string[] | undefined): string => (Array.isArray(valeur) ? valeur[0] : valeur) ?? ''

const DESCRIPTIONS_LIEU: Record<Lieu, string> = {
  domicile: 'La séance a lieu chez toi.',
  exterieur: 'Dans un parc, un stade ou un autre lieu en plein air que tu indiques.',
  salle_client: 'Ce coach a déclaré avoir le droit d’exercer dans la salle de ses élèves.',
  cabinet: 'L’adresse du cabinet s’affiche une fois la séance payée.',
  visio: 'À distance, par vidéo.',
}

/** Réservation d'une séance : sport, créneau, lieu parmi ceux que le professionnel a déclarés, puis paiement. */
export default async function PageReserver({ params, searchParams }: Props) {
  const { slug } = await params
  const parametres = await searchParams
  const creneauDemande = premier(parametres.creneau)
  const codeBrut = premier(parametres.code)
  const code = /^[\w-]{1,64}$/.test(codeBrut) ? codeBrut : null

  // Après la connexion, retour sur cette même adresse, avec le créneau et le code du lien.
  const requete = new URLSearchParams()
  if (creneauDemande && !Number.isNaN(Date.parse(creneauDemande))) requete.set('creneau', creneauDemande)
  if (code) requete.set('code', code)
  const suite = requete.toString()
  await exigerCompteConfirme(`/reserver/${slug}${suite ? `?${suite}` : ''}`)

  const coach = await lireCoachPublic(slug)
  if (!coach) notFound()

  const sportif = coach.metier === 'coach_sportif'
  const specialiste = estSpecialiste(coach.metier)
  // Seuls les lieux déclarés par le professionnel. La salle de l'élève n'existe que pour un coach sportif qui l'a déclarée.
  const lieux = coach.lieux
    .filter((lieu) => sportif || lieu !== 'salle_client')
    .map((lieu) => ({ valeur: lieu, libelle: LIBELLES_LIEU[lieu], description: DESCRIPTIONS_LIEU[lieu] }))

  const [creneaux, reglages] = await Promise.all([creneauxDisponibles(coach.id), lireReglages()])
  const jours: JourDeCreneaux[] = creneaux.ok ? grouperParJour(creneaux.creneaux) : []
  const reservable = creneaux.ok && coach.tarifSeance !== null && coach.dureeSeance !== null && lieux.length > 0
  const creneauChoisi = jours.some((jour) => jour.creneaux.some((creneau) => creneau.debut === creneauDemande))
    ? creneauDemande
    : ''

  return (
    <Conteneur className="py-8 sm:py-12">
      <p>
        <Link
          href={`/coachs/${coach.slug}${code ? `?code=${code}` : ''}`}
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Revenir à la fiche de {coach.nomAffiche}
        </Link>
      </p>
      <TitreSection
        niveau="h1"
        surtitre={LIBELLES_METIER_COURT[coach.metier]}
        titre={`Réserver avec ${coach.nomAffiche}`}
        intro={
          sportif
            ? 'Choisis ton sport, ton créneau et le lieu de la séance. Tu paies à l’étape suivante.'
            : 'Choisis ton créneau et le lieu du rendez-vous. Tu paies à l’étape suivante.'
        }
        className="mt-2"
      />
      {specialiste ? (
        <p className="mt-6 max-w-3xl border-l-4 border-noir pl-4 font-semibold">
          Train Time ne remplace pas un avis médical. En cas d&apos;urgence, appelle le 15 ou le 112.
        </p>
      ) : null}
      {creneauDemande && !creneauChoisi && jours.length > 0 ? (
        <p role="status" className="mt-6 max-w-3xl rounded-xl border-2 border-encre bg-blanc px-4 py-3 font-semibold">
          Le créneau que tu avais choisi n&apos;est plus libre. Choisis-en un autre ci-dessous.
        </p>
      ) : null}

      <div className="mt-8">
        {reservable ? (
          <FormulaireReservation
            coach={{ slug: coach.slug, nomAffiche: coach.nomAffiche, sportif }}
            sports={coach.sports.map((sport) => ({ id: sport.id, nom: sport.nom }))}
            jours={jours}
            lieux={lieux}
            prix={formaterPrix(coach.tarifSeance ?? 0)}
            duree={formaterDuree(coach.dureeSeance ?? 0)}
            annulation={expliquerAnnulation(
              reglages.annulation[coach.politiqueAnnulation],
              specialiste ? 'le professionnel' : 'le coach',
            )}
            aideMessage={AIDE_MESSAGE_RESERVATION}
            longueurMessage={MESSAGE_RESERVATION_MAX}
            longueurAdresse={ADRESSE_RESERVATION_MAX}
            minutesDeGarde={DUREE_BLOCAGE_MINUTES_DEFAUT}
            code={code}
            initial={etatInitial(creneauChoisi ? { debut: [creneauChoisi] } : {})}
          />
        ) : (
          <div className="max-w-3xl rounded-carte border border-trait bg-blanc p-6">
            <h2 className="text-xl font-bold">La réservation n&apos;est pas ouverte pour le moment</h2>
            <p className="mt-2 text-gris">
              {coach.nomAffiche} ne peut pas être réservé en ligne pour l&apos;instant. Reviens un peu plus tard, ou
              regarde d&apos;autres fiches.
            </p>
            <Link
              href={sportif ? '/coachs' : '/specialistes'}
              className="mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Chercher un autre professionnel
            </Link>
          </div>
        )}
      </div>
    </Conteneur>
  )
}

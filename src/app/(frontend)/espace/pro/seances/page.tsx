import type { Metadata } from 'next'
import Link from 'next/link'

import { EtatVide, LigneSeance, Message } from '@/components/pro/Elements'
import { EnAttenteVerification } from '@/components/pro/EnAttenteVerification'
import { etatAffiche, grouperParJour, type EtatAffiche } from '@/components/pro/format'
import { TitreSection } from '@/components/ui'
import { cx } from '@/components/ui/cx'
import { formaterJour } from '@/lib/creneaux'
import { reservationsDuCoach, type ReservationCoach } from '@/lib/reservations'

import { CHEMIN_DOSSIER, CHEMIN_PRO, exigerPro } from '../_donnees/acces'

export const metadata: Metadata = { title: 'Agenda' }

const CHEMIN = `${CHEMIN_PRO}/seances`

type Filtre = 'toutes' | 'a-venir' | 'en-attente' | 'passees' | 'annulees'

const ETATS_DU_FILTRE: Record<Exclude<Filtre, 'toutes'>, readonly EtatAffiche[]> = {
  'a-venir': ['a_venir'],
  'en-attente': ['en_attente_paiement'],
  passees: ['a_confirmer', 'terminee', 'litige'],
  annulees: ['annulee_client', 'annulee_pro', 'non_payee'],
}

/** À venir : payée ou en attente de paiement, pas encore finie. Le reste est passé, annulé ou jamais payé. */
const ACTIVES: readonly EtatAffiche[] = ['a_venir', 'en_attente_paiement']

type Props = { searchParams: Promise<{ etat?: string | string[] }> }

function lireFiltre(valeur: string | string[] | undefined): Filtre {
  const texte = Array.isArray(valeur) ? valeur[0] : valeur
  return texte === 'a-venir' || texte === 'en-attente' || texte === 'passees' || texte === 'annulees' ? texte : 'toutes'
}

function ListeParJour({ reservations, maintenant }: { reservations: ReservationCoach[]; maintenant: Date }) {
  return (
    <div className="space-y-6">
      {grouperParJour(reservations).map((jour) => (
        <div key={jour.cle}>
          <h3 className="font-semibold first-letter:uppercase">{formaterJour(jour.premierDebut)}</h3>
          <ul className="mt-2 space-y-3">
            {jour.seances.map((reservation) => (
              <LigneSeance key={reservation.id} reservation={reservation} maintenant={maintenant} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default async function PageSeances({ searchParams }: Props) {
  const pro = await exigerPro(CHEMIN)
  if (!pro.verifie) {
    return <EnAttenteVerification statut={pro.coach.statut} mots={pro.mots} cheminDossier={CHEMIN_DOSSIER} />
  }
  const { mots } = pro
  const filtre = lireFiltre((await searchParams).etat)
  const lues = await reservationsDuCoach(pro.utilisateur)
  const maintenant = new Date()

  const toutes = lues.ok ? lues.reservations : []
  const retenues =
    filtre === 'toutes'
      ? toutes
      : toutes.filter((reservation) => ETATS_DU_FILTRE[filtre].includes(etatAffiche(reservation, maintenant)))

  // À venir : de la plus proche à la plus lointaine. Passées : de la plus récente à la plus ancienne.
  const aVenir = retenues
    .filter((reservation) => ACTIVES.includes(etatAffiche(reservation, maintenant)))
    .sort((a, b) => a.debut.localeCompare(b.debut))
  const passees = retenues
    .filter((reservation) => !ACTIVES.includes(etatAffiche(reservation, maintenant)))
    .sort((a, b) => b.debut.localeCompare(a.debut))

  const filtres: Array<{ cle: Filtre; libelle: string }> = [
    { cle: 'toutes', libelle: 'Toutes' },
    { cle: 'a-venir', libelle: 'Payées, à venir' },
    { cle: 'en-attente', libelle: 'En attente de paiement' },
    { cle: 'passees', libelle: 'Passées' },
    { cle: 'annulees', libelle: 'Annulées ou jamais payées' },
  ]

  return (
    <div className="space-y-8 sm:space-y-10">
      <TitreSection
        niveau="h1"
        surtitre="Agenda"
        titre={`Mes ${mots.seances}`}
        intro={`Toutes tes ${mots.seances}, jour par jour, en heure de Paris. Ouvre une ligne pour voir le détail.`}
      />

      <nav aria-label={`Filtrer les ${mots.seances} par état`}>
        <ul className="flex flex-wrap gap-2">
          {filtres.map(({ cle, libelle }) => {
            const actif = cle === filtre
            return (
              <li key={cle}>
                <Link
                  href={cle === 'toutes' ? CHEMIN : `${CHEMIN}?etat=${cle}`}
                  aria-current={actif ? 'true' : undefined}
                  className={cx(
                    'flex min-h-11 items-center rounded-full border-2 px-4 text-sm font-semibold transition-colors',
                    actif ? 'border-noir bg-noir text-blanc' : 'border-trait bg-blanc text-encre hover:border-encre',
                  )}
                >
                  {libelle}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {!lues.ok ? <Message type="erreur">{lues.message}</Message> : null}

      {lues.ok && toutes.length === 0 ? (
        <EtatVide
          titre={`Pas encore de ${mots.seance}`}
          action={{ href: `${CHEMIN_PRO}/lien`, libelle: 'Voir mon lien de réservation' }}
        >
          <p>
            Dès qu&apos;un client réserve un créneau, sa {mots.seance} apparaît ici. Pour en recevoir, envoie ton lien
            de réservation à tes clients.
          </p>
        </EtatVide>
      ) : null}

      {lues.ok && toutes.length > 0 && retenues.length === 0 ? (
        <EtatVide titre={`Aucune ${mots.seance} dans cet état`} action={{ href: CHEMIN, libelle: `Voir toutes mes ${mots.seances}` }}>
          <p>Choisis un autre état dans la liste, ou reviens à la liste complète.</p>
        </EtatVide>
      ) : null}

      {aVenir.length > 0 ? (
        <section aria-labelledby="titre-a-venir">
          <h2 id="titre-a-venir" className="titre text-xl sm:text-2xl">
            À venir
          </h2>
          <div className="mt-5">
            <ListeParJour reservations={aVenir} maintenant={maintenant} />
          </div>
        </section>
      ) : null}

      {passees.length > 0 ? (
        <section aria-labelledby="titre-passees">
          <h2 id="titre-passees" className="titre text-xl sm:text-2xl">
            {filtre === 'annulees' ? 'Annulées ou jamais payées' : filtre === 'passees' ? 'Passées' : 'Passées et annulées'}
          </h2>
          <div className="mt-5">
            <ListeParJour reservations={passees} maintenant={maintenant} />
          </div>
        </section>
      ) : null}
    </div>
  )
}

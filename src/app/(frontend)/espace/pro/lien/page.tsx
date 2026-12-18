import type { Metadata } from 'next'

import { CopierLien } from '@/components/pro/CopierLien'
import { Message } from '@/components/pro/Elements'
import { EnAttenteVerification } from '@/components/pro/EnAttenteVerification'
import { Carte, TitreSection } from '@/components/ui'

import { CHEMIN_DOSSIER, CHEMIN_PRO, exigerPro } from '../_donnees/acces'
import { lienPersonnel } from '../_donnees/parcours'

export const metadata: Metadata = { title: 'Mon lien' }

export default async function PageLien() {
  const pro = await exigerPro(`${CHEMIN_PRO}/lien`)
  if (!pro.verifie) {
    return <EnAttenteVerification statut={pro.coach.statut} mots={pro.mots} cheminDossier={CHEMIN_DOSSIER} />
  }
  const { mots } = pro
  const lien = lienPersonnel(pro.coach)
  // La commission réduite ne concerne que les coachs sportifs : celle des spécialistes est un réglage à part.
  const commissionReduite = lien !== null && mots.coachSportif

  return (
    <div className="space-y-8">
      <TitreSection
        niveau="h1"
        surtitre="Mon lien"
        titre="Mon lien de réservation"
        intro={`Un lien à toi, à envoyer à tes clients : ils choisissent un créneau et paient leur ${mots.seance} dans l'application.`}
      />

      {lien ? (
        <Carte className="max-w-3xl">
          <CopierLien lien={lien} />
        </Carte>
      ) : (
        <Message type="erreur">
          Ton lien n&apos;a pas pu être préparé pour le moment. Recharge la page dans quelques minutes.
        </Message>
      )}

      <section aria-labelledby="titre-fonctionnement" className="max-w-3xl">
        <h2 id="titre-fonctionnement" className="titre text-xl sm:text-2xl">
          Comment ça marche
        </h2>
        <ol className="mt-5 space-y-4">
          <li className="flex gap-4">
            <span aria-hidden="true" className="titre chiffres text-2xl">
              1
            </span>
            <p>
              <span className="font-semibold">Tu envoies ton lien.</span>{' '}
              <span className="text-gris">Par message, par e-mail ou sur tes réseaux : à toi de choisir.</span>
            </p>
          </li>
          <li className="flex gap-4">
            <span aria-hidden="true" className="titre chiffres text-2xl">
              2
            </span>
            <p>
              <span className="font-semibold">Ton client réserve.</span>{' '}
              <span className="text-gris">
                Il arrive sur ta fiche, choisit un créneau parmi tes disponibilités et paie en ligne.
              </span>
            </p>
          </li>
          <li className="flex gap-4">
            <span aria-hidden="true" className="titre chiffres text-2xl">
              3
            </span>
            <p>
              <span className="font-semibold">Tu es payé après la {mots.seance}.</span>{' '}
              <span className="text-gris">
                La {mots.seance} s&apos;ajoute à ton agenda, et ta part est versée une fois qu&apos;elle est confirmée.
              </span>
            </p>
          </li>
        </ol>
      </section>

      {commissionReduite ? (
        <section aria-labelledby="titre-commission" className="max-w-3xl border-l-4 border-noir pl-5">
          <h2 id="titre-commission" className="text-lg font-bold">
            Une commission réduite pour les clients que tu amènes
          </h2>
          <p className="mt-2 text-gris">
            Les clients qui réservent par ce lien sont comptés comme des clients que tu as amenés toi-même : ils
            paient dans l&apos;application, avec une commission réduite. Le taux sera annoncé avant l&apos;ouverture.
          </p>
        </section>
      ) : null}
    </div>
  )
}

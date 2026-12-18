import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { formaterDate, formaterPrix, LIBELLES_LIEU } from '@/components/recherche/libelles'
import { BoutonImprimer } from '@/components/reservation/BoutonImprimer'
import { Bouton, Conteneur } from '@/components/ui'
import { exigerCompteConfirme } from '@/lib/comptes'
import { formaterHeure, formaterJour } from '@/lib/creneaux'
import { recuDeReservation } from '@/lib/parcours'

export const metadata: Metadata = { title: 'Reçu de paiement' }

type Props = { params: Promise<{ id: string }> }

/** Reçu de paiement d'une séance, imprimable. Ce n'est pas une facture (décision P06). */
export default async function PageRecu({ params }: Props) {
  const { id } = await params
  const adresse = `/espace/reservations/${id}`
  const utilisateur = await exigerCompteConfirme(`${adresse}/recu`)

  const resultat = await recuDeReservation(utilisateur, id)
  if (!resultat.ok) {
    if (resultat.code === 'introuvable') notFound()
    return (
      <Conteneur className="max-w-3xl py-10 sm:py-14">
        <h1 className="titre text-[clamp(1.5rem,6vw,3rem)]">Reçu de paiement</h1>
        <p role="alert" className="mt-6 rounded-xl border-2 border-erreur bg-blanc px-4 py-3 font-semibold">
          {resultat.message}
        </p>
        <Bouton href={adresse} variante="contour" className="mt-6">
          Revenir à ma séance
        </Bouton>
      </Conteneur>
    )
  }
  const { recu } = resultat
  const eleve = [recu.eleve.prenom, recu.eleve.nom].filter(Boolean).join(' ')
  const reste = recu.montantPaye - (recu.montantRembourse ?? 0)

  return (
    <Conteneur className="max-w-3xl py-8 sm:py-12">
      {/* À l'impression : seulement le reçu, sans l'en-tête, la navigation ni le pied de page du site. */}
      <style>{`@media print { header, footer, nav, .hors-impression { display: none !important; } body { background: #fff !important; } }`}</style>

      <p className="hors-impression">
        <Link href={adresse} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          Revenir à ma séance
        </Link>
      </p>

      <article className="mt-2 rounded-carte border border-trait bg-blanc p-6 sm:p-10">
        <h1 className="titre text-[clamp(1.5rem,6vw,2.75rem)]">Reçu de paiement</h1>
        <span aria-hidden="true" className="fond-degrade mt-4 block h-1.5 w-20 rounded-full" />
        <p className="mt-4 text-sm text-gris">{recu.mention}.</p>

        <dl className="mt-8 grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold text-gris">Numéro du reçu</dt>
            <dd className="chiffres font-semibold">{recu.numero}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gris">Date du paiement</dt>
            <dd className="chiffres">{formaterDate(recu.date)}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gris">Payé par</dt>
            <dd className="wrap-anywhere">{eleve || utilisateur.email}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gris">Professionnel</dt>
            <dd className="wrap-anywhere">
              {recu.professionnel.nom}
              <span className="block text-sm text-gris">{recu.professionnel.metier}</span>
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-sm font-semibold text-gris">Prestation</dt>
            <dd>
              {recu.prestation.libelle}
              <span className="chiffres block">
                {formaterJour(recu.prestation.debut)}, de {formaterHeure(recu.prestation.debut)} à{' '}
                {formaterHeure(recu.prestation.fin)} (heure de Paris)
              </span>
              <span className="block text-sm text-gris">{LIBELLES_LIEU[recu.prestation.lieu]}</span>
            </dd>
          </div>
        </dl>

        <dl className="mt-8 space-y-3 border-t border-trait pt-6">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-semibold">Montant payé</dt>
            <dd className="titre chiffres text-3xl">{formaterPrix(recu.montantPaye)}</dd>
          </div>
          {recu.montantRembourse !== null ? (
            <>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-semibold">Montant remboursé</dt>
                <dd className="chiffres text-xl font-semibold">{formaterPrix(recu.montantRembourse)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-trait pt-3">
                <dt className="font-semibold">Reste payé</dt>
                <dd className="chiffres text-xl font-semibold">{formaterPrix(reste)}</dd>
              </div>
            </>
          ) : null}
        </dl>

        <p className="mt-8 text-sm text-gris">
          Paiement effectué en ligne sur Train Time, pour une séance assurée par {recu.professionnel.nom}.
        </p>
      </article>

      <div className="hors-impression mt-6 flex flex-col gap-3 sm:flex-row">
        <BoutonImprimer />
        <Bouton href={adresse} variante="contour">
          Revenir à ma séance
        </Bouton>
      </div>
    </Conteneur>
  )
}

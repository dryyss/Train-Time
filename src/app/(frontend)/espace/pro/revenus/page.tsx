import type { Metadata } from 'next'
import Link from 'next/link'

import { EtatVide, Message, Montant } from '@/components/pro/Elements'
import { EnAttenteVerification } from '@/components/pro/EnAttenteVerification'
import { formaterTaux } from '@/components/pro/format'
import { BlocNoir, Carte, Pastille, TitreSection } from '@/components/ui'
import { formaterCreneau, formaterJour } from '@/lib/creneaux'

import { CHEMIN_DOSSIER, CHEMIN_PRO, exigerPro } from '../_donnees/acces'
import { lireRevenus, type EtatRevenu } from '../_donnees/parcours'

export const metadata: Metadata = { title: 'Revenus' }

const LIBELLES: Record<EtatRevenu, string> = {
  a_venir: 'À venir',
  en_attente_de_versement: 'En attente de versement',
  verse: 'Versé',
  en_litige: 'Litige en cours',
  rembourse: 'Remboursé au client',
}

export default async function PageRevenus() {
  const pro = await exigerPro(`${CHEMIN_PRO}/revenus`)
  if (!pro.verifie) {
    return <EnAttenteVerification statut={pro.coach.statut} mots={pro.mots} cheminDossier={CHEMIN_DOSSIER} />
  }
  const { mots } = pro
  const revenus = await lireRevenus(pro.utilisateur)

  return (
    <div className="space-y-8 sm:space-y-10">
      <TitreSection
        niveau="h1"
        surtitre="Revenus"
        titre="Mes revenus"
        intro={`Tu es payé après la ${mots.seance}, une fois qu'elle est confirmée.`}
      />

      {!revenus.ok ? <Message type="erreur">{revenus.message}</Message> : null}

      {revenus.ok ? (
        <>
          <section aria-labelledby="titre-totaux">
            <h2 id="titre-totaux" className="sr-only">
              Totaux
            </h2>
            <BlocNoir className="lg:px-12 lg:py-12">
              <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-brume">À venir</dt>
                  <dd className="titre mt-1 text-[clamp(1.9rem,8vw,2.6rem)]">
                    <Montant centimes={revenus.totaux.aVenir} />
                  </dd>
                  <dd className="mt-1 text-sm text-brume">
                    Ta part sur les {mots.seances} payées, pas encore confirmées.
                  </dd>
                </div>
                <div>
                  <dt className="text-brume">En attente de versement</dt>
                  <dd className="titre mt-1 text-[clamp(1.9rem,8vw,2.6rem)]">
                    <Montant centimes={revenus.totaux.enAttenteDeVersement} />
                  </dd>
                  <dd className="mt-1 text-sm text-brume">
                    {mots.Seances} confirmées, dont le versement n&apos;est pas encore parti.
                  </dd>
                </div>
                <div>
                  <dt className="text-brume">Versés</dt>
                  <dd className="titre mt-1 text-[clamp(1.9rem,8vw,2.6rem)]">
                    <Montant centimes={revenus.totaux.verses} />
                  </dd>
                  <dd className="mt-1 text-sm text-brume">Déjà envoyés vers ton compte bancaire.</dd>
                </div>
                <div>
                  <dt className="text-brume">Commissions Train Time</dt>
                  <dd className="titre mt-1 text-[clamp(1.9rem,8vw,2.6rem)]">
                    <Montant centimes={revenus.totaux.commissions} />
                  </dd>
                  <dd className="mt-1 text-sm text-brume">Prélevées sur tes {mots.seances} confirmées.</dd>
                </div>
              </dl>
            </BlocNoir>
            {revenus.totaux.enLitige > 0 ? (
              <p className="mt-4 text-gris">
                En plus de ces totaux, <Montant centimes={revenus.totaux.enLitige} className="font-semibold text-encre" />{' '}
                concernent des {mots.seances} en litige : rien n&apos;est versé tant que le litige n&apos;est pas tranché.
              </p>
            ) : null}
          </section>

          <section aria-labelledby="titre-fonctionnement">
            <Carte>
              <h2 id="titre-fonctionnement" className="text-lg font-bold">
                Comment tu es payé
              </h2>
              <ol className="mt-3 max-w-3xl list-decimal space-y-2 pl-5 text-gris">
                <li>Le client paie en ligne au moment de réserver. La commission est retenue sur ce paiement.</li>
                <li>
                  Après la {mots.seance}, le client la confirme. Sans réponse de sa part, elle est validée
                  automatiquement après le délai de validation.
                </li>
                <li>Ta part est alors versée sur ton compte bancaire par le prestataire de paiement.</li>
              </ol>
            </Carte>
          </section>

          <section aria-labelledby="titre-mouvements">
            <h2 id="titre-mouvements" className="titre text-xl sm:text-2xl">
              {mots.Seance} par {mots.seance}
            </h2>
            {revenus.mouvements.length === 0 ? (
              <div className="mt-5">
                <EtatVide
                  titre="Pas encore de revenu"
                  action={{ href: `${CHEMIN_PRO}/lien`, libelle: 'Voir mon lien de réservation' }}
                >
                  <p>
                    Chaque {mots.seance} payée par un client apparaîtra ici, avec son prix, la commission et ta part.
                    Pour recevoir tes premières réservations, envoie ton lien à tes clients.
                  </p>
                </EtatVide>
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {revenus.mouvements.map((mouvement) => (
                  <Carte key={mouvement.reservationId} balise="li" className="relative p-4 hover:border-encre sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                      <div className="min-w-0">
                        <p className="font-semibold wrap-anywhere">
                          <Link
                            href={`${CHEMIN_PRO}/seances/${mouvement.reservationId}`}
                            className="after:absolute after:inset-0 after:rounded-carte"
                          >
                            {mouvement.client ?? 'Client'}
                            {mouvement.sport ? `, ${mouvement.sport}` : ''}
                            <span className="sr-only">, voir la {mots.seance}</span>
                          </Link>
                        </p>
                        <p className="chiffres text-sm text-gris first-letter:uppercase">
                          {formaterCreneau(mouvement.debut)}
                        </p>
                      </div>
                      <Pastille className="shrink-0">{LIBELLES[mouvement.etat]}</Pastille>
                    </div>
                    <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-trait pt-4 text-sm">
                      <div>
                        <dt className="text-gris">Prix</dt>
                        <dd className="font-semibold">
                          <Montant centimes={mouvement.prix} />
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gris">
                          Commission <span className="chiffres whitespace-nowrap">({formaterTaux(mouvement.tauxCommission)})</span>
                        </dt>
                        <dd className="font-semibold">
                          <Montant centimes={mouvement.commission} />
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gris">Ta part</dt>
                        <dd className="text-base font-bold">
                          <Montant centimes={mouvement.montantCoach} />
                        </dd>
                      </div>
                    </dl>
                    {mouvement.verseLe ? (
                      <p className="mt-3 text-sm text-gris">Versé le {formaterJour(mouvement.verseLe)}.</p>
                    ) : null}
                    {mouvement.montantRembourse > 0 ? (
                      <p className="mt-3 text-sm text-gris">
                        Remboursé au client : <Montant centimes={mouvement.montantRembourse} />.
                      </p>
                    ) : null}
                  </Carte>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}

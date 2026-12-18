import type { Metadata } from 'next'

import { EtatVide, Message } from '@/components/pro/Elements'
import { EnAttenteVerification } from '@/components/pro/EnAttenteVerification'
import { FormulaireReponseAvis } from '@/components/pro/FormulaireReponseAvis'
import { Carte, Pastille, TitreSection } from '@/components/ui'
import { avisDuCoach, NOTE_MAX, REPONSE_AVIS_MAX } from '@/lib/avis'
import { formaterJour } from '@/lib/creneaux'

import { CHEMIN_DOSSIER, CHEMIN_PRO, exigerPro } from '../_donnees/acces'

export const metadata: Metadata = { title: 'Avis' }

const NOTE = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export default async function PageAvis() {
  const pro = await exigerPro(`${CHEMIN_PRO}/avis`)
  if (!pro.verifie) {
    return <EnAttenteVerification statut={pro.coach.statut} mots={pro.mots} cheminDossier={CHEMIN_DOSSIER} />
  }
  const { mots } = pro
  const recus = await avisDuCoach(pro.utilisateur)

  return (
    <div className="space-y-8 sm:space-y-10">
      <TitreSection
        niveau="h1"
        surtitre="Avis"
        titre="Mes avis"
        intro={`Seul un client qui a payé et fait une ${mots.seance} avec toi peut laisser un avis. Tu peux répondre à chacun, publiquement.`}
      />

      {!recus.ok ? <Message type="erreur">{recus.message}</Message> : null}

      {recus.ok && recus.avis.length === 0 ? (
        <EtatVide titre="Pas encore d'avis." action={{ href: `${CHEMIN_PRO}/lien`, libelle: 'Voir mon lien de réservation' }}>
          <p>Ils arriveront après tes premières {mots.seances} payées.</p>
        </EtatVide>
      ) : null}

      {recus.ok && recus.avis.length > 0 ? (
        <>
          {recus.noteMoyenne !== null ? (
            <p className="text-lg">
              <span className="titre chiffres text-3xl">{NOTE.format(recus.noteMoyenne)}</span>
              <span className="chiffres text-gris">
                {' '}
                sur {NOTE_MAX}, moyenne de {recus.nombreAvis} avis publié{recus.nombreAvis > 1 ? 's' : ''}
              </span>
            </p>
          ) : null}

          <ul className="space-y-5">
            {recus.avis.map((avis) => (
              <Carte key={avis.id} balise="li">
                <article aria-label={`Avis de ${avis.prenom ?? 'ton client'}, ${avis.note} sur ${NOTE_MAX}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <p>
                      <span className="titre chiffres text-3xl">{avis.note}</span>
                      <span className="chiffres text-gris"> sur {NOTE_MAX}</span>
                    </p>
                    {avis.statut === 'masque' ? <Pastille>Retiré par Train Time</Pastille> : null}
                  </div>
                  <p className="mt-1 text-sm text-gris">
                    {avis.prenom ?? 'Client'}, {mots.seance} du {formaterJour(avis.dateSeance)}. Avis laissé le{' '}
                    {formaterJour(avis.publieLe)}.
                  </p>
                  {avis.commentaire ? (
                    <p className="mt-4 whitespace-pre-line wrap-anywhere">{avis.commentaire}</p>
                  ) : (
                    <p className="mt-4 text-gris">Note sans commentaire.</p>
                  )}

                  {avis.statut === 'masque' ? (
                    <p className="mt-4 text-sm text-gris">
                      Cet avis n&apos;est plus affiché sur ta fiche et ne compte plus dans ta note.
                    </p>
                  ) : (
                    <div className="mt-5 border-t border-trait pt-5">
                      {avis.reponseCoach ? (
                        <>
                          <h2 className="font-semibold">Ta réponse publique</h2>
                          <p className="mt-1 whitespace-pre-line wrap-anywhere">{avis.reponseCoach}</p>
                          {avis.reponduLe ? (
                            <p className="mt-1 text-sm text-gris">Publiée le {formaterJour(avis.reponduLe)}.</p>
                          ) : null}
                          <details className="mt-3">
                            <summary className="flex min-h-11 cursor-pointer items-center font-semibold underline underline-offset-4">
                              Modifier ma réponse
                            </summary>
                            <div className="mt-3">
                              <FormulaireReponseAvis
                                avisId={avis.id}
                                reponseActuelle={avis.reponseCoach}
                                longueurMax={REPONSE_AVIS_MAX}
                              />
                            </div>
                          </details>
                        </>
                      ) : (
                        <>
                          <h2 className="font-semibold">Répondre à cet avis</h2>
                          <div className="mt-3">
                            <FormulaireReponseAvis avisId={avis.id} reponseActuelle={null} longueurMax={REPONSE_AVIS_MAX} />
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </article>
              </Carte>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  )
}

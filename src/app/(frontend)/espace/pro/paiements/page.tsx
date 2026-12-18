import type { Metadata } from 'next'

import { BoutonComptePaiement } from '@/components/pro/BoutonComptePaiement'
import { LienTexte, Message } from '@/components/pro/Elements'
import { EnAttenteVerification } from '@/components/pro/EnAttenteVerification'
import { Carte, Pastille, TitreSection } from '@/components/ui'
import { nomPrestataire } from '@/lib/paiement'

import { CHEMIN_DOSSIER, CHEMIN_PRO, exigerPro } from '../_donnees/acces'
import { lireCompteDePaiement } from '../_donnees/parcours'

export const metadata: Metadata = { title: 'Compte de paiement' }

type Props = { searchParams: Promise<{ reprise?: string | string[] }> }

export default async function PageCompteDePaiement({ searchParams }: Props) {
  const pro = await exigerPro(`${CHEMIN_PRO}/paiements`)
  if (!pro.verifie) {
    return <EnAttenteVerification statut={pro.coach.statut} mots={pro.mots} cheminDossier={CHEMIN_DOSSIER} />
  }
  const { mots } = pro
  const compte = await lireCompteDePaiement(pro.utilisateur)
  // Peut lever si la clé du prestataire est refusée : dans ce cas, pas de bandeau, et l'erreur s'affiche plus bas.
  let simulation = false
  try {
    simulation = nomPrestataire() === 'simulation'
  } catch {
    simulation = false
  }
  const reprise = (await searchParams).reprise
  const lienExpire = (Array.isArray(reprise) ? reprise[0] : reprise) === '1'

  return (
    <div className="space-y-8">
      <TitreSection
        niveau="h1"
        surtitre="Paiements"
        titre="Mon compte de paiement"
        intro={`C'est par lui que tes clients paient en ligne et que ta part t'est versée après chaque ${mots.seance}.`}
      />

      {simulation ? (
        <p className="rounded-carte border-2 border-dashed border-encre bg-blanc px-5 py-4 font-semibold">
          Paiement simulé : aucun vrai compte n&apos;est créé.
        </p>
      ) : null}

      {!compte.ok ? <Message type="erreur">{compte.message}</Message> : null}

      {compte.ok && lienExpire && compte.etat !== 'actif' ? (
        <Message type="erreur">
          Le lien du formulaire a expiré. Reprends ton dossier avec le bouton ci-dessous : un nouveau lien est créé.
        </Message>
      ) : null}

      {compte.ok ? (
        <Carte className="max-w-3xl">
          {compte.etat === 'absent' ? (
            <>
              <Pastille>À ouvrir</Pastille>
              <h2 className="mt-4 text-xl font-bold">Tu n&apos;as pas encore de compte de paiement</h2>
              <p className="mt-2 text-gris">
                Sans ce compte, aucun client ne peut payer une {mots.seance} avec toi. L&apos;ouverture se fait sur le
                formulaire du prestataire de paiement : il te demande ton identité et le compte bancaire où recevoir
                tes versements.
              </p>
              <div className="mt-5">
                <BoutonComptePaiement libelle="Ouvrir mon compte de paiement" />
              </div>
            </>
          ) : null}

          {compte.etat === 'a_completer' ? (
            <>
              <Pastille>À compléter</Pastille>
              <h2 className="mt-4 text-xl font-bold">Il manque des informations</h2>
              <p className="mt-2 text-gris">
                Le prestataire de paiement attend encore des informations ou des justificatifs de ta part. Tant que
                ton dossier est incomplet, tu ne peux pas être payé.
              </p>
              <div className="mt-5">
                <BoutonComptePaiement libelle="Compléter mon dossier" />
              </div>
            </>
          ) : null}

          {compte.etat === 'actif' ? (
            <>
              <Pastille>Actif</Pastille>
              <h2 className="mt-4 text-xl font-bold">Ton compte de paiement est actif</h2>
              {compte.versementsActifs ? (
                <>
                  <p className="mt-2 text-gris">
                    Tes clients peuvent payer en ligne, et ta part part vers ton compte bancaire après chaque{' '}
                    {mots.seance} confirmée. Tu n&apos;as rien d&apos;autre à faire.
                  </p>
                  <LienTexte href={`${CHEMIN_PRO}/revenus`} className="mt-2">
                    Voir mes revenus
                  </LienTexte>
                </>
              ) : (
                <>
                  <p className="mt-2 text-encre">
                    Tes clients peuvent payer en ligne, mais les versements vers ton compte bancaire ne sont pas encore
                    ouverts : le prestataire de paiement attend des informations de ta part.
                  </p>
                  <div className="mt-5">
                    <BoutonComptePaiement libelle="Compléter mon dossier" />
                  </div>
                </>
              )}
            </>
          ) : null}
        </Carte>
      ) : null}

      <section aria-labelledby="titre-identite" className="max-w-3xl border-l-4 border-noir pl-5">
        <h2 id="titre-identite" className="text-lg font-bold">
          Qui vérifie ton identité ?
        </h2>
        <div className="mt-2 space-y-2 text-gris">
          <p>
            La vérification d&apos;identité est faite par le prestataire de paiement, sur son propre formulaire. Train
            Time ne voit ni ta pièce d&apos;identité ni ton numéro de compte bancaire.
          </p>
          <p>
            Ce contrôle est différent de la vérification de ton dossier professionnel, faite par Train Time à partir
            de tes justificatifs.
          </p>
        </div>
      </section>
    </div>
  )
}

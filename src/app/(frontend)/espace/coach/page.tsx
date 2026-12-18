import type { Metadata } from 'next'
import Link from 'next/link'

import { EnvoiDossier } from '@/components/espace/EnvoiDossier'
import {
  CHEMIN_DOSSIER,
  CHEMIN_JUSTIFICATIFS,
  ETAPES_PROFIL,
  cheminEtape,
  cheminPourManquant,
  nomDuJour,
} from '@/components/espace/profil/etapes'
import { ETATS_DOSSIER, euros } from '@/components/espace/statut'
import { BlocNoir, Bouton, Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'
import {
  LIBELLES_METIER,
  badgesDuCoach,
  elementsManquants,
  lireMonProfilCoach,
  listerMesJustificatifs,
} from '@/lib/coachs'
import { exigerCompteConfirme } from '@/lib/comptes'

export const metadata: Metadata = { title: 'Mon dossier' }

type Props = { searchParams: Promise<{ envoye?: string | string[]; enregistre?: string | string[] }> }

const LIEN = 'font-semibold underline underline-offset-4'

export default async function PageDossier({ searchParams }: Props) {
  const utilisateur = await exigerCompteConfirme(CHEMIN_DOSSIER)
  const coach = await lireMonProfilCoach(utilisateur)
  const { envoye, enregistre } = await searchParams

  if (!coach) {
    return (
      <Conteneur className="max-w-3xl py-10 sm:py-14">
        <TitreSection
          niveau="h1"
          surtitre="Professionnels"
          titre="Mon dossier"
          intro="Coach sportif, diététicien ou diététicienne, psychologue, préparateur mental : crée ton profil, dépose tes justificatifs, puis envoie ton dossier."
        />
        <Carte className="mt-8">
          <h2 className="text-lg font-semibold">Comment ça se passe</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>Tu remplis ton profil en quatre étapes courtes. Tu peux t&apos;arrêter et reprendre plus tard.</li>
            <li>Tu déposes tes justificatifs. Ils restent privés.</li>
            <li>Tu envoies ton dossier. Notre équipe contrôle chaque pièce.</li>
          </ol>
          <p className="mt-3 text-gris">Ta fiche n&apos;est visible qu&apos;après ce contrôle.</p>
          <Bouton href={cheminEtape('identite')} className="mt-5">
            Créer mon profil professionnel
          </Bouton>
        </Carte>
      </Conteneur>
    )
  }

  const pieces = await listerMesJustificatifs(utilisateur)
  const manquants = elementsManquants(coach, pieces)
  const etat = ETATS_DOSSIER[coach.statut]
  const modifiable = coach.statut === 'brouillon' || coach.statut === 'refuse'
  const badges = badgesDuCoach(coach)
  const piecesActives = pieces.filter((piece) => piece.statut !== 'refuse').length
  const disponibilites = coach.disponibilites ?? []

  return (
    <Conteneur className="max-w-4xl py-10 sm:py-14">
      <TitreSection niveau="h1" surtitre={LIBELLES_METIER[coach.metier]} titre="Mon dossier" />

      {envoye && coach.statut === 'en_attente' ? (
        <p role="status" className="mt-6 rounded-xl border-2 border-succes bg-blanc px-4 py-3 font-semibold text-succes">
          Ton dossier est envoyé. Notre équipe va contrôler tes pièces.
        </p>
      ) : null}
      {enregistre && !envoye ? (
        <p role="status" className="mt-6 rounded-xl border-2 border-succes bg-blanc px-4 py-3 font-semibold text-succes">
          Ton profil est enregistré.
        </p>
      ) : null}

      <BlocNoir className="mt-6 lg:px-12 lg:py-12">
        <Pastille surNoir>{etat.libelle}</Pastille>
        <p className="mt-4 max-w-2xl text-xl font-semibold sm:text-2xl">{etat.resume}</p>

        {coach.statut === 'en_attente' ? (
          <p className="mt-3 max-w-2xl text-brume">
            Tu n&apos;as rien d&apos;autre à faire pour l&apos;instant. Si une pièce est à revoir, tu le verras ici.
          </p>
        ) : null}

        {(coach.statut === 'refuse' || coach.statut === 'suspendu') && coach.motifRefus ? (
          <div className="mt-5 max-w-2xl rounded-xl border border-brume px-4 py-3">
            <p className="font-semibold">{coach.statut === 'refuse' ? 'Motif du refus' : 'Motif de la suspension'}</p>
            <p className="mt-1 whitespace-pre-line text-brume">{coach.motifRefus}</p>
          </div>
        ) : null}
        {coach.statut === 'suspendu' ? (
          <p className="mt-3 max-w-2xl text-brume">Écris-nous pour en savoir plus ou pour faire lever la suspension.</p>
        ) : null}

        {coach.statut === 'verifie' ? (
          <>
            {badges.length > 0 ? (
              <ul aria-label="Tes mentions" className="mt-5 flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <li key={badge.cle}>
                    <Pastille surNoir>{badge.libelle}</Pastille>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Bouton href="/espace/pro" variante="blanc">
                Voir mon activité
              </Bouton>
              <Bouton href={`/coachs/${coach.slug}`} variante="contour">
                Voir ma fiche publique
              </Bouton>
            </div>
          </>
        ) : null}

        {modifiable ? (
          <div className="mt-6">
            {manquants.length > 0 ? (
              <div className="mb-6 max-w-2xl">
                <h2 className="font-semibold">Ce qu&apos;il reste à faire avant l&apos;envoi</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-brume">
                  {manquants.map((manquant) => (
                    <li key={manquant.cle}>
                      <Link
                        href={cheminPourManquant(manquant.cle)}
                        className="flex min-h-11 items-center text-blanc underline underline-offset-4"
                      >
                        {manquant.libelle}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="mb-5 max-w-2xl text-brume">
                Ton dossier est complet. Relis-le, puis envoie-le : notre équipe contrôle ensuite chaque pièce.
              </p>
            )}
            <EnvoiDossier
              libelle={
                coach.statut === 'refuse' ? 'Renvoyer mon dossier en vérification' : 'Envoyer mon dossier en vérification'
              }
            />
          </div>
        ) : null}
      </BlocNoir>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Carte>
          <h2 className="text-lg font-semibold">Mon profil</h2>
          <dl className="mt-3 space-y-2">
            <div>
              <dt className="text-sm text-gris">Nom affiché</dt>
              <dd className="font-semibold">{coach.nomAffiche}</dd>
            </div>
            <div>
              <dt className="text-sm text-gris">Ville</dt>
              <dd>{coach.ville ? `${coach.ville}${coach.codePostal ? ` (${coach.codePostal})` : ''}` : 'À indiquer'}</dd>
            </div>
            <div>
              <dt className="text-sm text-gris">Séance</dt>
              <dd className="chiffres">
                {coach.tarifSeance ? euros(coach.tarifSeance) : 'Tarif à fixer'}
                {coach.dureeSeance ? `, ${coach.dureeSeance} minutes` : ''}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-gris">Disponibilités</dt>
              <dd>
                {disponibilites.length === 0
                  ? 'Aucun créneau'
                  : [...new Set(disponibilites.map((creneau) => creneau.jour))]
                      .sort((a, b) => a - b)
                      .map(nomDuJour)
                      .join(', ')}
              </dd>
            </div>
          </dl>
          {coach.statut === 'suspendu' ? null : (
            <ul className="mt-4 border-t border-trait pt-2">
              {ETAPES_PROFIL.map((etape) => (
                <li key={etape.cle}>
                  <Link href={cheminEtape(etape.cle)} className={`flex min-h-11 items-center ${LIEN}`}>
                    Modifier : {etape.titre.toLowerCase()}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Carte>

        <Carte className="flex flex-col">
          <h2 className="text-lg font-semibold">Mes justificatifs</h2>
          <p className="mt-3 grow text-gris">
            {piecesActives === 0
              ? 'Aucune pièce envoyée pour l’instant.'
              : piecesActives === 1
                ? 'Une pièce envoyée.'
                : `${piecesActives} pièces envoyées.`}{' '}
            Elles restent privées et ne sont jamais affichées.
          </p>
          <Bouton href={CHEMIN_JUSTIFICATIFS} variante="contour" className="mt-5 self-start">
            Gérer mes justificatifs
          </Bouton>
        </Carte>
      </div>
    </Conteneur>
  )
}

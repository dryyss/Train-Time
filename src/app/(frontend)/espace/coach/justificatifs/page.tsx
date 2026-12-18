import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FormulaireJustificatif } from '@/components/espace/FormulaireJustificatif'
import { CHEMIN_DOSSIER, CHEMIN_JUSTIFICATIFS, cheminEtape, libellePiece } from '@/components/espace/profil/etapes'
import { ETATS_PIECE, dateLongue } from '@/components/espace/statut'
import { Bouton, Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'
import { lireMonProfilCoach, listerMesJustificatifs } from '@/lib/coachs'
import { piecesExigees, type TypePiece } from '@/lib/coachs/regles'
import { exigerCompteConfirme } from '@/lib/comptes'

export const metadata: Metadata = { title: 'Mes justificatifs' }

const PRECISIONS: Record<TypePiece, string> = {
  diplome: 'Exigé pour envoyer ton dossier.',
  carte_professionnelle: 'Exigée pour envoyer ton dossier.',
  assurance:
    'Facultative pour envoyer ton dossier. Une fois contrôlée, elle ajoute la mention « Assurance contrôlée » à ta fiche.',
}

export default async function PageJustificatifs() {
  const utilisateur = await exigerCompteConfirme(CHEMIN_JUSTIFICATIFS)
  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach) redirect(cheminEtape('identite'))

  const pieces = await listerMesJustificatifs(utilisateur)
  const types: TypePiece[] = [...piecesExigees(coach.metier), 'assurance']
  const suspendu = coach.statut === 'suspendu'

  return (
    <Conteneur className="max-w-3xl py-10 sm:py-14">
      <TitreSection
        niveau="h1"
        surtitre="Mon dossier"
        titre="Mes justificatifs"
        intro="Tes pièces sont contrôlées une par une par notre équipe. Elles restent privées : elles ne sont jamais affichées ni partagées."
      />

      <section aria-labelledby="titre-attendues" className="mt-8">
        <h2 id="titre-attendues" className="titre text-xl">
          Les pièces attendues
        </h2>
        <ul className="mt-4 space-y-2">
          {types.map((type) => (
            <li key={type} className="rounded-xl border border-trait bg-blanc px-4 py-3">
              <span className="font-semibold">{libellePiece(type, coach.metier)}</span>
              <span className="block text-sm text-gris">{PRECISIONS[type]}</span>
            </li>
          ))}
        </ul>
      </section>

      {suspendu ? null : (
        <section aria-labelledby="titre-envoi" className="mt-10">
          <h2 id="titre-envoi" className="titre text-xl">
            Envoyer une pièce
          </h2>
          <Carte className="mt-4">
            <FormulaireJustificatif
              types={types.map((type) => ({ valeur: type, libelle: libellePiece(type, coach.metier) }))}
            />
          </Carte>
        </section>
      )}

      <section aria-labelledby="titre-envoyees" className="mt-10">
        <h2 id="titre-envoyees" className="titre text-xl">
          Les pièces envoyées
        </h2>
        {pieces.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-gris px-4 py-3 text-gris">
            Aucune pièce envoyée pour l&apos;instant.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {pieces.map((piece) => (
              <Carte key={piece.id} balise="li" className="p-5 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">{libellePiece(piece.type, coach.metier)}</p>
                  <Pastille>{ETATS_PIECE[piece.statut]}</Pastille>
                </div>
                <p className="chiffres mt-1 text-sm text-gris">Envoyée le {dateLongue(piece.ajouteLe)}</p>
                {piece.commentaire ? (
                  <p className="mt-3 rounded-xl bg-fond px-4 py-3">
                    <span className="font-semibold">Commentaire de l&apos;équipe : </span>
                    {piece.commentaire}
                  </p>
                ) : null}
                {piece.statut === 'refuse' ? (
                  <p className="mt-2 text-sm text-gris">Envoie une nouvelle version de cette pièce pour la remplacer.</p>
                ) : null}
              </Carte>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-10">
        <Bouton href={CHEMIN_DOSSIER} variante="contour">
          Revenir à mon dossier
        </Bouton>
      </div>
    </Conteneur>
  )
}

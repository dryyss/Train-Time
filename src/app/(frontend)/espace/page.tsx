import type { Metadata } from 'next'

import { ETATS_DOSSIER } from '@/components/espace/statut'
import { BlocNoir, Bouton, Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'
import { Banniere } from '@/components/ui/Banniere'
import { lireMonProfilCoach, LIBELLES_METIER } from '@/lib/coachs'
import { exigerCompteConfirme } from '@/lib/comptes'

export const metadata: Metadata = { title: 'Tableau de bord' }

export default async function PageTableauDeBord() {
  const utilisateur = await exigerCompteConfirme('/espace')
  const estCoach = utilisateur.roles.includes('coach')
  const coach = estCoach ? await lireMonProfilCoach(utilisateur) : null
  const etat = coach ? ETATS_DOSSIER[coach.statut] : null

  return (
    <Conteneur className="py-10 sm:py-14">
      <Banniere photo="course">
        <TitreSection
          niveau="h1"
          surNoir
          surtitre="Ton espace"
          titre={utilisateur.prenom ? `Bonjour ${utilisateur.prenom}` : 'Bonjour'}
        />
        <Bouton href={estCoach ? '/espace/coach' : '/coachs'} className="mt-6">
          {estCoach ? 'Ouvrir mon dossier' : 'Choisir une séance'}
        </Bouton>
      </Banniere>

      {coach && etat ? (
        <BlocNoir className="mt-8 lg:px-12 lg:py-12">
          <Pastille surNoir>{etat.libelle}</Pastille>
          <h2 className="titre mt-4 text-2xl sm:text-3xl">Ton dossier de {LIBELLES_METIER[coach.metier].toLowerCase()}</h2>
          <p className="mt-3 max-w-2xl text-lg text-brume">{etat.resume}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Bouton href="/espace/coach" variante="blanc">
              Voir mon dossier
            </Bouton>
            {coach.statut === 'verifie' ? (
              <Bouton href="/espace/pro" variante="contour">
                Voir mon activité
              </Bouton>
            ) : null}
          </div>
        </BlocNoir>
      ) : null}

      <section aria-labelledby="titre-reserver" className="mt-10">
        <h2 id="titre-reserver" className="titre text-xl sm:text-2xl">
          Réserver une séance
        </h2>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          <Carte balise="li" className="flex flex-col">
            <h3 className="text-lg font-semibold">Trouver un coach</h3>
            <p className="mt-2 grow text-gris">
              Des coachs sportifs dont le diplôme et la carte professionnelle ont été contrôlés.
            </p>
            <Bouton href="/coachs" className="mt-5">
              Chercher un coach
            </Bouton>
          </Carte>
          <Carte balise="li" className="flex flex-col">
            <h3 className="text-lg font-semibold">Trouver un spécialiste</h3>
            <p className="mt-2 grow text-gris">Diététicien ou diététicienne, psychologue, préparateur mental.</p>
            <Bouton href="/specialistes" className="mt-5">
              Chercher un spécialiste
            </Bouton>
          </Carte>
          <Carte balise="li" className="flex flex-col">
            <h3 className="text-lg font-semibold">Mes réservations</h3>
            <p className="mt-2 grow text-gris">Tes séances à venir et passées.</p>
            <Bouton href="/espace/reservations" variante="contour" className="mt-5">
              Voir mes réservations
            </Bouton>
          </Carte>
        </ul>
      </section>

      {!coach ? (
        <section aria-labelledby="titre-pro" className="mt-10">
          <Carte className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="titre-pro" className="text-lg font-semibold">
                Tu es coach ou spécialiste ?
              </h2>
              <p className="mt-1 text-gris">
                Crée ton profil professionnel et dépose tes justificatifs. Ta fiche n&apos;est visible qu&apos;après
                leur contrôle.
              </p>
            </div>
            <Bouton href="/espace/coach/profil" variante="noir" className="shrink-0">
              Créer mon profil professionnel
            </Bouton>
          </Carte>
        </section>
      ) : null}
    </Conteneur>
  )
}

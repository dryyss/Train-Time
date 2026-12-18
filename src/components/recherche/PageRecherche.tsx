import Link from 'next/link'

import { LIEN_LISTE_ATTENTE } from '@/components/contenu/liens'
import { BlocNoir, Bouton, Carte, ChampSelection, Conteneur, Pastille } from '@/components/ui'
import { LIBELLES_METIER } from '@/lib/coachs/regles'
import { obtenirPayload } from '@/lib/payload'
import { rechercherCoachs, type ResultatRecherche } from '@/lib/recherche'
import { SPORTS_INITIAUX } from '@/lib/sports'

import { CarteCoach } from './CarteCoach'
import { ChampCommune } from './ChampCommune'
import { adresseRecherche, CHEMIN_PAR_MODE, LIEUX_PAR_MODE, lireCriteres, type Mode, type ParametresAdresse } from './criteres'
import { METIERS_SPECIALISTES } from './libelles'
import { Pagination } from './Pagination'

const TEXTES: Record<
  Mode,
  {
    pastille: string
    titre: React.ReactNode
    intro: string
    bouton: string
    un: string
    plusieurs: string
    aucun: string
    autre: { href: string; libelle: string }
  }
> = {
  coachs: {
    pastille: 'Diplôme et carte professionnelle contrôlés',
    titre: (
      <>
        Trouve ton <span className="texte-degrade">coach</span>
      </>
    ),
    intro:
      'Choisis ton sport, ta ville et le lieu de la séance. Chaque coach affiché a présenté son diplôme et sa carte professionnelle, et Train Time les a contrôlés.',
    bouton: 'Chercher un coach',
    un: 'coach',
    plusieurs: 'coachs',
    aucun: 'Aucun coach ne correspond pour l’instant',
    autre: { href: '/specialistes', libelle: 'Chercher un spécialiste' },
  },
  specialistes: {
    pastille: 'Justificatifs contrôlés',
    titre: (
      <>
        Trouve un <span className="texte-degrade">spécialiste</span>
      </>
    ),
    intro:
      'Diététiciens, psychologues et préparateurs mentaux. Choisis le métier, ta ville et le lieu du rendez-vous. Chaque professionnel affiché a présenté ses justificatifs, et Train Time les a contrôlés.',
    bouton: 'Chercher un spécialiste',
    un: 'spécialiste',
    plusieurs: 'spécialistes',
    aucun: 'Aucun spécialiste ne correspond pour l’instant',
    autre: { href: '/coachs', libelle: 'Chercher un coach sportif' },
  },
}

/** Les disciplines du catalogue, par ordre alphabétique. Si la base ne répond pas : le jeu initial. */
async function sportsDuCatalogue(): Promise<Array<{ valeur: string; libelle: string }>> {
  try {
    const payload = await obtenirPayload()
    const { docs } = await payload.find({
      collection: 'sports',
      where: { and: [{ actif: { not_equals: false } }, { univers: { equals: 'sport' } }] },
      sort: 'nom',
      pagination: false,
      depth: 0,
      select: { nom: true, slug: true },
    })
    if (docs.length > 0) return docs.map((sport) => ({ valeur: sport.slug, libelle: sport.nom }))
  } catch {
    // La liste de secours suffit pour afficher le formulaire.
  }
  return [...SPORTS_INITIAUX]
    .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
    .map((sport) => ({ valeur: sport.slug, libelle: sport.nom }))
}

/** Page de recherche, commune aux coachs sportifs (`/coachs`) et aux spécialistes (`/specialistes`). */
export async function PageRecherche({ mode, parametres }: { mode: Mode; parametres: ParametresAdresse }) {
  const textes = TEXTES[mode]
  const criteres = lireCriteres(mode, parametres)
  const sports = mode === 'coachs' ? await sportsDuCatalogue() : []

  let resultat: ResultatRecherche | null = null
  try {
    resultat = await rechercherCoachs({
      metier: mode === 'coachs' ? 'coach_sportif' : criteres.metier || [...METIERS_SPECIALISTES],
      sport: criteres.sport || null,
      codeCommune: criteres.commune?.code ?? null,
      lieu: criteres.lieu || null,
      page: criteres.page,
    })
  } catch {
    resultat = null
  }

  const total = resultat?.total ?? 0
  const titreResultats =
    total === 0
      ? textes.aucun
      : `${total} ${total > 1 ? textes.plusieurs : textes.un}${criteres.commune ? ` autour de ${criteres.commune.nom}` : ''}`

  const pistes: Array<{ href: string; libelle: string }> = []
  if (criteres.lieu) pistes.push({ href: adresseRecherche(mode, criteres, { sans: ['lieu'] }), libelle: 'Chercher dans tous les lieux' })
  if (criteres.sport) pistes.push({ href: adresseRecherche(mode, criteres, { sans: ['sport'] }), libelle: 'Chercher dans tous les sports' })
  if (criteres.metier) pistes.push({ href: adresseRecherche(mode, criteres, { sans: ['metier'] }), libelle: 'Chercher dans tous les métiers' })
  if (criteres.commune) pistes.push({ href: adresseRecherche(mode, criteres, { sans: ['ville'] }), libelle: 'Chercher sans préciser de ville' })

  return (
    <Conteneur className="py-6 sm:py-10">
      <BlocNoir className="lg:py-14">
        <Pastille surNoir>{textes.pastille}</Pastille>
        <h1 className="titre mt-6 max-w-4xl text-[clamp(2rem,7.4vw,4.25rem)] wrap-anywhere">{textes.titre}</h1>
        <p className="mt-6 max-w-2xl text-lg text-brume">{textes.intro}</p>
        {mode === 'specialistes' ? (
          <p className="mt-4 max-w-2xl font-semibold">
            Train Time ne remplace pas un avis médical. En cas d&apos;urgence, appelle le 15 ou le 112.
          </p>
        ) : null}
      </BlocNoir>

      <Carte className="mt-6">
        <form action={CHEMIN_PAR_MODE[mode]} method="get" role="search" aria-label={textes.bouton}>
          <div className="grid gap-5 md:grid-cols-3">
            {mode === 'coachs' ? (
              <ChampSelection
                id="sport"
                name="sport"
                libelle="Sport"
                invite="Tous les sports"
                options={sports}
                defaultValue={criteres.sport}
              />
            ) : (
              <ChampSelection
                id="metier"
                name="metier"
                libelle="Métier"
                invite="Tous les métiers"
                options={METIERS_SPECIALISTES.map((metier) => ({ valeur: metier, libelle: LIBELLES_METIER[metier] }))}
                defaultValue={criteres.metier}
              />
            )}
            <ChampCommune
              key={`${criteres.ville}|${criteres.commune?.code ?? ''}`}
              id="ville"
              libelle="Ville"
              aide="Nom ou code postal, en Île-de-France."
              erreur={
                criteres.villeInconnue
                  ? 'Cette ville est introuvable en Île-de-France. Vérifie son nom ou essaie un code postal.'
                  : undefined
              }
              valeurTexte={criteres.commune ? `${criteres.commune.nom} (${criteres.commune.cp})` : criteres.ville}
              valeurCode={criteres.commune?.code ?? ''}
            />
            <ChampSelection
              id="lieu"
              name="lieu"
              libelle={mode === 'coachs' ? 'Lieu de la séance' : 'Lieu du rendez-vous'}
              invite="Tous les lieux"
              options={LIEUX_PAR_MODE[mode]}
              defaultValue={criteres.lieu}
            />
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Bouton type="submit">{textes.bouton}</Bouton>
            {criteres.filtree ? (
              <Link
                href={CHEMIN_PAR_MODE[mode]}
                className="flex min-h-11 items-center justify-center px-2 font-semibold underline underline-offset-4"
              >
                Effacer les filtres
              </Link>
            ) : null}
          </div>
        </form>
      </Carte>

      <section aria-labelledby="titre-resultats" className="mt-10">
        {resultat === null ? (
          <div role="alert" className="rounded-carte border-2 border-erreur bg-blanc p-6">
            <h2 id="titre-resultats" className="text-xl font-bold">
              La recherche n&apos;a pas abouti
            </h2>
            <p className="mt-2 text-gris">
              Le service ne répond pas pour le moment. Réessaie dans quelques minutes : tes filtres sont conservés
              dans l&apos;adresse de la page.
            </p>
          </div>
        ) : (
          <>
            <h2 id="titre-resultats" className="titre chiffres text-[clamp(1.4rem,4.6vw,2.25rem)]">
              {titreResultats}
            </h2>

            {criteres.lieu === 'salle_client' ? (
              <p className="mt-4 max-w-3xl border-l-4 border-noir pl-4 text-gris">
                Seuls les coachs qui ont déclaré avoir le droit d&apos;exercer dans la salle de leurs élèves
                apparaissent ici. Vérifie aussi que le règlement de ta salle l&apos;autorise.
              </p>
            ) : null}
            {criteres.villeInconnue && total > 0 ? (
              <p className="mt-4 max-w-3xl text-gris">
                La ville saisie n&apos;a pas été reconnue : ces résultats n&apos;en tiennent pas compte.
              </p>
            ) : null}

            {total === 0 ? (
              <div className="mt-6 max-w-3xl">
                <p className="text-lg">
                  {criteres.filtree
                    ? 'Les professionnels arrivent peu à peu sur Train Time. Élargis ta recherche, ou laisse ton adresse pour être prévenu.'
                    : 'Les premiers professionnels sont en cours de contrôle. Laisse ton adresse pour être prévenu de leur arrivée.'}
                </p>
                {pistes.length > 0 ? (
                  <ul className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    {pistes.map((piste) => (
                      <li key={piste.href}>
                        <Bouton href={piste.href} variante="contour" pleineLargeur>
                          {piste.libelle}
                        </Bouton>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <Bouton href={LIEN_LISTE_ATTENTE}>Rejoindre la liste d&apos;attente</Bouton>
                  <Bouton href={textes.autre.href} variante="contour">
                    {textes.autre.libelle}
                  </Bouton>
                </div>
              </div>
            ) : resultat.coachs.length === 0 ? (
              <div className="mt-6 max-w-3xl">
                <p className="text-lg">Cette page de résultats n&apos;existe pas.</p>
                <Bouton href={adresseRecherche(mode, criteres)} className="mt-5">
                  Revenir à la première page
                </Bouton>
              </div>
            ) : (
              <>
                {resultat.pages > 1 ? (
                  <p className="chiffres mt-2 text-gris">
                    Page {resultat.page} sur {resultat.pages}
                  </p>
                ) : null}
                <ul className="mt-6 grid gap-5 md:grid-cols-2">
                  {resultat.coachs.map((coach) => (
                    <CarteCoach key={coach.id} coach={coach} />
                  ))}
                </ul>
                <Pagination
                  page={resultat.page}
                  pages={resultat.pages}
                  adresse={(page) => adresseRecherche(mode, criteres, { page })}
                />
              </>
            )}
          </>
        )}
      </section>
    </Conteneur>
  )
}

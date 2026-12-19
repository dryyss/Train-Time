import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'

import { BadgesExpliques } from '@/components/recherche/Badges'
import {
  compterAvis,
  estSpecialiste,
  formaterDate,
  formaterDuree,
  formaterNote,
  formaterPrix,
  LIBELLES_LANGUE,
  LIBELLES_LIEU,
  LIBELLES_METIER_COURT,
  LIBELLES_POLITIQUE,
  LIBELLES_PUBLIC,
  type Lieu,
} from '@/components/recherche/libelles'
import { NoteAvis } from '@/components/recherche/NoteAvis'
import { PhotoCoach } from '@/components/recherche/PhotoCoach'
import { expliquerAnnulation } from '@/components/reservation/annulation'
import { grouperParJour, type JourDeCreneaux } from '@/components/reservation/creneaux'
import { JsonLd } from '@/components/seo/JsonLd'
import { BlocNoir, Bouton, Conteneur, Pastille } from '@/components/ui'
import { lireCoachPublic } from '@/lib/recherche'
import { lireReglages } from '@/lib/reglages'
import { creneauxDisponibles } from '@/lib/reservations'

import { filAriane } from '../../_contenu/donnees-structurees'
import { adresseAbsolue, metadonneesPage } from '../../_contenu/site'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** Une seule lecture par requête, partagée entre les métadonnées et la page. */
const lireFiche = cache(async (slug: string) => {
  try {
    return await lireCoachPublic(decodeURIComponent(slug))
  } catch {
    return null
  }
})

/** Nombre de jours montrés sur la fiche. La page de réservation montre tous les créneaux. */
const JOURS_AFFICHES = 5

const DETAILS_LIEU: Record<Lieu, string> = {
  domicile: 'La séance a lieu chez toi.',
  exterieur: 'La séance a lieu dehors : parc, stade ou autre lieu que tu indiques.',
  salle_client:
    'Ce coach a déclaré avoir le droit d’exercer dans la salle de ses élèves. Vérifie aussi que le règlement de ta salle l’autorise.',
  cabinet: 'Le rendez-vous a lieu au cabinet du professionnel. Son adresse t’est donnée après le paiement.',
  visio: 'La séance a lieu à distance, par vidéo.',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const coach = await lireFiche(slug)
  if (!coach) return { title: 'Fiche introuvable', robots: { index: false, follow: false } }

  const metier = LIBELLES_METIER_COURT[coach.metier]
  const description =
    coach.accroche ??
    `${coach.nomAffiche}, ${metier.toLowerCase()}${coach.ville ? ` à ${coach.ville}` : ''}. Réserve une séance en ligne sur Train Time.`
  return {
    ...metadonneesPage({
      titre: `${coach.nomAffiche}, ${metier.toLowerCase()}${coach.ville ? ` à ${coach.ville}` : ''}`,
      description,
      chemin: `/coachs/${coach.slug}`,
    }),
    openGraph: {
      type: 'profile',
      title: `${coach.nomAffiche}, ${metier.toLowerCase()}`,
      description,
      url: `/coachs/${coach.slug}`,
      // Image de partage facultative : la photo du professionnel, quand il en a une.
      ...(coach.photo ? { images: [{ url: coach.photo.url, alt: coach.photo.alt || `Photo de ${coach.nomAffiche}` }] } : {}),
    },
  }
}

function TitreBloc({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="titre text-[clamp(1.35rem,4.4vw,2rem)]">
      {children}
    </h2>
  )
}

/** Fiche publique d'un professionnel vérifié : coach sportif ou spécialiste. Inconnu ou non vérifié : 404. */
export default async function PageFicheCoach({ params, searchParams }: Props) {
  const { slug } = await params
  const coach = await lireFiche(slug)
  if (!coach) notFound()

  const parametres = await searchParams
  const codeBrut = Array.isArray(parametres.code) ? parametres.code[0] : parametres.code
  // Le code du lien personnel du coach suit l'élève jusqu'à la réservation : c'est le serveur qui le vérifie.
  const code = codeBrut && /^[\w-]{1,64}$/.test(codeBrut) ? codeBrut : null
  const lienReserver = (creneau?: string) => {
    const requete = new URLSearchParams()
    if (creneau) requete.set('creneau', creneau)
    if (code) requete.set('code', code)
    const suite = requete.toString()
    return `/reserver/${coach.slug}${suite ? `?${suite}` : ''}`
  }

  const specialiste = estSpecialiste(coach.metier)
  const professionnel = specialiste ? 'le professionnel' : 'le coach'
  const metier = LIBELLES_METIER_COURT[coach.metier]
  const lieux = coach.lieux.filter((lieu) => !specialiste || lieu !== 'salle_client')

  let jours: JourDeCreneaux[] = []
  let reservable = false
  let regle: { totalJusquaHeures: number; partielJusquaHeures: number; partielPourcentage: number } | null = null
  try {
    const [creneaux, reglages] = await Promise.all([creneauxDisponibles(coach.id), lireReglages()])
    if (creneaux.ok) {
      reservable = true
      jours = grouperParJour(creneaux.creneaux)
    }
    regle = reglages.annulation[coach.politiqueAnnulation]
  } catch {
    // Les créneaux et la règle d'annulation manquent : la fiche reste lisible, la réservation les redemandera.
  }
  const prochain = jours[0]?.creneaux[0]
  const prix = coach.tarifSeance !== null ? formaterPrix(coach.tarifSeance) : null
  const duree = coach.dureeSeance !== null ? formaterDuree(coach.dureeSeance) : null

  const donneesStructurees = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: adresseAbsolue(`/coachs/${coach.slug}`),
    name: `${coach.nomAffiche}, ${metier.toLowerCase()}`,
    inLanguage: 'fr-FR',
    // Ni note ni avis dans les données structurées (décision P10).
    mainEntity: {
      '@type': 'Person',
      name: coach.nomAffiche,
      jobTitle: metier,
      ...(coach.accroche ? { description: coach.accroche } : {}),
      ...(coach.photo ? { image: adresseAbsolue(coach.photo.url) } : {}),
      ...(coach.sports.length > 0 ? { knowsAbout: coach.sports.map((sport) => sport.nom) } : {}),
      ...(coach.langues.length > 0 ? { knowsLanguage: coach.langues } : {}),
      ...(coach.ville
        ? {
            address: {
              '@type': 'PostalAddress',
              addressLocality: coach.ville,
              ...(coach.codePostal ? { postalCode: coach.codePostal } : {}),
              addressCountry: 'FR',
            },
          }
        : {}),
    },
  }
  const retour = specialiste
    ? { nom: 'Spécialistes', chemin: '/specialistes' }
    : { nom: 'Coachs', chemin: '/coachs' }

  return (
    <div className="pt-2 sm:pt-4">
      <JsonLd donnees={donneesStructurees} />
      <JsonLd
        donnees={filAriane([
          { nom: 'Accueil', chemin: '/' },
          retour,
          { nom: coach.nomAffiche, chemin: `/coachs/${coach.slug}` },
        ])}
      />
      <Conteneur>
        <nav aria-label="Fil d'Ariane">
          <ol className="flex flex-wrap items-center gap-x-2 text-gris">
            <li>
              <Link href={retour.chemin} className="flex min-h-11 items-center font-semibold text-encre underline underline-offset-4">
                {retour.nom}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="flex min-h-11 items-center wrap-anywhere">
              {coach.nomAffiche}
            </li>
          </ol>
        </nav>

        <div className="mt-1 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start">
          <div className="min-w-0 space-y-10 pb-10">
            <BlocNoir className="relative isolate overflow-hidden lg:px-12 lg:py-12">
              <span aria-hidden="true" className="fond-degrade absolute top-0 bottom-0 left-0 w-1.5" />
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <PhotoCoach nom={coach.nomAffiche} photo={coach.photo} taille={112} surNoir />
                <div className="min-w-0">
                  <Pastille surNoir>{metier}</Pastille>
                  <h1 className="titre mt-4 text-[clamp(1.9rem,7vw,3.5rem)] wrap-anywhere">{coach.nomAffiche}</h1>
                  {coach.accroche ? <p className="mt-4 text-lg text-brume wrap-anywhere">{coach.accroche}</p> : null}
                  <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                    {coach.ville ? (
                      <p>
                        {coach.ville}
                        {coach.codePostal ? <span className="chiffres text-brume"> ({coach.codePostal})</span> : null}
                      </p>
                    ) : null}
                    <NoteAvis noteMoyenne={coach.noteMoyenne} nombreAvis={coach.nombreAvis} surNoir />
                  </div>
                </div>
              </div>
              {prix ? (
                <p className="mt-8 border-t border-gris pt-6 lg:hidden">
                  <span className="titre chiffres text-4xl">{prix}</span>{' '}
                  <span className="text-brume">{duree ? `la séance de ${duree}` : 'la séance'}</span>
                </p>
              ) : null}
            </BlocNoir>

            {specialiste ? (
              <p className="max-w-3xl border-l-4 border-noir pl-4 font-semibold">
                Train Time ne remplace pas un avis médical. En cas d&apos;urgence, appelle le 15 ou le 112.
              </p>
            ) : null}

            <section aria-labelledby="titre-controles" className="space-y-5">
              <TitreBloc id="titre-controles">Ce que Train Time a contrôlé</TitreBloc>
              <BadgesExpliques badges={coach.badges} />
            </section>

            {coach.presentation ? (
              <section aria-labelledby="titre-presentation" className="space-y-4">
                <TitreBloc id="titre-presentation">Présentation</TitreBloc>
                <p className="max-w-3xl whitespace-pre-line wrap-anywhere">{coach.presentation}</p>
              </section>
            ) : null}

            {coach.sports.length > 0 || coach.publics.length > 0 || coach.langues.length > 0 ? (
              <section aria-labelledby="titre-pratique" className="space-y-5">
                <TitreBloc id="titre-pratique">{specialiste ? 'En pratique' : 'Sports et publics'}</TitreBloc>
                <dl className="grid gap-6 sm:grid-cols-3">
                  {coach.sports.length > 0 ? (
                    <div>
                      <dt className="font-semibold text-gris">Sports</dt>
                      <dd className="mt-1">
                        <ul className="space-y-1">
                          {coach.sports.map((sport) => (
                            <li key={sport.id}>{sport.nom}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ) : null}
                  {coach.publics.length > 0 ? (
                    <div>
                      <dt className="font-semibold text-gris">Publics</dt>
                      <dd className="mt-1">
                        <ul className="space-y-1">
                          {coach.publics.map((public_) => (
                            <li key={public_}>{LIBELLES_PUBLIC[public_] ?? public_}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ) : null}
                  {coach.langues.length > 0 ? (
                    <div>
                      <dt className="font-semibold text-gris">Langues parlées</dt>
                      <dd className="mt-1">
                        <ul className="space-y-1">
                          {coach.langues.map((langue) => (
                            <li key={langue}>{LIBELLES_LANGUE[langue] ?? langue}</li>
                          ))}
                        </ul>
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </section>
            ) : null}

            {lieux.length > 0 ? (
              <section aria-labelledby="titre-lieux" className="space-y-5">
                <TitreBloc id="titre-lieux">{specialiste ? 'Lieux du rendez-vous' : 'Lieux de séance'}</TitreBloc>
                <p className="max-w-3xl text-gris">
                  Ces lieux sont ceux que {coach.nomAffiche} a déclarés. Tu choisis parmi eux au moment de réserver.
                </p>
                <ul className="grid gap-4 sm:grid-cols-2">
                  {lieux.map((lieu) => (
                    <li key={lieu} className="rounded-carte border border-trait bg-blanc p-5">
                      <p className="font-semibold">{LIBELLES_LIEU[lieu]}</p>
                      <p className="mt-1 text-gris">
                        {DETAILS_LIEU[lieu]}
                        {lieu === 'domicile' && coach.rayonKm && coach.ville
                          ? ` Déplacement jusqu'à ${coach.rayonKm} km autour de ${coach.ville}.`
                          : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <section aria-labelledby="titre-creneaux" className="space-y-5">
              <TitreBloc id="titre-creneaux">Prochains créneaux libres</TitreBloc>
              {jours.length > 0 ? (
                <>
                  <p className="text-gris">Heure de Paris. Choisis un créneau pour le réserver.</p>
                  <div className="space-y-5">
                    {jours.slice(0, JOURS_AFFICHES).map((jour) => (
                      <div key={jour.cle}>
                        <h3 className="font-semibold first-letter:uppercase">{jour.libelle}</h3>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {jour.creneaux.map((creneau) => (
                            <li key={creneau.debut}>
                              <Link
                                href={lienReserver(creneau.debut)}
                                aria-label={`Réserver ${jour.libelle} à ${creneau.heure}`}
                                className="chiffres flex min-h-11 min-w-20 items-center justify-center rounded-full border border-encre bg-blanc px-4 font-semibold hover:bg-noir hover:text-blanc"
                              >
                                {creneau.heure}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  {jours.length > JOURS_AFFICHES ? (
                    <Bouton href={lienReserver()} variante="contour">
                      Voir tous les créneaux
                    </Bouton>
                  ) : null}
                </>
              ) : (
                <p className="max-w-3xl text-gris">
                  {reservable
                    ? `${coach.nomAffiche} n'a pas de créneau libre dans les prochaines semaines. Reviens un peu plus tard.`
                    : `Les créneaux de ${coach.nomAffiche} ne sont pas disponibles pour le moment. Reviens un peu plus tard.`}
                </p>
              )}
            </section>

            <section aria-labelledby="titre-annulation" className="space-y-4">
              <TitreBloc id="titre-annulation">Annulation</TitreBloc>
              <p className="font-semibold">Politique {LIBELLES_POLITIQUE[coach.politiqueAnnulation].toLowerCase()}</p>
              {regle ? (
                <ul className="max-w-3xl list-disc space-y-1 pl-5">
                  {expliquerAnnulation(regle, professionnel).map((phrase) => (
                    <li key={phrase}>{phrase}</li>
                  ))}
                </ul>
              ) : (
                <p className="max-w-3xl text-gris">Le détail de la règle t&apos;est rappelé avant le paiement.</p>
              )}
            </section>

            <section aria-labelledby="titre-avis" className="space-y-5">
              <TitreBloc id="titre-avis">Avis</TitreBloc>
              {coach.avis.length > 0 && coach.noteMoyenne !== null ? (
                <>
                  <p className="chiffres">
                    <span className="titre text-4xl">{formaterNote(coach.noteMoyenne)}</span>{' '}
                    <span className="text-gris">sur 5, d&apos;après {compterAvis(coach.nombreAvis)}</span>
                  </p>
                  <p className="max-w-3xl text-sm text-gris">
                    Seul un élève qui a payé et suivi une séance avec {coach.nomAffiche} peut laisser un avis. Les avis
                    sont classés du plus récent au plus ancien.
                  </p>
                  <ul className="space-y-4">
                    {coach.avis.map((avis) => (
                      <li key={avis.id} className="rounded-carte border border-trait bg-blanc p-5 sm:p-6">
                        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="titre chiffres text-2xl">
                            {avis.note}
                            <span aria-hidden="true">/5</span>
                            <span className="sr-only"> sur 5</span>
                          </span>
                          <span className="font-semibold">{avis.prenom ?? 'Un élève'}</span>
                        </p>
                        <p className="mt-1 text-sm text-gris">
                          Avis du {formaterDate(avis.publieLe)}, séance du {formaterDate(avis.dateSeance)}
                        </p>
                        {avis.commentaire ? (
                          <p className="mt-3 whitespace-pre-line wrap-anywhere">{avis.commentaire}</p>
                        ) : null}
                        {avis.reponseCoach ? (
                          <div className="mt-4 border-l-4 border-noir pl-4">
                            <p className="text-sm font-semibold">
                              Réponse de {coach.nomAffiche}
                              {avis.reponduLe ? (
                                <span className="font-normal text-gris">, le {formaterDate(avis.reponduLe)}</span>
                              ) : null}
                            </p>
                            <p className="mt-1 whitespace-pre-line wrap-anywhere">{avis.reponseCoach}</p>
                          </div>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="max-w-3xl text-gris">
                  Pas encore d&apos;avis. Seul un élève qui a payé et suivi une séance avec {coach.nomAffiche} peut en
                  laisser un.
                </p>
              )}
            </section>
          </div>

          {/* Ordinateur : bloc collant à droite. */}
          <aside
            aria-label="Réserver"
            className="sticky top-[calc(var(--entete)+1rem)] hidden rounded-carte border border-trait bg-blanc p-6 lg:block"
          >
            {prix ? (
              <p>
                <span className="chiffres block text-4xl font-extrabold tracking-tight">{prix}</span>
                <span className="mt-1 block text-gris">{duree ? `la séance de ${duree}` : 'la séance'}</span>
              </p>
            ) : null}
            <span aria-hidden="true" className="mt-5 block border-t border-trait" />
            {prochain && jours[0] ? (
              <p className="mt-5">
                <span className="block text-sm font-semibold text-gris">Prochain créneau</span>
                <span className="chiffres block first-letter:uppercase">
                  {jours[0].libelle} à {prochain.heure}
                </span>
              </p>
            ) : null}
            <Bouton href={lienReserver()} pleineLargeur className="mt-5">
              Réserver
            </Bouton>
            <p className="mt-4 text-sm text-gris">Tu paies le prix affiché, sans frais ajoutés.</p>
          </aside>
        </div>
      </Conteneur>

      {/* Téléphone : barre toujours visible en bas de la fiche. */}
      <div className="sticky bottom-0 z-20 border-t border-trait bg-blanc pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <Conteneur className="flex items-center justify-between gap-4">
          <p className="min-w-0 leading-tight">
            {prix ? <span className="titre chiffres block text-2xl">{prix}</span> : null}
            <span className="block truncate text-sm text-gris">
              {prochain && jours[0] ? `Dès ${jours[0].libelle} à ${prochain.heure}` : duree ? `Séance de ${duree}` : 'Séance'}
            </span>
          </p>
          <Bouton href={lienReserver()} className="shrink-0">
            Réserver
          </Bouton>
        </Conteneur>
      </div>
    </div>
  )
}

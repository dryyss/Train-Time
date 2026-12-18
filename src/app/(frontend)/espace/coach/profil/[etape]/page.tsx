import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'

import { etatInitial } from '@/components/espace/etat'
import {
  FormulaireDisponibilites,
  FormulaireIdentite,
  FormulaireLieux,
  FormulaireSeances,
} from '@/components/espace/profil/FormulairesProfil'
import {
  CHEMIN_DOSSIER,
  DUREES_SEANCE,
  ETAPES_PROFIL,
  LIBELLES_LANGUE,
  LIBELLES_PUBLIC,
  cheminEtape,
  estEtapeProfil,
  type EtapeProfil,
} from '@/components/espace/profil/etapes'
import { Carte, Conteneur, TitreSection } from '@/components/ui'
import { cx } from '@/components/ui/cx'
import {
  LANGUES_COACH,
  PUBLICS_COACH,
  RAYON_KM_MAX,
  TARIF_SEANCE_MAX_CENTIMES,
  TARIF_SEANCE_MIN_CENTIMES,
} from '@/collections/Coachs'
import { CATEGORIES_SPORT } from '@/collections/Sports'
import { LIBELLES_METIER, METIERS_COACH, lireMonProfilCoach } from '@/lib/coachs'
import { dossierModifiable, exigeRpps } from '@/lib/coachs/regles'
import { exigerCompteConfirme } from '@/lib/comptes'
import { obtenirPayload } from '@/lib/payload'
import { initialiserSports } from '@/lib/sports'
import type { Coach } from '@/payload-types'

type Props = {
  params: Promise<{ etape: string }>
  searchParams: Promise<{ enregistre?: string | string[] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { etape } = await params
  const titre = ETAPES_PROFIL.find((candidate) => candidate.cle === etape)?.titre
  return { title: titre ? `${titre} : mon profil` : 'Mon profil' }
}

const INTRODUCTIONS: Record<EtapeProfil, string> = {
  identite: 'Ce que tes futurs clients liront en premier sur ta fiche.',
  seances: 'Ce que tu proposes, à qui, et à quel prix.',
  lieux: 'Où se passent tes séances. Tu ne proposes que les lieux où tu as le droit d’exercer.',
  disponibilites: 'Les plages de la semaine pendant lesquelles un client peut réserver une séance.',
}

/** « 45 » ou « 45,50 » : le tarif enregistré en centimes, tel qu'on le saisit. */
function tarifSaisi(centimes: number | null | undefined): string {
  if (!centimes) return ''
  return centimes % 100 === 0 ? String(centimes / 100) : (centimes / 100).toFixed(2).replace('.', ',')
}

const identifiant = (relation: string | { id: string }): string =>
  typeof relation === 'string' ? relation : relation.id

/** Sports actifs du catalogue, rangés par famille. Sur une base neuve, le catalogue de départ est créé. */
async function famillesDeSports() {
  const payload = await obtenirPayload()
  const { totalDocs } = await payload.count({ collection: 'sports' })
  if (totalDocs === 0) await initialiserSports()

  const { docs } = await payload.find({
    collection: 'sports',
    where: { and: [{ actif: { equals: true } }, { univers: { equals: 'sport' } }] },
    sort: 'nom',
    limit: 300,
    depth: 0,
    select: { nom: true, categorie: true },
  })
  return CATEGORIES_SPORT.map((categorie) => ({
    titre: categorie.label,
    options: docs
      .filter((sport) => sport.categorie === categorie.value)
      .map((sport) => ({ valeur: sport.id, libelle: sport.nom })),
  })).filter((famille) => famille.options.length > 0)
}

async function formulaire(etape: EtapeProfil, coach: Coach | null, nomPropose: string) {
  if (etape === 'identite') {
    const modifiable = dossierModifiable(coach?.statut)
    return (
      <FormulaireIdentite
        initial={etatInitial({
          metier: coach ? [coach.metier] : [],
          numeroRpps: [coach?.numeroRpps ?? ''],
          nomAffiche: [coach?.nomAffiche ?? nomPropose],
          accroche: [coach?.accroche ?? ''],
          presentation: [coach?.presentation ?? ''],
        })}
        metiers={METIERS_COACH.map((metier) => ({ valeur: metier, libelle: LIBELLES_METIER[metier] }))}
        metierModifiable={modifiable}
        libelleMetier={coach ? LIBELLES_METIER[coach.metier] : null}
        rppsExige={coach ? exigeRpps(coach.metier) : false}
      />
    )
  }
  if (!coach) return null

  if (etape === 'seances') {
    const duree = coach.dureeSeance ?? 60
    const durees = [...new Set([...DUREES_SEANCE, duree])].sort((a, b) => a - b)
    return (
      <FormulaireSeances
        initial={etatInitial({
          sports: (coach.sports ?? []).map(identifiant),
          publics: coach.publics ?? [],
          langues: coach.langues ?? ['fr'],
          tarifSeance: [tarifSaisi(coach.tarifSeance)],
          dureeSeance: [String(duree)],
          politiqueAnnulation: [coach.politiqueAnnulation ?? 'moderee'],
        })}
        famillesSports={await famillesDeSports()}
        sportsAttendus={coach.metier === 'coach_sportif'}
        publics={PUBLICS_COACH.map((valeur) => ({ valeur, libelle: LIBELLES_PUBLIC[valeur] }))}
        langues={LANGUES_COACH.map((valeur) => ({ valeur, libelle: LIBELLES_LANGUE[valeur] }))}
        durees={durees}
        tarifMin={TARIF_SEANCE_MIN_CENTIMES / 100}
        tarifMax={TARIF_SEANCE_MAX_CENTIMES / 100}
      />
    )
  }

  if (etape === 'lieux') {
    return (
      <FormulaireLieux
        initial={etatInitial({
          codeCommune: [coach.codeCommune ?? ''],
          communeTexte: [coach.ville ? `${coach.ville}${coach.codePostal ? ` (${coach.codePostal})` : ''}` : ''],
          lieux: coach.lieux ?? [],
          rayonKm: [coach.rayonKm ? String(coach.rayonKm) : ''],
          precisionsSalle: [coach.precisionsSalle ?? ''],
          adresseCabinet: [coach.adresseCabinet ?? ''],
        })}
        estCoachSportif={coach.metier === 'coach_sportif'}
        rayonMax={RAYON_KM_MAX}
      />
    )
  }

  return (
    <FormulaireDisponibilites
      initial={etatInitial()}
      creneaux={(coach.disponibilites ?? []).map(({ jour, debut, fin }) => ({ jour, debut, fin }))}
    />
  )
}

export default async function PageEtapeProfil({ params, searchParams }: Props) {
  const { etape } = await params
  if (!estEtapeProfil(etape)) notFound()

  const utilisateur = await exigerCompteConfirme(cheminEtape(etape))
  const coach = await lireMonProfilCoach(utilisateur)
  // Un profil suspendu ne se modifie pas : l'état du dossier l'explique.
  if (coach?.statut === 'suspendu') redirect(CHEMIN_DOSSIER)
  // Le profil se crée à la première étape : les suivantes en ont besoin.
  if (!coach && etape !== 'identite') redirect(cheminEtape('identite'))

  const { enregistre } = await searchParams
  const numero = ETAPES_PROFIL.findIndex((candidate) => candidate.cle === etape) + 1
  const titre = ETAPES_PROFIL[numero - 1]?.titre ?? 'Mon profil'
  const nomPropose = [utilisateur.prenom, utilisateur.nom].filter(Boolean).join(' ')

  return (
    <Conteneur className="max-w-3xl py-10 sm:py-14">
      <TitreSection
        niveau="h1"
        surtitre={`Mon profil professionnel, étape ${numero} sur ${ETAPES_PROFIL.length}`}
        titre={titre}
        intro={INTRODUCTIONS[etape]}
      />

      <nav aria-label="Étapes du profil" className="mt-6">
        <ol className="flex flex-wrap gap-2">
          {ETAPES_PROFIL.map((candidate, index) => {
            const courante = candidate.cle === etape
            const accessible = Boolean(coach) || candidate.cle === 'identite'
            const classes = cx(
              'chiffres flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold',
              courante ? 'border-noir bg-noir text-blanc' : 'border-trait bg-blanc',
              !courante && !accessible && 'text-gris',
            )
            return (
              <li key={candidate.cle}>
                {accessible ? (
                  <Link
                    href={cheminEtape(candidate.cle)}
                    aria-current={courante ? 'step' : undefined}
                    className={cx(classes, !courante && 'hover:border-noir')}
                  >
                    <span aria-hidden="true">{index + 1}</span>
                    {candidate.titre}
                  </Link>
                ) : (
                  <span className={classes}>
                    <span aria-hidden="true">{index + 1}</span>
                    {candidate.titre}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </nav>

      {enregistre ? (
        <p role="status" className="mt-6 rounded-xl border-2 border-succes bg-blanc px-4 py-3 font-semibold text-succes">
          C&apos;est enregistré. Passe à la suite quand tu veux.
        </p>
      ) : null}

      {!coach ? (
        <p className="mt-6 text-gris">
          Ton profil reste un brouillon tant que tu ne l&apos;as pas envoyé en vérification. Personne ne le voit
          avant le contrôle de tes justificatifs.
        </p>
      ) : null}

      <Carte className="mt-6">{await formulaire(etape, coach, nomPropose)}</Carte>
    </Conteneur>
  )
}

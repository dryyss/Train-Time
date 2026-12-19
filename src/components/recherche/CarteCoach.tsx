import Image from 'next/image'

import { Bouton, Carte } from '@/components/ui'
import type { CoachTrouve } from '@/lib/recherche'

import { Badges } from './Badges'
import { formaterDistance, formaterDuree, formaterPrix, LIBELLES_LIEU, LIBELLES_METIER_COURT } from './libelles'
import { NoteAvis } from './NoteAvis'
import { PhotoCoach } from './PhotoCoach'

/** Carte d'un professionnel dans la liste de résultats. */
export function CarteCoach({ coach }: { coach: CoachTrouve }) {
  const sportif = coach.metier === 'coach_sportif'
  const lieux = coach.lieux.filter((lieu) => sportif || lieu !== 'salle_client')
  return (
    <Carte balise="li" className="group flex min-w-0 flex-col gap-5 overflow-hidden transition-colors hover:border-orange">
      {coach.photo ? (
        <div className="relative -mx-6 -mt-6 aspect-[1.32] overflow-hidden bg-fond sm:-mx-7 sm:-mt-7">
          <Image
            src={coach.photo.url}
            alt={coach.photo.alt || `Photo de ${coach.nomAffiche}`}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
            className="object-cover object-[center_35%] transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
        </div>
      ) : null}
      <div className="flex items-start gap-4">
        {!coach.photo ? <PhotoCoach nom={coach.nomAffiche} photo={null} taille={56} /> : null}
        <div className="min-w-0">
          <h3 className="text-xl leading-tight font-bold wrap-anywhere">{coach.nomAffiche}</h3>
          <p className="mt-1 text-sm font-semibold text-gris">
            {sportif && coach.sports.length > 0
              ? coach.sports.map((sport) => sport.nom).join(', ')
              : LIBELLES_METIER_COURT[coach.metier]}
          </p>
          <NoteAvis noteMoyenne={coach.noteMoyenne} nombreAvis={coach.nombreAvis} className="mt-1 text-sm" />
        </div>
      </div>

      {coach.accroche ? <p className="wrap-anywhere">{coach.accroche}</p> : null}

      <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-1">
        {coach.ville ? (
          <div>
            <dt className="font-semibold text-gris">Ville</dt>
            <dd>
              {coach.ville}
              {coach.distanceKm !== null ? (
                <span className="chiffres text-gris"> ({formaterDistance(coach.distanceKm)})</span>
              ) : null}
            </dd>
          </div>
        ) : null}
        {lieux.length > 0 ? (
          <div>
            <dt className="font-semibold text-gris">Lieux</dt>
            <dd>{lieux.map((lieu) => LIBELLES_LIEU[lieu]).join(', ')}</dd>
          </div>
        ) : null}
      </dl>

      <Badges badges={coach.badges} />

      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-trait pt-5">
        {coach.tarifSeance !== null ? (
          <p>
            <span className="chiffres block text-2xl font-extrabold tracking-tight">{formaterPrix(coach.tarifSeance)}</span>
            <span className="text-sm text-gris">
              {coach.dureeSeance !== null ? `la séance de ${formaterDuree(coach.dureeSeance)}` : 'la séance'}
            </span>
          </p>
        ) : (
          <p className="text-sm text-gris">Prix à venir</p>
        )}
        <Bouton href={`/coachs/${coach.slug}`} variante="noir" aria-label={`Voir la fiche de ${coach.nomAffiche}`}>
          Voir la fiche
        </Bouton>
      </div>
    </Carte>
  )
}

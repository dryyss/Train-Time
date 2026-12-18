import Link from 'next/link'
import type { ReactNode } from 'react'

import { filAriane } from '@/app/(frontend)/_contenu/donnees-structurees'
import { JsonLd } from '@/components/seo/JsonLd'
import { BlocNoir, Conteneur, Pastille } from '@/components/ui'
import { cx } from '@/components/ui/cx'

export type Repere = {
  /** Chiffre, heure ou date, mis en scène en grand. */
  chiffre: string
  libelle: string
}

type Props = {
  /** Nom de la page dans le fil d'Ariane. */
  nom: string
  /** Chemin de la page : `/comment-ca-marche`. */
  chemin: string
  /** État du service ou du projet, dans une pastille. */
  etat?: string
  /** Contenu du seul `h1` de la page. */
  titre: ReactNode
  intro: ReactNode
  /** Boutons d'action. */
  actions?: ReactNode
  /** Repères chiffrés sous l'introduction (2 à 4). */
  reperes?: readonly Repere[]
}

const COLONNES: Record<number, string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

/** Haut d'une page de contenu : fil d'Ariane, puis grand bloc noir avec le titre principal. */
export function EnTetePage({ nom, chemin, etat = "Le service n'est pas encore ouvert", titre, intro, actions, reperes }: Props) {
  return (
    <section aria-labelledby="titre-page" className="pb-8 sm:pb-12">
      <JsonLd
        donnees={filAriane([
          { nom: 'Accueil', chemin: '/' },
          { nom, chemin },
        ])}
      />
      <Conteneur>
        <nav aria-label="Fil d'Ariane">
          <ol className="flex flex-wrap items-center gap-x-2 text-gris">
            <li>
              <Link
                href="/"
                className="flex min-h-11 items-center font-semibold text-encre underline underline-offset-4"
              >
                Accueil
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="flex min-h-11 items-center">
              {nom}
            </li>
          </ol>
        </nav>
        <BlocNoir className="mt-1">
          <Pastille surNoir>{etat}</Pastille>
          <h1 id="titre-page" className="titre mt-6 max-w-4xl text-[clamp(2rem,7.4vw,4.75rem)] wrap-anywhere">
            {titre}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-brume">{intro}</p>
          {actions ? <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div> : null}
          {reperes && reperes.length > 0 ? (
            <dl className={cx('mt-10 grid gap-6 border-t border-gris pt-8 lg:mt-14', COLONNES[reperes.length])}>
              {reperes.map((repere) => (
                <div key={repere.chiffre + repere.libelle}>
                  <dt className="titre chiffres text-[clamp(1.75rem,5vw,2.75rem)]">{repere.chiffre}</dt>
                  <dd className="mt-2 text-brume">{repere.libelle}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </BlocNoir>
      </Conteneur>
    </section>
  )
}

import { Carte } from '@/components/ui'
import { cx } from '@/components/ui/cx'

export type Etape = {
  titre: string
  texte: string
  /** Précisions courtes, en liste. */
  points?: readonly string[]
  /** Créneaux d'exemple, purement décoratifs : aucune disponibilité réelle n'est affichée. */
  creneaux?: readonly string[]
}

type Props = {
  etapes: readonly Etape[]
  /** Sur un bloc noir : grands chiffres au dégradé. */
  surNoir?: boolean
  /** Nombre de colonnes sur grand écran. */
  colonnes?: 2 | 3 | 4
  className?: string
}

const COLONNES: Record<2 | 3 | 4, string> = {
  2: 'md:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

/** Suite d'étapes numérotées : le temps comme fil conducteur, avec de grands chiffres. */
export function Etapes({ etapes, surNoir = false, colonnes = 2, className }: Props) {
  return (
    <ol className={cx('grid gap-5', COLONNES[colonnes], className)}>
      {etapes.map((etape, index) => (
        <Carte key={etape.titre} balise="li" surNoir={surNoir} className="flex flex-col">
          <span
            aria-hidden="true"
            className={cx(
              'titre chiffres block w-fit',
              surNoir ? 'texte-degrade text-6xl sm:text-7xl' : 'text-5xl text-encre sm:text-6xl',
            )}
          >
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3
            className={cx(
              'titre mt-4 text-xl wrap-anywhere sm:text-2xl',
              // Trois ou quatre colonnes : cartes étroites entre 1024 et 1280 px.
              colonnes > 2 && 'lg:text-xl xl:text-2xl',
            )}
          >
            {etape.titre}
          </h3>
          <p className={cx('mt-3', surNoir ? 'text-brume' : 'text-gris')}>{etape.texte}</p>
          {etape.points ? (
            <ul className={cx('mt-4 space-y-2', surNoir ? 'text-brume' : 'text-gris')}>
              {etape.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span aria-hidden="true" className="fond-degrade mt-2.5 h-1.5 w-4 shrink-0 rounded-full" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {etape.creneaux ? (
            <div aria-hidden="true" className="mt-auto pt-5">
              <ul className="chiffres flex flex-wrap gap-2 text-sm font-semibold">
                {etape.creneaux.map((creneau, position) => (
                  <li
                    key={creneau}
                    className={
                      position === 2
                        ? 'rounded-full border-2 border-noir bg-noir px-3 py-1 text-blanc'
                        : 'rounded-full border-2 border-trait px-3 py-1 text-gris'
                    }
                  >
                    {creneau}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-gris">Exemple d&apos;affichage, pas de vrais créneaux.</p>
            </div>
          ) : null}
        </Carte>
      ))}
    </ol>
  )
}

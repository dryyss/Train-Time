import Link from 'next/link'
import type { ReactNode } from 'react'

import { Conteneur, TitreSection } from '@/components/ui'

/**
 * Affichage des brouillons juridiques (docs/juridique/).
 * Dans les textes : `[À COMPLÉTER : ...]` et `[À CONFIRMER ...]` restent visibles et sont surlignés,
 * `**gras**` et `[libellé](adresse)` sont reconnus.
 */

export type BlocJuridique =
  | { type: 'p'; texte: string }
  | { type: 'liste'; elements: readonly string[] }
  | { type: 'tableau'; entetes: readonly string[]; lignes: ReadonlyArray<readonly string[]> }
  | { type: 'h3'; texte: string }

export type SectionJuridique = { titre: string; blocs: readonly BlocJuridique[] }

const MOTIF = /(\[[^\]]+\]\([^)]+\)|\[À (?:COMPLÉTER|CONFIRMER)[^\]]*\]|\*\*[^*]+\*\*)/g

function Texte({ texte }: { texte: string }): ReactNode {
  return texte.split(MOTIF).map((morceau, index) => {
    const lien = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(morceau)
    if (lien?.[1] && lien[2]) {
      const classes = 'font-semibold underline underline-offset-4'
      return lien[2].startsWith('/') ? (
        <Link key={index} href={lien[2]} className={classes}>
          {lien[1]}
        </Link>
      ) : (
        <a key={index} href={lien[2]} className={classes} rel="noopener noreferrer">
          {lien[1]}
        </a>
      )
    }
    if (morceau.startsWith('[À ')) {
      return (
        <mark key={index} className="rounded bg-trait px-1 font-semibold text-encre">
          {morceau}
        </mark>
      )
    }
    if (morceau.startsWith('**')) return <strong key={index}>{morceau.slice(2, -2)}</strong>
    return morceau
  })
}

function Bloc({ bloc }: { bloc: BlocJuridique }) {
  switch (bloc.type) {
    case 'p':
      return (
        <p>
          <Texte texte={bloc.texte} />
        </p>
      )
    case 'h3':
      return <h3 className="pt-2 text-lg font-bold">{bloc.texte}</h3>
    case 'liste':
      return (
        <ul className="list-disc space-y-1.5 pl-6">
          {bloc.elements.map((element) => (
            <li key={element}>
              <Texte texte={element} />
            </li>
          ))}
        </ul>
      )
    case 'tableau':
      return (
        // Tableau large : il défile dans son cadre, au clavier aussi, sans élargir la page.
        <div
          role="region"
          aria-label="Tableau"
          tabIndex={0}
          className="overflow-x-auto rounded-xl border border-trait bg-blanc"
        >
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead>
              <tr>
                {bloc.entetes.map((entete) => (
                  <th key={entete} scope="col" className="border-b border-encre px-4 py-3 font-bold">
                    {entete}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bloc.lignes.map((ligne) => (
                <tr key={ligne.join('|')} className="border-b border-trait last:border-b-0">
                  {ligne.map((cellule, index) => (
                    <td key={index} className="px-4 py-3 align-top">
                      <Texte texte={cellule} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
  }
}

type Props = {
  titre: string
  version: string
  sections: readonly SectionJuridique[]
}

export function TexteJuridique({ titre, version, sections }: Props) {
  return (
    <Conteneur className="max-w-4xl py-8 sm:py-12">
      <p
        role="note"
        data-testid="bandeau-brouillon"
        className="rounded-carte border-2 border-erreur bg-blanc px-5 py-4 text-lg font-bold text-erreur"
      >
        Brouillon à valider par un avocat. Ce texte n&apos;a aucune valeur juridique en l&apos;état.
      </p>
      <TitreSection niveau="h1" titre={titre} className="mt-8" />
      <p className="mt-5 text-gris">{version}</p>
      <div className="mt-8 space-y-10">
        {sections.map((section) => (
          <section key={section.titre} className="space-y-4">
            <h2 className="titre text-[clamp(1.25rem,4.4vw,1.75rem)]">{section.titre}</h2>
            {section.blocs.map((bloc, index) => (
              <Bloc key={index} bloc={bloc} />
            ))}
          </section>
        ))}
      </div>
    </Conteneur>
  )
}

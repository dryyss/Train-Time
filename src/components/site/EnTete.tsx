import Link from 'next/link'

import { Bouton, Conteneur, Logo } from '@/components/ui'

import { LIENS_EN_TETE, lienCompte } from './navigation'

const CLASSES_LIEN =
  'flex min-h-11 items-center px-2.5 text-sm font-semibold whitespace-nowrap text-blanc/80 underline-offset-4 hover:text-blanc hover:underline'

/**
 * En-tête du site public : une seule ligne, logo, liens, compte, appel à l'action. Sans JavaScript.
 * Le lien du compte dépend de la session : « Mon espace » si la personne est connectée, « Connexion » sinon.
 */
export async function EnTete() {
  const compte = await lienCompte()

  return (
    <header className="sticky top-0 z-30 h-[var(--entete)] border-b border-white/10 bg-noir/75 text-blanc backdrop-blur-xl">
      <Conteneur className="flex h-full items-center gap-2 sm:gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Train Time, accueil">
          <Logo variante="symbole" hauteur={36} alt="" prioritaire />
          <span className="titre hidden text-lg xl:inline" aria-hidden="true">
            Train Time
          </span>
        </Link>
        <nav
          aria-label="Navigation principale"
          className="min-w-0 flex-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex w-max items-center">
            {LIENS_EN_TETE.map((lien) => (
              <li key={lien.href}>
                <Link href={lien.href} className={CLASSES_LIEN}>
                  {lien.libelle}
                </Link>
              </li>
            ))}
            <li>
              <Link href={compte.href} className={`${CLASSES_LIEN} text-blanc`} data-testid="lien-compte">
                {compte.libelle}
              </Link>
            </li>
          </ul>
        </nav>
        <Bouton href="/#liste-attente" variante="blanc" className="shrink-0 px-3.5 text-sm sm:px-5">
          <span className="lg:hidden">M&apos;inscrire</span>
          <span className="hidden lg:inline">Rejoindre la liste d&apos;attente</span>
        </Bouton>
      </Conteneur>
    </header>
  )
}

import Link from 'next/link'

import { Logo } from '@/components/ui'
import { Fleche } from '@/components/ui/Fleche'

import { MenuSite } from './MenuSite'
import { LIENS_EN_TETE, lienCompte } from './navigation'

const CLASSES_LIEN =
  'flex min-h-11 items-center text-base font-semibold whitespace-nowrap transition-colors hover:text-orange min-[1180px]:text-sm'

/**
 * En-tête du site public : une seule ligne, logo, liens, compte, appel à l'action. Sans JavaScript.
 * Le lien du compte dépend de la session : « Mon espace » si la personne est connectée, « Connexion » sinon.
 */
export async function EnTete() {
  const compte = await lienCompte()

  return (
    <header className="entete-site sticky top-0 z-30 h-[var(--entete)] bg-noir text-blanc">
      <div className="site-large flex h-full items-center justify-between gap-1 sm:gap-4">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-1.5 sm:gap-2.5" aria-label="Train Time, accueil">
          <Logo variante="studio" hauteur={32} alt="" prioritaire className="w-8 sm:w-12" />
          <span className="titre text-lg whitespace-nowrap sm:text-[clamp(25px,2vw,34px)]">Train Time</span>
        </Link>
        <MenuSite>
          {LIENS_EN_TETE.map((lien) => (
            <li key={lien.href}>
              <Link href={lien.href} className={CLASSES_LIEN}>{lien.libelle}</Link>
            </li>
          ))}
          <li>
            <Link href={compte.href} className={CLASSES_LIEN} data-testid="lien-compte">{compte.libelle}</Link>
          </li>
        </MenuSite>
        <Link href="/#liste-attente" className="ml-auto flex min-h-11 items-center gap-1 rounded-full bg-blanc px-3 text-xs font-bold text-noir hover:bg-orange sm:gap-2 sm:px-5 sm:text-sm min-[1180px]:ml-0">
          M&apos;inscrire <Fleche />
        </Link>
      </div>
    </header>
  )
}

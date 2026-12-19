import Link from 'next/link'

import { Logo } from '@/components/ui'

import { GROUPES_PIED_DE_PAGE, lienCompte } from './navigation'

const CLASSES_LIEN = 'flex min-h-11 items-center text-sm text-brume transition-colors hover:text-orange'

export async function PiedDePage() {
  const compte = await lienCompte()

  return (
    <footer className="mt-8 bg-noir py-12 text-blanc">
      <div className="site-large">
        <div className="mb-8 flex items-center gap-3 border-b border-white/20 pb-8">
          <Logo variante="studio" hauteur={32} alt="" />
          <span className="titre text-3xl">Train Time</span>
        </div>
        <nav aria-label="Pied de page" className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-5">
          {GROUPES_PIED_DE_PAGE.map((groupe) => (
            <div key={groupe.titre}>
              <p className="text-sm font-semibold tracking-wide text-brume uppercase">{groupe.titre}</p>
              <ul className="mt-2">
                {groupe.liens.map((lien) => (
                  <li key={lien.href}>
                    <Link href={lien.href} className={CLASSES_LIEN}>
                      {lien.libelle}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="text-sm font-semibold tracking-wide text-brume uppercase">Compte</p>
            <ul className="mt-2">
              <li>
                <Link href={compte.href} className={CLASSES_LIEN}>
                  {compte.libelle}
                </Link>
              </li>
              <li>
                <Link href="/#liste-attente" className={CLASSES_LIEN}>
                  Liste d&apos;attente
                </Link>
              </li>
            </ul>
          </div>
        </nav>
        <div className="mt-10 flex items-center gap-4 border-t border-gris pt-8">
          <p className="text-sm text-brume">
            <span className="font-semibold text-blanc">Train Time.</span> Site en préparation. Ouverture prévue en
            Île-de-France en 2027.
          </p>
        </div>
      </div>
    </footer>
  )
}

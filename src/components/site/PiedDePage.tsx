import Link from 'next/link'

import { Conteneur, Logo } from '@/components/ui'

const LIENS = [
  { href: '/questions-frequentes', libelle: 'Questions fréquentes' },
  { href: '/mentions-legales', libelle: 'Mentions légales' },
  { href: '/confidentialite', libelle: 'Confidentialité' },
] as const

export function PiedDePage() {
  return (
    <footer className="mt-8 bg-noir py-10 text-blanc">
      <Conteneur className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Logo variante="symbole" hauteur={40} alt="" />
          <p className="text-brume">
            <span className="font-semibold text-blanc">Train Time.</span> Site en préparation. Ouverture prévue en
            Île-de-France en 2027.
          </p>
        </div>
        <nav aria-label="Informations">
          <ul className="-mx-2 flex flex-wrap gap-x-2">
            {LIENS.map((lien) => (
              <li key={lien.href}>
                <Link
                  href={lien.href}
                  className="flex min-h-11 items-center px-2 font-semibold text-blanc underline underline-offset-4"
                >
                  {lien.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Conteneur>
    </footer>
  )
}

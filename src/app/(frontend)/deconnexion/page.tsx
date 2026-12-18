import type { Metadata } from 'next'

import { Bouton, Carte, Conteneur, TitreSection } from '@/components/ui'
import { lireSession } from '@/lib/auth'

import { seDeconnecter } from './actions'

export const metadata: Metadata = {
  title: 'Déconnexion',
  robots: { index: false, follow: false },
}

/** Ouvrir cette page ne déconnecte pas : la déconnexion part du bouton (formulaire en POST). */
export default async function PageDeconnexion() {
  const session = await lireSession()

  return (
    <Conteneur className="max-w-3xl py-10 sm:py-16">
      <TitreSection niveau="h1" titre="Déconnexion" />
      <Carte className="mt-8">
        {session ? (
          <>
            <p className="text-lg">Tu es connecté. Veux-tu fermer ta session sur cet appareil ?</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <form action={seDeconnecter}>
                <Bouton type="submit" pleineLargeur>
                  Me déconnecter
                </Bouton>
              </form>
              <Bouton href="/espace" variante="contour">
                Rester connecté
              </Bouton>
            </div>
          </>
        ) : (
          <>
            <p className="text-lg">Tu n&apos;es pas connecté.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Bouton href="/connexion">Me connecter</Bouton>
              <Bouton href="/" variante="contour">
                Revenir à l&apos;accueil
              </Bouton>
            </div>
          </>
        )}
      </Carte>
    </Conteneur>
  )
}

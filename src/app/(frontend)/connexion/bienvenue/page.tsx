import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FormulaireBienvenue } from '@/components/espace/FormulaireBienvenue'
import { etatInitial } from '@/components/espace/etat'
import { Carte, Conteneur, TitreSection } from '@/components/ui'
import { exigerUtilisateur } from '@/lib/auth'
import { CHEMIN_BIENVENUE, compteAConfirmer } from '@/lib/comptes'

/** Page protégée : toujours rendue à la demande, jamais préparée à la compilation, même sans fournisseur de connexion. */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Bienvenue',
  robots: { index: false, follow: false },
}

/** Première connexion : tant que la majorité et les conditions ne sont pas confirmées, tout `/espace` renvoie ici. */
export default async function PageBienvenue() {
  const utilisateur = await exigerUtilisateur(CHEMIN_BIENVENUE)
  if (!compteAConfirmer(utilisateur)) redirect('/espace')

  return (
    <Conteneur className="max-w-3xl py-10 sm:py-16">
      <TitreSection
        niveau="h1"
        surtitre="Première connexion"
        titre="Bienvenue"
        intro="Encore une minute avant d'ouvrir ton espace : dis-nous qui tu es et confirme deux points."
      />
      <Carte className="mt-8">
        <FormulaireBienvenue
          email={utilisateur.email}
          initial={etatInitial({
            prenom: [utilisateur.prenom ?? ''],
            nom: [utilisateur.nom ?? ''],
            profil: utilisateur.roles.includes('coach') ? ['coach'] : [],
          })}
        />
      </Carte>
    </Conteneur>
  )
}

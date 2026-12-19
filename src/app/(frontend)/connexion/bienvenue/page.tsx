import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { FormulaireBienvenue } from '@/components/espace/FormulaireBienvenue'
import { etatInitial } from '@/components/espace/etat'
import { Carte, Conteneur, TitreSection } from '@/components/ui'
import { exigerUtilisateur } from '@/lib/auth'
import { compteAConfirmer, destinationApresBienvenue, lienBienvenue } from '@/lib/comptes'

/** Page protégée : toujours rendue à la demande, jamais préparée à la compilation, même sans fournisseur de connexion. */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Bienvenue',
  robots: { index: false, follow: false },
}

/** Première connexion : tant que la majorité et les conditions ne sont pas confirmées, tout `/espace` renvoie ici. */
export default async function PageBienvenue({
  searchParams,
}: {
  searchParams: Promise<{ retour?: string | string[] }>
}) {
  const { retour: demande } = await searchParams
  // Page à rouvrir une fois le compte confirmé (une réservation en cours, par exemple). Chemin interne seulement.
  const retour = destinationApresBienvenue(typeof demande === 'string' ? demande : null)
  const utilisateur = await exigerUtilisateur(lienBienvenue(retour))
  if (!compteAConfirmer(utilisateur)) redirect(retour)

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
          retour={retour}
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

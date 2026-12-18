import type { Metadata } from 'next'

import { TexteJuridique } from '@/components/juridique/TexteJuridique'

import { SECTIONS_CONFIDENTIALITE, VERSION_CONFIDENTIALITE } from '../_contenu/confidentialite'
import { metadonneesPage } from '../_contenu/site'

// Décision P09 : les brouillons juridiques ne sont jamais indexés.
export const metadata: Metadata = metadonneesPage({
  titre: 'Politique de confidentialité',
  description:
    "Ce que Train Time fait des informations de la liste d'attente, et tes droits sur tes données. Brouillon en cours de validation.",
  chemin: '/confidentialite',
  jamaisIndexee: true,
})

export default function Confidentialite() {
  return (
    <TexteJuridique
      titre="Politique de confidentialité"
      version={VERSION_CONFIDENTIALITE}
      sections={SECTIONS_CONFIDENTIALITE}
    />
  )
}

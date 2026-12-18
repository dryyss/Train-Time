'use client'

import { Bouton } from '@/components/ui'

/** Ouvre la fenêtre d'impression du navigateur (impression papier ou enregistrement en PDF). */
export function BoutonImprimer() {
  return <Bouton onClick={() => window.print()}>Imprimer le reçu</Bouton>
}

'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Panneau ouvert par un lien de la page (confirmation d'annulation, signalement). Au montage, le focus
 * passe sur son titre : la personne au clavier ou au lecteur d'écran arrive tout de suite au bon endroit.
 */
export function PanneauAction({ titre, children }: { titre: string; children: ReactNode }) {
  const reference = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    reference.current?.focus()
    reference.current?.scrollIntoView({ block: 'center' })
  }, [])

  return (
    <section aria-labelledby="titre-action" className="rounded-carte border-2 border-noir bg-blanc p-6">
      <h2 id="titre-action" ref={reference} tabIndex={-1} className="titre text-xl outline-none sm:text-2xl">
        {titre}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

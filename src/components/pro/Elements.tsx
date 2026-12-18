import Link from 'next/link'
import type { ReactNode } from 'react'

import { Bouton, Carte, Pastille } from '@/components/ui'
import { cx } from '@/components/ui/cx'
import { formaterHeure } from '@/lib/creneaux'
import type { ReservationCoach } from '@/lib/reservations/types'

import { etatAffiche, formaterEuros, libelleEtat, libelleLieu, prenomClient } from './format'

/** Montant en euros, chiffres alignés. `centimes` vient toujours de la base, jamais d'une valeur écrite ici. */
export function Montant({ centimes, className }: { centimes: number; className?: string }) {
  return <span className={cx('chiffres whitespace-nowrap', className)}>{formaterEuros(centimes)}</span>
}

type PropsEtatVide = {
  titre: string
  children: ReactNode
  /** Ce que la personne peut faire maintenant. */
  action?: { href: string; libelle: string }
}

/** État vide : dit ce qui manque et quoi faire. */
export function EtatVide({ titre, children, action }: PropsEtatVide) {
  return (
    <Carte className="border-dashed">
      <p className="text-lg font-semibold">{titre}</p>
      <div className="mt-2 max-w-2xl space-y-2 text-gris">{children}</div>
      {action ? (
        <Bouton href={action.href} variante="contour" className="mt-5">
          {action.libelle}
        </Bouton>
      ) : null}
    </Carte>
  )
}

/** Message de retour d'une action : confirmation (vert) ou erreur (rouge). */
export function Message({ type, children }: { type: 'succes' | 'erreur'; children: ReactNode }) {
  return (
    <p
      role={type === 'erreur' ? 'alert' : 'status'}
      className={cx(
        'rounded-xl border-2 bg-blanc px-4 py-3 font-semibold',
        type === 'erreur' ? 'border-erreur text-erreur' : 'border-succes text-succes',
      )}
    >
      {children}
    </p>
  )
}

/** Lien de texte, souligné, avec une zone de 44 px. */
export function LienTexte({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cx('inline-flex min-h-11 items-center font-semibold text-encre underline underline-offset-4', className)}
    >
      {children}
    </Link>
  )
}

type PropsLigne = {
  reservation: ReservationCoach
  maintenant: Date
  /** Balise du conteneur : `li` dans une liste. */
  balise?: 'li' | 'div'
}

/**
 * Une réservation dans une liste : l'heure en grand, le client, le lieu, l'état.
 * Toute la carte mène au détail (le lien du prénom est étendu à la carte).
 */
export function LigneSeance({ reservation, maintenant, balise = 'li' }: PropsLigne) {
  const etat = etatAffiche(reservation, maintenant)
  const inactive = etat === 'non_payee' || etat === 'annulee_client' || etat === 'annulee_pro'
  return (
    <Carte
      balise={balise}
      className="relative flex flex-wrap items-center gap-x-5 gap-y-3 p-4 hover:border-encre has-[a:focus-visible]:border-encre sm:p-5"
    >
      <p className={cx('titre chiffres text-3xl sm:text-4xl', inactive && 'text-gris')}>
        <time dateTime={reservation.debut}>{formaterHeure(reservation.debut)}</time>
      </p>
      <div className="min-w-0 flex-1 basis-40">
        <p className="font-semibold wrap-anywhere">
          <Link
            href={`/espace/pro/seances/${reservation.id}`}
            className="after:absolute after:inset-0 after:rounded-carte"
          >
            {prenomClient(reservation)}
            <span className="sr-only">, voir le détail</span>
          </Link>
        </p>
        <p className="text-sm text-gris">
          <span className="chiffres">jusqu&apos;à {formaterHeure(reservation.fin)}</span>
          {reservation.sport ? `, ${reservation.sport.nom}` : ''}
          {`, ${libelleLieu(reservation.lieu).toLowerCase()}`}
        </p>
      </div>
      <Pastille className="shrink-0">{libelleEtat(etat)}</Pastille>
    </Carte>
  )
}

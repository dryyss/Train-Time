'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

import { Bouton } from '@/components/ui'
import { Fleche } from '@/components/ui/Fleche'

import styles from './Promesse.module.css'

const PHOTOS = [
  { nom: 'course', sport: 'Course à pied' },
  { nom: 'ring', sport: 'Boxe' },
  { nom: 'court', sport: 'Tennis' },
] as const

export function Promesse() {
  const [index, choisir] = useState(0)
  const photo = PHOTOS[index] ?? PHOTOS[0]

  return (
    <section aria-labelledby="titre-promesse" className={styles.hero}>
      <Image
        key={photo.nom}
        src={`/photos/studio/${photo.nom}.webp`}
        alt=""
        fill
        priority={index === 0}
        unoptimized
        className={styles.photo}
      />
      <div className={`site-large ${styles.contenu}`}>
        <div className={`entree ${styles.texte}`}>
          <div className={styles.repere}>
            <span className="size-2 rounded-full bg-orange shadow-[0_0_0_5px_#ff64211f]" />
            <time dateTime="2027-06">Bêta en juin 2027</time>
            <span aria-hidden="true" className="h-3 w-px rotate-20 bg-white/50" /> Île-de-France
          </div>
          <h1 id="titre-promesse" className={`titre ${styles.titre}`}>
            Ton coach. <br />
            <span className="texte-degrade">Ton rythme.</span>
          </h1>
          <p>
            Trouve un coach sportif vérifié et réserve ta séance<br className="hidden sm:block" /> au bon créneau, au bon endroit.
          </p>
          <div className={styles.actions}>
            <Bouton href="#liste-attente">
              Rejoindre la liste d&apos;attente <Fleche />
            </Bouton>
            <Bouton href="/devenir-coach" variante="contour">Je suis coach</Bouton>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="#sports" className={`${styles.repere} min-h-11 hover:text-orange`}>
            <Fleche direction="bas" /> Découvrir
          </Link>
          <div role="group" aria-label="Photos des disciplines" className="flex items-center gap-2.5">
            <span aria-live="polite" aria-atomic="true" className="chiffres flex items-center gap-2 text-xs font-bold sm:mr-3 sm:gap-4">
              <span className="sr-only">{photo.sport}</span>
              0{index + 1}
              <span className="h-0.5 w-10 bg-white/30 sm:w-[7vw]">
                <span className="block h-full bg-orange transition-[width] duration-500" style={{ width: `${100 * (index + 1) / PHOTOS.length}%` }} />
              </span>
              <span className="text-white/75">0{PHOTOS.length}</span>
            </span>
            {([-1, 1] as const).map((sens) => (
              <button
                key={sens}
                type="button"
                aria-label={sens === 1 ? 'Sport suivant' : 'Sport précédent'}
                onClick={() => choisir((actuel) => (actuel + sens + PHOTOS.length) % PHOTOS.length)}
                className="grid size-11 place-items-center rounded-full border border-white/45 bg-black/15 backdrop-blur-sm transition-colors hover:bg-blanc hover:text-noir"
              >
                <Fleche direction={sens === 1 ? 'droite' : 'gauche'} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

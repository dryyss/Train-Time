'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { CLASSES_SAISIE, EnveloppeChamp, idsDescription } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

type Suggestion = { code: string; nom: string; cp: string }

type Props = {
  id: string
  libelle: string
  aide?: string
  erreur?: string
  /** Texte saisi (nom de ville ou code postal), envoyé sous le nom `ville`. */
  valeurTexte?: string
  /** Code INSEE de la commune choisie, envoyé sous le nom `commune`. */
  valeurCode?: string
  facultatif?: boolean
  className?: string
}

const ADRESSE_SUGGESTIONS = '/coachs/communes'

/**
 * Champ « Ville » avec suggestions, par nom ou par code postal.
 * Sans JavaScript, c'est un champ de texte ordinaire : le serveur retrouve la commune à partir du texte.
 * Avec JavaScript : liste de suggestions au clavier (flèches, Entrée, Échap) et à la souris.
 */
export function ChampCommune({ id, libelle, aide, erreur, valeurTexte = '', valeurCode = '', facultatif, className }: Props) {
  const [texte, setTexte] = useState(valeurTexte)
  const [code, setCode] = useState(valeurCode)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [ouvert, setOuvert] = useState(false)
  const [actif, setActif] = useState(-1)
  const [annonce, setAnnonce] = useState('')
  const idListe = `${id}-suggestions`
  const idAnnonce = useId()
  const demande = useRef<AbortController | null>(null)
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      demande.current?.abort()
      if (minuteur.current) clearTimeout(minuteur.current)
    },
    [],
  )

  function chercher(recherche: string) {
    demande.current?.abort()
    if (minuteur.current) clearTimeout(minuteur.current)
    if (recherche.trim().length < 2) {
      setSuggestions([])
      setOuvert(false)
      setAnnonce('')
      return
    }
    minuteur.current = setTimeout(async () => {
      const controle = new AbortController()
      demande.current = controle
      try {
        const reponse = await fetch(`${ADRESSE_SUGGESTIONS}?q=${encodeURIComponent(recherche.trim())}`, {
          signal: controle.signal,
        })
        if (!reponse.ok) return
        const trouvees = (await reponse.json()) as Suggestion[]
        setSuggestions(trouvees)
        setActif(-1)
        setOuvert(trouvees.length > 0)
        setAnnonce(
          trouvees.length === 0
            ? 'Aucune ville proposée.'
            : `${trouvees.length} ${trouvees.length > 1 ? 'villes proposées' : 'ville proposée'}. Utilise les flèches pour choisir.`,
        )
      } catch {
        // Demande annulée ou réseau coupé : le champ reste un champ de texte, le serveur fera la recherche.
      }
    }, 150)
  }

  function choisir(suggestion: Suggestion) {
    setTexte(`${suggestion.nom} (${suggestion.cp})`)
    setCode(suggestion.code)
    setOuvert(false)
    setActif(-1)
    setAnnonce(`${suggestion.nom} choisie.`)
  }

  function auClavier(evenement: React.KeyboardEvent<HTMLInputElement>) {
    if (evenement.key === 'ArrowDown') {
      if (suggestions.length === 0) return
      evenement.preventDefault()
      setOuvert(true)
      setActif((rang) => (rang + 1) % suggestions.length)
    } else if (evenement.key === 'ArrowUp') {
      if (suggestions.length === 0) return
      evenement.preventDefault()
      setOuvert(true)
      setActif((rang) => (rang <= 0 ? suggestions.length - 1 : rang - 1))
    } else if (evenement.key === 'Enter') {
      const choisie = ouvert ? suggestions[actif] : undefined
      if (choisie) {
        // Entrée choisit la suggestion ; un second appui envoie le formulaire.
        evenement.preventDefault()
        choisir(choisie)
      }
    } else if (evenement.key === 'Escape') {
      if (ouvert) {
        evenement.preventDefault()
        setOuvert(false)
        setActif(-1)
      }
    }
  }

  return (
    <EnveloppeChamp id={id} libelle={libelle} aide={aide} erreur={erreur} facultatif={facultatif} className={className}>
      <div className="relative">
        <input
          id={id}
          name="ville"
          type="text"
          role="combobox"
          aria-expanded={ouvert}
          aria-controls={idListe}
          aria-autocomplete="list"
          aria-activedescendant={ouvert && actif >= 0 ? `${id}-option-${actif}` : undefined}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={idsDescription(id, aide, erreur)}
          autoComplete="off"
          autoCapitalize="words"
          spellCheck={false}
          maxLength={60}
          value={texte}
          onChange={(evenement) => {
            setTexte(evenement.target.value)
            // Le texte a changé : le code de la commune choisie avant n'est plus valable.
            setCode('')
            chercher(evenement.target.value)
          }}
          onKeyDown={auClavier}
          onBlur={() => setOuvert(false)}
          onFocus={() => {
            if (suggestions.length > 0 && !code) setOuvert(true)
          }}
          className={cx(CLASSES_SAISIE, erreur ? 'border-2 border-erreur' : 'border-gris')}
        />
        <ul
          id={idListe}
          role="listbox"
          aria-label="Villes proposées"
          hidden={!ouvert}
          className="absolute top-full right-0 left-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-xl border border-gris bg-blanc py-1 shadow-lg"
        >
          {suggestions.map((suggestion, rang) => (
            <li
              key={suggestion.code}
              id={`${id}-option-${rang}`}
              role="option"
              aria-selected={rang === actif}
              // `mousedown` plutôt que `click` : le champ ne perd pas le focus avant le choix.
              onMouseDown={(evenement) => {
                evenement.preventDefault()
                choisir(suggestion)
              }}
              onMouseEnter={() => setActif(rang)}
              className={cx(
                'flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2',
                rang === actif ? 'bg-noir text-blanc' : 'text-encre',
              )}
            >
              <span className="font-semibold">{suggestion.nom}</span>
              <span className={cx('chiffres text-sm', rang === actif ? 'text-blanc' : 'text-gris')}>{suggestion.cp}</span>
            </li>
          ))}
        </ul>
      </div>
      <input type="hidden" name="commune" value={code} />
      <p id={idAnnonce} role="status" aria-live="polite" className="sr-only">
        {annonce}
      </p>
    </EnveloppeChamp>
  )
}

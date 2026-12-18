'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { chercherCommunes, type SuggestionCommune } from '@/app/(frontend)/espace/coach/actions'
import { CLASSES_SAISIE, EnveloppeChamp, idsDescription } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

type Props = {
  id: string
  libelle: string
  aide?: string
  erreur?: string
  /** Commune déjà enregistrée ou saisie avant une erreur. */
  codeInitial: string
  texteInitial: string
}

const libelleCommune = (commune: SuggestionCommune) => `${commune.nom} (${commune.cp})`

/**
 * Recherche de commune : saisie du nom ou du code postal, suggestions dans une liste (modèle « combobox » ARIA).
 * Flèches haut et bas pour parcourir, Entrée pour choisir, Échap pour fermer.
 * Le formulaire reçoit `codeCommune` (code INSEE choisi) et `communeTexte` (texte saisi).
 */
export function ChampCommune({ id, libelle, aide, erreur, codeInitial, texteInitial }: Props) {
  const idListe = useId()
  const [texte, setTexte] = useState(texteInitial)
  const [code, setCode] = useState(codeInitial)
  const [suggestions, setSuggestions] = useState<SuggestionCommune[]>([])
  const [ouvert, setOuvert] = useState(false)
  const [actif, setActif] = useState(-1)
  const [annonce, setAnnonce] = useState('')
  const demande = useRef(0)
  const delai = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(delai.current), [])

  function chercher(recherche: string) {
    clearTimeout(delai.current)
    const numero = ++demande.current
    if (recherche.trim().length < 2) {
      setSuggestions([])
      setOuvert(false)
      setAnnonce('')
      return
    }
    delai.current = setTimeout(async () => {
      try {
        const resultats = await chercherCommunes(recherche)
        if (numero !== demande.current) return
        setSuggestions(resultats)
        setActif(-1)
        setOuvert(true)
        setAnnonce(
          resultats.length === 0
            ? 'Aucune commune trouvée.'
            : `${resultats.length} ${resultats.length > 1 ? 'communes proposées' : 'commune proposée'}.`,
        )
      } catch {
        if (numero === demande.current) setOuvert(false)
      }
    }, 180)
  }

  function choisir(commune: SuggestionCommune) {
    demande.current += 1
    clearTimeout(delai.current)
    setCode(commune.code)
    setTexte(libelleCommune(commune))
    setOuvert(false)
    setActif(-1)
    setAnnonce(`${commune.nom} choisie.`)
  }

  function auClavier(evenement: React.KeyboardEvent<HTMLInputElement>) {
    if (evenement.key === 'Escape') {
      if (ouvert) {
        evenement.preventDefault()
        setOuvert(false)
      }
      return
    }
    if (evenement.key === 'ArrowDown' || evenement.key === 'ArrowUp') {
      if (suggestions.length === 0) return
      evenement.preventDefault()
      if (!ouvert) {
        setOuvert(true)
        setActif(evenement.key === 'ArrowDown' ? 0 : suggestions.length - 1)
        return
      }
      const pas = evenement.key === 'ArrowDown' ? 1 : -1
      setActif((precedent) => (precedent + pas + suggestions.length) % suggestions.length)
      return
    }
    if (evenement.key === 'Enter' && ouvert && actif >= 0 && suggestions[actif]) {
      // Entrée choisit la commune : le formulaire n'est pas envoyé.
      evenement.preventDefault()
      choisir(suggestions[actif])
    }
  }

  const listeVisible = ouvert && texte.trim().length >= 2

  return (
    <EnveloppeChamp id={id} libelle={libelle} aide={aide} erreur={erreur}>
      <div className="relative">
        <input
          id={id}
          name="communeTexte"
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={listeVisible}
          aria-controls={idListe}
          aria-activedescendant={listeVisible && actif >= 0 ? `${idListe}-${actif}` : undefined}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={idsDescription(id, aide, erreur)}
          className={cx(CLASSES_SAISIE, erreur ? 'border-2 border-erreur' : 'border-gris')}
          value={texte}
          onChange={(evenement) => {
            setTexte(evenement.target.value)
            // Tout changement du texte annule le choix précédent : la commune se choisit dans la liste.
            setCode('')
            chercher(evenement.target.value)
          }}
          onKeyDown={auClavier}
          onBlur={() => setOuvert(false)}
        />
        <input type="hidden" name="codeCommune" value={code} />
        <ul
          id={idListe}
          role="listbox"
          aria-label="Communes proposées"
          hidden={!listeVisible}
          className="absolute top-full right-0 left-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-xl border border-gris bg-blanc py-1 shadow-lg"
        >
          {suggestions.length === 0 ? (
            <li role="presentation" className="px-4 py-3 text-gris">
              Aucune commune trouvée. Vérifie l&apos;orthographe ou essaie le code postal.
            </li>
          ) : (
            suggestions.map((commune, index) => (
              <li
                key={commune.code}
                id={`${idListe}-${index}`}
                role="option"
                aria-selected={index === actif}
                className={cx(
                  'flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2',
                  index === actif ? 'bg-noir text-blanc' : 'text-encre hover:bg-fond',
                )}
                // `mousedown` et non `click` : le choix doit passer avant la perte de focus du champ.
                onMouseDown={(evenement) => {
                  evenement.preventDefault()
                  choisir(commune)
                }}
              >
                <span>{commune.nom}</span>
                <span className={cx('chiffres text-sm', index === actif ? 'text-blanc' : 'text-gris')}>{commune.cp}</span>
              </li>
            ))
          )}
        </ul>
      </div>
      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>
    </EnveloppeChamp>
  )
}

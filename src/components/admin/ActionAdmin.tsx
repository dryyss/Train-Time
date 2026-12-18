'use client'

import { Button, toast } from '@payloadcms/ui'
import { useId, useState } from 'react'

/**
 * Bouton d'action de l'administration : envoie une demande POST à un endpoint `/api/administration/...`
 * (réservé aux administrateurs, vérifié côté serveur), affiche le résultat, puis recharge l'écran
 * pour que le formulaire reparte de l'état enregistré.
 */
export type ActionAdminProps = {
  libelle: string
  /** Adresse complète de l'endpoint, préfixe de l'API compris. */
  adresse: string
  style?: 'primary' | 'secondary' | 'error'
  /** Données fixes ajoutées au corps de la demande. */
  corps?: Record<string, string | boolean>
  /** Texte demandé avant l'envoi (motif, commentaire). */
  champ?: { nom: string; libelle: string; aide?: string; minimum: number; maximum: number }
  /** Case à cocher obligatoire avant l'envoi. */
  confirmation?: { nom: string; libelle: string }
  /** Action impossible pour l'instant : le bouton est grisé et la raison affichée. */
  blocage?: string | null
}

type Reponse = { ok?: boolean; message?: string; manquants?: string[] }

export function ActionAdmin({ libelle, adresse, style = 'secondary', corps, champ, confirmation, blocage }: ActionAdminProps) {
  const identifiant = useId()
  const [ouvert, setOuvert] = useState(false)
  const [texte, setTexte] = useState('')
  const [coche, setCoche] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<Reponse | null>(null)

  const aRemplir = Boolean(champ || confirmation)
  const longueur = texte.trim().length
  const pret = (!champ || longueur >= champ.minimum) && (!confirmation || coche)

  async function envoyer() {
    if (envoi) return
    setEnvoi(true)
    setErreur(null)
    try {
      const reponse = await fetch(adresse, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...corps,
          ...(champ ? { [champ.nom]: texte.trim() } : {}),
          ...(confirmation ? { [confirmation.nom]: coche } : {}),
        }),
      })
      const donnees: Reponse = await reponse.json().catch(() => ({}))
      if (reponse.ok && donnees.ok) {
        toast.success(donnees.message ?? 'C’est enregistré.')
        window.location.reload()
        return
      }
      setErreur({
        message: donnees.message ?? 'L’action n’a pas abouti. Réessaie dans un instant.',
        manquants: donnees.manquants,
      })
    } catch {
      setErreur({ message: 'Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.' })
    }
    setEnvoi(false)
  }

  return (
    <div className="tt-action">
      <Button
        buttonStyle={style}
        size="medium"
        margin={false}
        type="button"
        disabled={Boolean(blocage) || envoi}
        onClick={() => (aRemplir ? setOuvert((valeur) => !valeur) : void envoyer())}
      >
        {libelle}
      </Button>
      {blocage ? <p className="tt-action__aide">{blocage}</p> : null}

      {ouvert && aRemplir && !blocage ? (
        <div className="tt-action__formulaire">
          {champ ? (
            <>
              <label className="tt-action__libelle" htmlFor={`${identifiant}-texte`}>
                {champ.libelle}
              </label>
              <textarea
                id={`${identifiant}-texte`}
                className="tt-action__texte"
                rows={3}
                maxLength={champ.maximum}
                value={texte}
                onChange={(evenement) => setTexte(evenement.target.value)}
              />
              <p className="tt-action__aide">
                {champ.aide ? `${champ.aide} ` : ''}
                {champ.minimum} caractères au minimum ({longueur} saisis).
              </p>
            </>
          ) : null}
          {confirmation ? (
            <label className="tt-action__case" htmlFor={`${identifiant}-case`}>
              <input
                id={`${identifiant}-case`}
                type="checkbox"
                checked={coche}
                onChange={(evenement) => setCoche(evenement.target.checked)}
              />
              <span>{confirmation.libelle}</span>
            </label>
          ) : null}
          <div className="tt-action__boutons">
            <Button buttonStyle={style} size="medium" margin={false} type="button" disabled={!pret || envoi} onClick={() => void envoyer()}>
              {envoi ? 'Envoi en cours' : `Confirmer : ${libelle.toLowerCase()}`}
            </Button>
            <Button buttonStyle="transparent" size="medium" margin={false} type="button" disabled={envoi} onClick={() => setOuvert(false)}>
              Annuler
            </Button>
          </div>
        </div>
      ) : null}

      {erreur ? (
        <div className="tt-action__erreur" role="alert">
          <p>{erreur.message}</p>
          {erreur.manquants?.length ? (
            <ul>
              {erreur.manquants.map((manquant) => (
                <li key={manquant}>{manquant}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

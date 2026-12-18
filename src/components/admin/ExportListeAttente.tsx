import type { Payload } from 'payload'

import { adresseAdministration } from '@/lib/admin/chemins'

/**
 * Bouton d'export au-dessus de la liste d'attente (`admin.components.beforeListTable`).
 * Simple lien : l'endpoint vérifie la session administrateur et renvoie le fichier.
 */
type Props = { payload: Payload; user?: { collection?: string } | null }

export default function ExportListeAttente({ payload, user }: Props) {
  if (user?.collection !== 'admins') return null
  const adresse = adresseAdministration(payload, '/liste-attente/export')
  return (
    <div className="tt-export">
      <a className="tt-export__lien" href={adresse} download>
        Exporter la liste en CSV
      </a>
      <p className="tt-export__aide">
        Toutes les inscriptions, sans l’empreinte de l’adresse IP. Cette liste ne sert qu’à prévenir de l’ouverture du
        service : ne l’importe dans aucun autre outil.
      </p>
    </div>
  )
}

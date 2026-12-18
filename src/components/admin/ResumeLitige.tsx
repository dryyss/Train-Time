import type { UIFieldServerProps } from 'payload'

import { estAdminConnecte } from '@/lib/admin/acces'
import { adresseAdministration } from '@/lib/admin/chemins'
import { COMMENTAIRE_LITIGE_MAX, resumeLitige } from '@/lib/admin/litiges'
import { dateParis, euros } from '@/lib/admin/tableau-de-bord'
import { MOTIF_MIN } from '@/lib/admin/verification'

import { ActionAdmin } from './ActionAdmin'

/**
 * Traitement d'un litige sur un seul écran (champ d'interface de la collection `litiges`) :
 * rappel de la réservation, mouvements du journal des paiements, et les trois décisions possibles.
 * Composant serveur, réservé aux administrateurs.
 */

const STATUTS_RESERVATION: Record<string, string> = {
  en_attente_paiement: 'En attente de paiement',
  confirmee: 'Confirmée (payée)',
  terminee: 'Terminée',
  expiree: 'Expirée (jamais payée)',
  annulee_eleve: 'Annulée par l’élève',
  annulee_coach: 'Annulée par le coach',
  litige: 'En litige',
}

const TYPES_MOUVEMENT: Record<string, string> = {
  encaissement: 'Encaissement',
  versement: 'Versement au professionnel',
  remboursement: 'Remboursement à l’élève',
}

const STATUTS_MOUVEMENT: Record<string, string> = { en_attente: 'En attente', reussi: 'Réussi', echoue: 'Échoué' }

const STATUTS_LITIGE: Record<string, string> = {
  ouvert: 'Ouvert',
  en_cours: 'En cours',
  rembourse: 'Remboursé à l’élève',
  verse_au_coach: 'Versé au professionnel',
  rejete: 'Rejeté',
}

export default async function ResumeLitige({ id, operation, payload, req }: UIFieldServerProps) {
  if (!estAdminConnecte(req) || operation === 'create' || !id) return null

  const resume = await resumeLitige(String(id), { payload })
  if (!resume) return null
  const { litige, reservation, mouvements, ouvert } = resume
  const admin = payload.config.routes.admin
  const adresse = adresseAdministration(payload, `/litiges/${litige.id}/decision`)

  const champ = {
    nom: 'commentaire',
    libelle: 'Commentaire de la décision',
    aide: 'Il est communiqué à l’élève et au professionnel.',
    minimum: MOTIF_MIN,
    maximum: COMMENTAIRE_LITIGE_MAX,
  }

  return (
    <section className="tt-dossier" aria-label="Traitement du litige">
      <header className="tt-dossier__entete">
        <h3 className="tt-dossier__titre">Traitement du litige</h3>
        <p className="tt-dossier__statut">
          Litige : <strong>{STATUTS_LITIGE[litige.statut] ?? litige.statut}</strong> · ouvert le {dateParis(litige.createdAt)}
          {litige.traiteLe ? ` · traité le ${dateParis(litige.traiteLe)}` : ''}
        </p>
      </header>

      <h4 className="tt-dossier__sous-titre">Réservation</h4>
      {reservation ? (
        <dl className="tt-rappel">
          <div>
            <dt>Séance</dt>
            <dd>
              {dateParis(reservation.debut)} (fin {dateParis(reservation.fin)})
            </dd>
          </div>
          <div>
            <dt>Élève</dt>
            <dd>
              {reservation.eleve ? (
                <a href={`${admin}/collections/utilisateurs/${reservation.eleve.id}`}>{reservation.eleve.nom}</a>
              ) : (
                'Compte introuvable'
              )}
            </dd>
          </div>
          <div>
            <dt>Professionnel</dt>
            <dd>
              {reservation.coach ? (
                <a href={`${admin}/collections/coachs/${reservation.coach.id}`}>{reservation.coach.nom}</a>
              ) : (
                'Profil introuvable'
              )}
            </dd>
          </div>
          <div>
            <dt>État de la réservation</dt>
            <dd>{STATUTS_RESERVATION[reservation.statut] ?? reservation.statut}</dd>
          </div>
          <div>
            <dt>Prix payé par l’élève</dt>
            <dd>{euros(reservation.prix)}</dd>
          </div>
          <div>
            <dt>Part du professionnel</dt>
            <dd>{euros(reservation.montantCoach)}</dd>
          </div>
          <div>
            <dt>Commission</dt>
            <dd>{euros(reservation.commission)}</dd>
          </div>
          <div>
            <dt>Déjà remboursé</dt>
            <dd>{euros(reservation.montantRembourse)}</dd>
          </div>
          <div>
            <dt>Fiche</dt>
            <dd>
              <a href={`${admin}/collections/reservations/${reservation.id}`}>Ouvrir la réservation</a>
            </dd>
          </div>
        </dl>
      ) : (
        <p className="tt-dossier__note">La réservation de ce litige est introuvable.</p>
      )}

      <h4 className="tt-dossier__sous-titre">Mouvements du journal des paiements ({mouvements.length})</h4>
      {mouvements.length === 0 ? (
        <p className="tt-dossier__note">Aucun mouvement enregistré pour cette réservation.</p>
      ) : (
        <table className="tt-journal">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Type</th>
              <th scope="col">Montant</th>
              <th scope="col">Statut</th>
              <th scope="col">Prestataire</th>
              <th scope="col">Référence</th>
            </tr>
          </thead>
          <tbody>
            {mouvements.map((mouvement) => (
              <tr key={mouvement.id}>
                <td>{dateParis(mouvement.date)}</td>
                <td>{TYPES_MOUVEMENT[mouvement.type] ?? mouvement.type}</td>
                <td>{euros(mouvement.montant)}</td>
                <td>{STATUTS_MOUVEMENT[mouvement.statut] ?? mouvement.statut}</td>
                <td>{mouvement.prestataire === 'stripe' ? 'Stripe (mode test)' : 'Simulation'}</td>
                <td>{mouvement.reference ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h4 className="tt-dossier__sous-titre">Décision</h4>
      {ouvert ? (
        <div className="tt-dossier__decisions">
          <ActionAdmin libelle="Rembourser l’élève" style="primary" adresse={adresse} corps={{ decision: 'rembourser' }} champ={champ} />
          <ActionAdmin libelle="Verser au professionnel" adresse={adresse} corps={{ decision: 'verser' }} champ={champ} />
          <ActionAdmin libelle="Rejeter" style="error" adresse={adresse} corps={{ decision: 'rejeter' }} champ={champ} />
        </div>
      ) : (
        <p className="tt-dossier__note">
          Ce litige est traité{litige.decision ? ` : ${litige.decision}` : '.'}
        </p>
      )}
    </section>
  )
}

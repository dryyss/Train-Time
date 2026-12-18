import type { UIFieldServerProps } from 'payload'

import { estAdminConnecte } from '@/lib/admin/acces'
import { adresseAdministration } from '@/lib/admin/chemins'
import { dateParis } from '@/lib/admin/tableau-de-bord'
import {
  AVERTISSEMENT_SANTE,
  COMMENTAIRE_PIECE_MAX,
  MOTIF_MAX,
  MOTIF_MIN,
  RAPPEL_RPPS,
  lireDossierCoach,
  type EtatPiece,
} from '@/lib/admin/verification'
import { LIBELLES_METIER } from '@/lib/coachs/regles'

import { ActionAdmin } from './ActionAdmin'

/**
 * Vérification d'un professionnel sur un seul écran (champ d'interface de la collection `coachs`) :
 * ses pièces avec un lien vers chaque fichier, le numéro RPPS, et les décisions possibles.
 * Composant serveur : les pièces sont lues en base à chaque affichage. Les fichiers sont servis par Payload,
 * qui exige la session d'un administrateur.
 */

const LIBELLES_STATUT: Record<string, string> = {
  brouillon: 'Brouillon (pas encore envoyé)',
  en_attente: 'En attente de vérification',
  verifie: 'Vérifié (visible sur le site)',
  refuse: 'Refusé',
  suspendu: 'Suspendu',
}

const LIBELLES_ETAT: Record<EtatPiece, string> = {
  valide: 'Validée',
  a_verifier: 'À contrôler',
  refuse: 'Refusée',
  absente: 'Non déposée',
}

const LIBELLES_CONTROLE: Record<string, string> = { a_verifier: 'À contrôler', valide: 'Validée', refuse: 'Refusée' }

export default async function DossierCoach({ id, operation, payload, req }: UIFieldServerProps) {
  if (!estAdminConnecte(req)) return null
  if (operation === 'create' || !id) {
    return (
      <section className="tt-dossier">
        <p className="tt-dossier__note">
          Les pièces et les décisions apparaissent ici une fois le profil enregistré. En pratique, un profil est créé par
          le professionnel depuis son espace.
        </p>
      </section>
    )
  }

  const dossier = await lireDossierCoach(String(id), { payload })
  if (!dossier) return null
  const { coach, etat, pieces, metierSante } = dossier
  const base = `/coachs/${coach.id}`
  const adresse = (chemin: string) => adresseAdministration(payload, chemin)

  const champMotif = (libelle: string) => ({
    nom: 'motif',
    libelle,
    aide: 'Le motif est enregistré sur le profil et destiné au professionnel.',
    minimum: MOTIF_MIN,
    maximum: MOTIF_MAX,
  })

  return (
    <section className="tt-dossier" aria-label="Vérification du dossier">
      <header className="tt-dossier__entete">
        <h3 className="tt-dossier__titre">Vérification du dossier</h3>
        <p className="tt-dossier__statut">
          {LIBELLES_METIER[etat.metier]} · <strong>{LIBELLES_STATUT[coach.statut] ?? coach.statut}</strong>
          {coach.statut === 'en_attente' ? ` · dossier modifié le ${dateParis(coach.updatedAt)}` : ''}
        </p>
      </header>

      {metierSante ? (
        <p className="tt-alerte" role="note">
          <strong>Métier de santé.</strong> {AVERTISSEMENT_SANTE} Ne valide aucun spécialiste de santé avant cet avis.
        </p>
      ) : null}

      {etat.rppsExige ? (
        <p className="tt-dossier__rpps">
          Numéro RPPS : <strong>{coach.numeroRpps || 'non renseigné'}</strong>. {RAPPEL_RPPS}{' '}
          <a href="https://annuaire.sante.fr/" target="_blank" rel="noopener noreferrer">
            Ouvrir l’Annuaire Santé
          </a>
        </p>
      ) : null}

      <h4 className="tt-dossier__sous-titre">Pièces exigées pour ce métier</h4>
      <ul className="tt-dossier__exigees">
        {etat.pieces.map((piece) => (
          <li key={piece.type} className={`tt-etat tt-etat--${piece.etat}`}>
            {piece.libelle} : <strong>{LIBELLES_ETAT[piece.etat]}</strong>
          </li>
        ))}
      </ul>

      <h4 className="tt-dossier__sous-titre">Pièces déposées ({pieces.length})</h4>
      {pieces.length === 0 ? (
        <p className="tt-dossier__note">Aucune pièce déposée pour l’instant.</p>
      ) : (
        <ul className="tt-pieces">
          {pieces.map((piece) => (
            <li key={piece.id} className="tt-piece">
              <div className="tt-piece__infos">
                <span className="tt-piece__type">{piece.libelle}</span>
                <span className={`tt-etat tt-etat--${piece.statut}`}>{LIBELLES_CONTROLE[piece.statut] ?? piece.statut}</span>
                <span className="tt-piece__date">Déposée le {dateParis(piece.deposeeLe)}</span>
                {piece.adresseFichier ? (
                  <a className="tt-piece__lien" href={piece.adresseFichier} target="_blank" rel="noopener noreferrer">
                    Ouvrir le fichier
                  </a>
                ) : (
                  <span className="tt-piece__date">Fichier introuvable</span>
                )}
                <a className="tt-piece__lien" href={`${payload.config.routes.admin}/collections/justificatifs/${piece.id}`}>
                  Fiche de la pièce
                </a>
              </div>
              {piece.commentaire ? <p className="tt-piece__commentaire">Commentaire : {piece.commentaire}</p> : null}
              <div className="tt-piece__actions">
                {piece.statut !== 'valide' ? (
                  <ActionAdmin
                    libelle="Valider la pièce"
                    adresse={adresse(`/justificatifs/${piece.id}/controler`)}
                    corps={{ statut: 'valide' }}
                  />
                ) : null}
                {piece.statut !== 'refuse' ? (
                  <ActionAdmin
                    libelle="Refuser la pièce"
                    adresse={adresse(`/justificatifs/${piece.id}/controler`)}
                    corps={{ statut: 'refuse' }}
                    champ={{
                      nom: 'commentaire',
                      libelle: 'Pourquoi cette pièce est refusée',
                      aide: 'Le professionnel lit ce commentaire dans son espace.',
                      minimum: MOTIF_MIN,
                      maximum: COMMENTAIRE_PIECE_MAX,
                    }}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}

      <h4 className="tt-dossier__sous-titre">Décision</h4>
      {!etat.validable && (coach.statut === 'en_attente' || coach.statut === 'suspendu') ? (
        <div className="tt-dossier__manquants">
          <p>Ce dossier ne peut pas encore être validé :</p>
          <ul>
            {etat.manquants.map((manquant) => (
              <li key={manquant}>{manquant}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="tt-dossier__decisions">
        {coach.statut === 'en_attente' || coach.statut === 'suspendu' ? (
          <ActionAdmin
            libelle={coach.statut === 'suspendu' ? 'Lever la suspension' : 'Valider le dossier'}
            style="primary"
            adresse={adresse(`${base}/verifier`)}
            blocage={etat.validable ? null : 'Contrôle d’abord les pièces ci-dessus.'}
            confirmation={
              metierSante
                ? {
                    nom: 'cadreSanteConfirme',
                    libelle:
                      'Je confirme que l’avocat a validé le cadre juridique des spécialistes de santé (B10) et que le numéro RPPS a été contrôlé sur l’Annuaire Santé.',
                  }
                : undefined
            }
          />
        ) : null}
        {coach.statut === 'en_attente' ? (
          <ActionAdmin
            libelle="Refuser"
            style="error"
            adresse={adresse(`${base}/refuser`)}
            champ={champMotif('Motif du refus')}
          />
        ) : null}
        {coach.statut === 'verifie' ? (
          <ActionAdmin
            libelle="Suspendre"
            style="error"
            adresse={adresse(`${base}/suspendre`)}
            champ={champMotif('Motif de la suspension')}
          />
        ) : null}
        {coach.statut === 'brouillon' ? (
          <p className="tt-dossier__note">Brouillon : le professionnel n’a pas encore envoyé son dossier en vérification.</p>
        ) : null}
        {coach.statut === 'refuse' ? (
          <p className="tt-dossier__note">
            Dossier refusé{coach.motifRefus ? ` (${coach.motifRefus})` : ''}. Le professionnel doit le corriger et le
            renvoyer en vérification.
          </p>
        ) : null}
        {coach.statut === 'suspendu' && coach.motifRefus ? (
          <p className="tt-dossier__note">Motif de la suspension : {coach.motifRefus}</p>
        ) : null}
      </div>
      <p className="tt-dossier__note">
        Chaque action enregistre tout de suite, puis recharge l’écran. Enregistre d’abord tes autres modifications du
        formulaire.
      </p>
    </section>
  )
}

import { useState } from 'react'
import { ArrowUpRight, FileCheck, Landmark, Shield, UserRound } from 'lucide-react'
import { go, groups, sports, titles, type Page } from './model'
import {
  CTA,
  Empty,
  Form,
  initialState,
  Link,
  Note,
  Panel,
  Photo,
  Row,
  SavedForm,
  Tag,
  useStudio,
} from './ui'
import { CoachPages, documents, Finance } from './coach'
import { FAQ } from './public'

export function Directory() {
  const { page, update } = useStudio()
  const [query, set] = useState('')
  if (page === 'introuvable')
    return (
      <Panel className="empty">
        <h1>
          Page introuvable<span>.</span>
        </h1>
        <CTA to="plan">Retrouver un écran</CTA>
      </Panel>
    )
  if (page === 'demo')
    return (
      <div className="stack roomy">
        <Tag>Prototype interactif</Tag>
        <h1>
          À toi de jouer<span>.</span>
        </h1>
        <p>
          Explore la future plateforme. Les profils sont fictifs, les tarifs indicatifs et les paiements
          simulés.
        </p>
        <div className="grid2">
          <Link className="cover role" to="recherche">
            <Photo name="court" />
            <span>Je suis élève</span>
            <ArrowUpRight />
          </Link>
          <Link className="cover role" to="tableau">
            <Photo name="duo" />
            <span>Je suis coach</span>
            <ArrowUpRight />
          </Link>
        </div>
        <div className="actions">
          <CTA to="plan" className="dark">
            Toutes les pages
          </CTA>
          <CTA to="candidature" className="light">
            Candidature coach
          </CTA>
          <CTA to="pilotage" className="light">
            Plateforme
          </CTA>
        </div>
        <Row to="connexion">Tester la connexion ou l’inscription</Row>
      </div>
    )
  return (
    <div className="stack roomy">
      <h1>
        Plan des écrans<span>.</span>
      </h1>
      <p>
        Les actions restent dans cet onglet jusqu’au rechargement. Pour remplir les écrans de suivi,
        simule une réservation et son paiement.
      </p>
      <input
        type="search"
        aria-label="Chercher un écran"
        value={query}
        onChange={(e) => set(e.target.value)}
        placeholder="Chercher un écran…"
      />
      <div className="grid3 items-start">
        {Object.entries(groups).map(([group, links]) => {
          const items = Object.entries(links).filter(([, text]) =>
            (group + ' ' + text).toLowerCase().includes(query.trim().toLowerCase()),
          )
          return items.length ? (
            <Panel key={group}>
              <h3>{group}</h3>
              {items.map(([key, text]) => (
                <Row key={key} to={key as Page}>
                  {text}
                </Row>
              ))}
            </Panel>
          ) : null
        })}
      </div>
      <div className="actions">
        <CTA to="demo">Choisir un parcours</CTA>
        <button
          className="under"
          onClick={() => update({ ...initialState(), notice: 'Simulation réinitialisée.' })}
        >
          Réinitialiser la démo
        </button>
      </div>
    </div>
  )
}
export function Account() {
  const { s, page, update } = useStudio()
  if (page === 'aide')
    return (
      <div className="stack">
        <FAQ />
        <Row to="signalement">Signaler un problème</Row>
        <Row to="suivi">Suivre mon dossier</Row>
      </div>
    )
  if (page === 'inscription' || page === 'connexion')
    return (
      <div className="split">
        <Panel>
          <UserRound />
          <h3>{page === 'inscription' ? 'Bienvenue sur Train Time' : 'Heureux de te revoir'}</h3>
          <Form button="Continuer par e-mail" save={() => go('telephone')}>
            <label>
              E-mail de démonstration
              <input type="email" required defaultValue="eleve@example.com" />
            </label>
            {page === 'inscription' && (
              <>
                <label className="check">
                  <input required type="checkbox" />
                  J’ai 18 ans ou plus et j’accepte les conditions de la démo.
                </label>
                <Link to="conditions" className="under">
                  Lire les conditions
                </Link>
              </>
            )}
          </Form>
          <div className="pair">
            {['Google', 'Apple'].map((p) => (
              <Link className="chip" key={p} to="telephone">
                {p} (démo)
              </Link>
            ))}
          </div>
          <Row to={page === 'inscription' ? 'connexion' : 'inscription'}>
            {page === 'inscription' ? 'Déjà inscrit ?' : 'Créer un compte'}
          </Row>
        </Panel>
        <Photo name="ring" className="poster" />
      </div>
    )
  if (page === 'telephone')
    return (
      <Panel>
        <Note>Le code de test est 123456. Aucun SMS envoyé.</Note>
        <Form button="Vérifier" save={() => go('profil')}>
          <label>
            Code de démonstration
            <input
              required
              title="Code de test : 123456"
              inputMode="numeric"
              pattern="123456"
              placeholder="123456"
            />
          </label>
        </Form>
      </Panel>
    )
  if (page === 'profil')
    return (
      <div className="split">
        <Panel>
          <SavedForm>
            <label>
              Prénom
              <input name="prenom" defaultValue={s.settings.prenom} />
            </label>
            <label>
              Sport préféré
              <select name="sport" defaultValue={s.settings.sport}>
                {sports.map(([sport]) => (
                  <option key={sport}>{sport}</option>
                ))}
              </select>
            </label>
            <label>
              Niveau
              <select name="niveau" defaultValue={s.settings.niveau}>
                <option>Débutant</option>
                <option>Intermédiaire</option>
                <option>Confirmé</option>
              </select>
            </label>
            <label>
              Objectif
              <input
                name="objectif"
                defaultValue={s.settings.objectif}
                placeholder="Ex. Préparer ma première course"
              />
            </label>
            <label>
              Disponibilités
              <input name="quand" defaultValue={s.settings.quand} />
            </label>
            <label>
              Budget par séance (€)
              <input type="number" min="0" name="budget" defaultValue={s.settings.budget} />
            </label>
          </SavedForm>
        </Panel>
        <Panel>
          <h3>Mon espace</h3>
          <Row to="recherche">Trouver un coach</Row>
          <Row to="seances">Mes séances</Row>
          <Row to="reglages">Mes réglages</Row>
          <Row to="candidature">Devenir coach</Row>
        </Panel>
      </div>
    )
  if (page === 'notifications')
    return (
      <Panel>
        <SavedForm>
          {['Confirmations par e-mail', 'Rappels de séance', 'Messages', 'Demandes de réservation'].map(
            (label) => (
              <label key={label} className="check">
                <input type="checkbox" name={label} defaultChecked={!!s.settings[label]} />
                {label}
              </label>
            ),
          )}
        </SavedForm>
      </Panel>
    )
  if (page === 'donnees')
    return (
      <Panel>
        <Note>Pas de compte réel. Tes essais sont effacés au rechargement.</Note>
        <button
          className="btn light"
          onClick={() => update({ notice: 'Demande d’export simulée. Aucun envoi.' })}
        >
          Demander une copie
        </button>
        <button
          className="btn dark"
          onClick={() => {
            update(initialState())
            go('accueil')
          }}
        >
          Effacer la simulation
        </button>
      </Panel>
    )
  return (
    <Panel>
      <Row to="profil">Profil</Row>
      <Row to="notifications">Notifications</Row>
      <Row to="donnees">Mes données</Row>
      <Row to="cookies">Cookies</Row>
      <Row to="aide">Aide</Row>
      <Row to="demo">Changer d’espace</Row>
      <Row to="accueil">Quitter la démo</Row>
    </Panel>
  )
}
export function Admin() {
  const { page, s, update } = useStudio()
  const [checked, set] = useState<string[]>([])
  if (page === 'commissions') return <CoachPages />
  if (page === 'finances' || page === 'export') return <Finance />
  if (page === 'dossiers')
    return s.fileStatus !== 'En vérification' ? (
      <Empty title="Aucun dossier en attente">
        <p>Simule l’envoi des quatre pièces depuis le parcours de candidature.</p>
        <CTA to="candidature">Candidature</CTA>
      </Empty>
    ) : (
      <Panel>
        <h3>
          {s.profile.first} · {s.profile.sport}
        </h3>
        <Note>Contrôle simulé uniquement. Aucune publication réelle.</Note>
        {documents.map((d) => (
          <label key={d} className="check">
            <input
              type="checkbox"
              checked={checked.includes(d)}
              onChange={(e) => set(e.target.checked ? [...checked, d] : checked.filter((x) => x !== d))}
            />
            {d} · conforme
          </label>
        ))}
        <div className="actions">
          <button
            className="btn"
            disabled={checked.length !== documents.length}
            onClick={() => {
              update({ fileStatus: 'Validé' })
              go('verification')
            }}
          >
            Valider
          </button>
          <button
            className="btn light"
            onClick={() => {
              update({ fileStatus: 'À corriger' })
              go('verification')
            }}
          >
            Demander une correction
          </button>
        </div>
      </Panel>
    )
  if (page === 'litiges' || page === 'moderation')
    return (
      <Panel>
        <h3>{s.reported ? s.ticket : 'Aucun signalement en attente'}</h3>
        {s.reported ? (
          <>
            <p>Exemple de traitement interne, sans transmission.</p>
            <Form
              button="Enregistrer la décision"
              save={(v) => {
                const refund = v.result === 'Remboursement accepté'
                update({
                  reported: false,
                  decision: v.result,
                  sessions: s.sessions.map((b) =>
                    b.status === 'En litige' ? { ...b, status: refund ? 'Remboursée' : 'Terminée' } : b,
                  ),
                })
                go('suivi')
              }}
            >
              <label>
                Décision
                <select name="result">
                  <option>Classement sans suite</option>
                  {s.sessions.some((x) => x.status === 'En litige') && (
                    <option>Remboursement accepté</option>
                  )}
                </select>
              </label>
            </Form>
          </>
        ) : (
          <Row to="seances">Voir les séances de démo</Row>
        )}
      </Panel>
    )
  if (page === 'catalogue')
    return (
      <Panel>
        <h3>Libellés et synonymes</h3>
        <SavedForm>
          {sports.map(([name]) => (
            <label key={name}>
              {name}
              <input name={name} placeholder="Synonymes de recherche" defaultValue={s.settings[name]} />
            </label>
          ))}
        </SavedForm>
      </Panel>
    )
  if (page === 'comptes')
    return (
      <Panel>
        <Tag>Compte de test</Tag>
        <h3>Élève de démonstration</h3>
        <p>{s.suspended ? 'Suspendu (simulation)' : 'Actif (simulation)'}</p>
        <button className="btn dark" onClick={() => update({ suspended: !s.suspended })}>
          {s.suspended ? 'Réactiver' : 'Simuler la suspension'}
        </button>
      </Panel>
    )
  if (page === 'inscrits')
    return (
      <Empty title="Aucune adresse collectée">
        <p>Le formulaire de préouverture simule le parcours sans conserver de coordonnées.</p>
        <CTA to="attente">Voir le formulaire</CTA>
      </Empty>
    )
  return (
    <div className="stack">
      <Panel className="ink">
        <Tag>Interne · Démonstration</Tag>
        <h2>
          Centre de contrôle<span>.</span>
        </h2>
        <p>Seules tes actions de test alimentent les écrans de suivi.</p>
      </Panel>
      <div className="grid3">
        {(
          [
            [Shield, 'Confiance', ['dossiers', 'moderation', 'litiges']],
            [Landmark, 'Paiements', ['finances', 'commissions', 'export']],
            [FileCheck, 'Plateforme', ['comptes', 'inscrits', 'catalogue']],
          ] as const
        ).map(([Icon, label, links]) => (
          <Panel key={label}>
            <Icon />
            <h3>{label}</h3>
            {links.map((key) => (
              <Row key={key} to={key}>
                {titles[key]}
              </Row>
            ))}
          </Panel>
        ))}
      </div>
    </div>
  )
}

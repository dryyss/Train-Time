import { CalendarDays, Check, FileCheck2, Plus, Printer } from 'lucide-react'
import { address, coaches, days, go, hours, money, net, places, titles } from './model'
import { Copy, CTA, Empty, Form, Link, Note, Panel, Photo, Row, SavedForm, Tag, useStudio } from './ui'
import { Messages, Sessions } from './student'

export const documents = [
  'Diplôme sportif',
  'Carte professionnelle',
  'Attestation d’assurance RC pro',
  'Identité',
]
function Application() {
  const { s, update, page } = useStudio()
  if (page === 'candidature')
    return (
      <div className="split">
        <Panel>
          <Tag>Étape 1 / 3</Tag>
          <h2>Ton activité</h2>
          <Form
            button="Passer aux justificatifs"
            save={(v) => {
              update({ profile: v, applied: true })
              go('justificatifs')
            }}
          >
            <div className="pair">
              <label>
                Prénom
                <input required name="first" defaultValue={s.profile.first || 'Inès'} />
              </label>
              <label>
                Nom
                <input required name="last" defaultValue={s.profile.last || 'Démo'} />
              </label>
            </div>
            <label>
              Discipline
              <input required name="sport" defaultValue={s.profile.sport || 'Running'} />
            </label>
            <label>
              Zone d’intervention
              <input required name="city" defaultValue={s.profile.city || 'Paris 12e'} />
            </label>
            <label className="check">
              <input type="checkbox" required />
              Je confirme être majeur et exercer en indépendant.
            </label>
          </Form>
        </Panel>
        <Photo name="duo" className="poster" />
      </div>
    )
  if (page === 'justificatifs')
    return (
      <Panel>
        <Tag>Étape 2 / 3</Tag>
        <h2>Tes pièces</h2>
        <Note>
          Aucun fichier réel demandé. Touche chaque pièce pour simuler son dépôt. L’identité sera
          contrôlée par le prestataire de paiement.
        </Note>
        {documents.map((d) => {
          const added = s.docs.includes(d)
          return (
            <button
              className="row"
              key={d}
              aria-pressed={added}
              onClick={() =>
                update({
                  docs: added ? s.docs.filter((x) => x !== d) : [...s.docs, d],
                  fileStatus: 'À compléter',
                })
              }
            >
              <FileCheck2 size={20} />
              {d}
              {added ? <Check /> : <Plus />}
            </button>
          )
        })}
        {!s.applied && <Row to="candidature">Compléter d’abord ma candidature</Row>}
        <button
          className="btn"
          disabled={!s.applied || s.docs.length !== documents.length}
          onClick={() => {
            update({ fileStatus: 'En vérification' })
            go('verification')
          }}
        >
          Simuler l’envoi du dossier
        </button>
      </Panel>
    )
  return (
    <Panel>
      <Tag>Étape 3 / 3</Tag>
      <h2>{s.fileStatus}</h2>
      <p>
        {s.fileStatus === 'Validé'
          ? 'Dossier validé en simulation. Aucun profil réellement publié.'
          : 'Ton profil reste privé tant que les contrôles ne sont pas terminés.'}
      </p>
      {documents.map((d) => (
        <div key={d} className="spread">
          <strong>{d}</strong>
          <small>{s.docs.includes(d) ? 'Pièce simulée' : 'À fournir'}</small>
        </div>
      ))}
      <Row to="justificatifs">Revoir mes pièces</Row>
      <Row to="banque">Compte de paiement</Row>
      <CTA to="tableau">Voir un exemple d’espace validé</CTA>
    </Panel>
  )
}
function Agenda() {
  const { s, update, page } = useStudio()
  const edit = page === 'disponibilites'
  return (
    <Panel>
      <div className="spread">
        <h3>6 au 12 septembre 2027</h3>
        <CTA to={edit ? 'agenda' : 'disponibilites'} className="light">
          {edit ? 'Mon agenda' : 'Mes disponibilités'}
        </CTA>
      </div>
      <p>
        {edit
          ? 'Touche une case pour ouvrir ou fermer un créneau.'
          : 'Retrouve tes créneaux ouverts et les réservations simulées avec Inès.'}
      </p>
      <div className="calendar-scroll">
        <div className="calendar">
          <span />
          {days.map((d) => (
            <strong key={d}>{d}</strong>
          ))}
          {hours.map((h, t) => (
            <div className="contents" key={h}>
              <strong>{h}</strong>
              {days.map((day, d) => {
                const key = `${d}-${t}`
                const active = s.slots.includes(key)
                const session = s.sessions.findIndex(
                  (b) => b.id === 'ines' && b.day === d && b.time === t && b.status === 'À venir',
                )
                if (session >= 0)
                  return (
                    <Link
                      key={key}
                      to="detail"
                      className="booked"
                      onClick={() => update({ selected: session })}
                    >
                      Séance
                    </Link>
                  )
                return (
                  <button
                    key={key}
                    aria-label={`${day} à ${h}`}
                    aria-pressed={active}
                    disabled={!edit}
                    onClick={() =>
                      update({ slots: active ? s.slots.filter((x) => x !== key) : [...s.slots, key] })
                    }
                  >
                    {active ? 'Libre' : edit ? <Plus size={16} /> : '·'}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
      {edit && (
        <SavedForm>
          <div className="pair">
            <label>
              Temps entre deux séances (min)
              <input name="pause" type="number" min="0" defaultValue={s.settings.pause || '15'} />
            </label>
            <label>
              Réservation
              <select name="mode" defaultValue={s.settings.mode}>
                <option>Instantanée</option>
                <option>Sur demande</option>
              </select>
            </label>
          </div>
          <label>
            Absence à partir du
            <input type="date" name="away" defaultValue={s.settings.away} />
          </label>
        </SavedForm>
      )}
    </Panel>
  )
}
function Rates() {
  const { s, update, page } = useStudio()
  const central = page === 'commissions'
  const price = s.prices[0]
  return (
    <div className="split">
      <Panel>
        <h3>{central ? 'Taux proposés' : 'Séance individuelle · 60 min'}</h3>
        <Form
          save={(v) => {
            if (central)
              update({ rates: [+v.normal, +v.direct], notice: 'Taux de démonstration mis à jour.' })
            else
              update({
                prices: [+v.price, ...s.prices.slice(1)],
                settings: { ...s.settings, policy: v.policy },
                notice: 'Tarif modifié sur la fiche d’Inès.',
              })
          }}
        >
          {central ? (
            <>
              {['normal', 'direct'].map((key, i) => (
                <label key={key}>
                  {i ? 'Lien personnel' : 'Plateforme'} (%)
                  <input
                    type="number"
                    name={key}
                    min="0"
                    max="100"
                    step=".1"
                    defaultValue={s.rates[i]}
                    required
                  />
                </label>
              ))}
            </>
          ) : (
            <>
              <label>
                Prix TTC en euros
                <input name="price" type="number" min="1" step=".01" required defaultValue={price} />
              </label>
              <label>
                Annulation
                <select name="policy" defaultValue={s.settings.policy}>
                  <option>Souple</option>
                  <option>Modérée</option>
                  <option>Stricte</option>
                </select>
              </label>
            </>
          )}
        </Form>
      </Panel>
      <Panel className="ink">
        <Tag>Hypothèses à confirmer</Tag>
        <h3>Sur {money(price)} payés</h3>
        {s.rates.map((rate, i) => (
          <div key={i} className="stack">
            <p>
              {i ? 'Ton lien' : 'Train Time'} · Commission de {rate} %
            </p>
            <h2>{money(net({ ...s.booking, price, invited: !!i }, s.rates))}</h2>
          </div>
        ))}
        <small>Montant reversé au coach après commission.</small>
        <Row to={central ? 'tarifs' : 'invitation'}>
          {central ? 'Voir les tarifs' : 'Mon lien personnel'}
        </Row>
      </Panel>
    </div>
  )
}
export function Finance() {
  const { s, page, update } = useStudio()
  const admin = ['finances', 'export'].includes(page)
  const entries = s.sessions.map((b, i) => ({ b, i })).filter(({ b }) => admin || b.id === 'ines')
  const completed = entries.filter(({ b }) => b.status === 'Terminée')
  return (
    <div className="stack">
      <Panel className="ink">
        <Tag>Simulation · Septembre 2027</Tag>
        {completed.length ? (
          <>
            <h2>
              {money(
                completed.reduce(
                  (sum, { b }) => sum + (admin ? b.price - net(b, s.rates) : net(b, s.rates)),
                  0,
                ),
              )}
            </h2>
            <p>{admin ? 'Commissions' : 'Net après commission'} sur les séances terminées</p>
          </>
        ) : (
          <h3>Aucun versement à ce stade</h3>
        )}
        {!admin && (
          <div className="actions">
            <Link className="chip" to="versements">
              Versements
            </Link>
            <Link className="chip" to="factures">
              Factures
            </Link>
            <Link className="chip" to="tarifs">
              Tarifs
            </Link>
          </div>
        )}
      </Panel>
      <Panel>
        <h3>{titles[page]}</h3>
        {entries.length ? (
          entries.map(({ b, i }) => (
            <Link className="row" key={i} to="recu" onClick={() => update({ selected: i })}>
              <div>
                {days[b.day]} · {b.sport} · {b.status}
                <small>
                  Brut {money(b.price)} · Commission théorique {money(b.price - net(b, s.rates))}
                </small>
              </div>
              <strong>{money(net(b, s.rates))} net prévu</strong>
            </Link>
          ))
        ) : (
          <p>Les séances payées dans cette démo apparaîtront ici.</p>
        )}
        {(page === 'export' || page === 'factures') && (
          <>
            <small>Relevé de démonstration, non déclaratif. Aucune transmission.</small>
            <button className="btn light" onClick={() => window.print()}>
              <Printer size={17} />
              Imprimer le relevé
            </button>
          </>
        )}
        {admin ? (
          <Row to="commissions">Régler les commissions</Row>
        ) : (
          <Row to="banque">Compte de paiement</Row>
        )}
      </Panel>
    </div>
  )
}
export function CoachPages() {
  const { page, s } = useStudio()
  if (['candidature', 'justificatifs', 'verification'].includes(page)) return <Application />
  if (page === 'agenda' || page === 'disponibilites') return <Agenda />
  if (page === 'tarifs' || page === 'commissions') return <Rates />
  if (page === 'planning') return <Sessions />
  if (page === 'conversations') return <Messages />
  if (page === 'demandes')
    return (
      <Empty title="Pas de demande en attente">
        <p>Les réservations sur demande attendront ici ta confirmation.</p>
        <CTA to="disponibilites">Ouvrir mes créneaux</CTA>
      </Empty>
    )
  if (page === 'retours')
    return (
      <Empty title="Aucun avis publié">
        <p>Tu pourras répondre aux avis laissés après une séance payée et réalisée.</p>
        <CTA to="vitrine">Mon profil</CTA>
      </Empty>
    )
  if (page === 'vitrine')
    return (
      <div className="split">
        <Panel>
          <div className="identity">
            <Photo name="ines" />
            <h2>Inès M.</h2>
          </div>
          <SavedForm button="Enregistrer le brouillon">
            <label>
              Ma présentation
              <textarea name="intro" defaultValue={s.settings.intro || coaches[0].desc} />
            </label>
            <label>
              Ma zone
              <input name="area" defaultValue={s.settings.area || coaches[0].city} />
            </label>
            <label>
              Langues
              <input name="languages" defaultValue={s.settings.languages || 'Français, anglais'} />
            </label>
            <label>
              Publics
              <input name="audience" defaultValue={s.settings.audience || 'Débutants'} />
            </label>
            {places.slice(0, 3).map((p) => (
              <label className="check" key={p}>
                <input type="checkbox" name={p} defaultChecked />
                {p}
              </label>
            ))}
            <small>
              Seuls les lieux déclarés sont proposés. Aucune salle partenaire disponible dans cette
              démo.
            </small>
          </SavedForm>
        </Panel>
        <Panel>
          <Note>Ce brouillon ne modifie pas le profil fictif déjà vérifié.</Note>
          <Row to="fiche" param="ines">
            Voir l’exemple public
          </Row>
          <Row to="tarifs">Modifier le tarif</Row>
          <Row to="verification">Vérification</Row>
        </Panel>
      </div>
    )
  if (page === 'invitation')
    return (
      <Panel>
        <Tag>Lien personnel</Tag>
        <h2>
          Invite tes clients<span>.</span>
        </h2>
        <p>
          Ce lien ouvre directement ta fiche. Le taux réduit de {s.rates[1]} % est une hypothèse à
          confirmer.
        </p>
        <Copy path={address('fiche', 'ines:direct')} />
        <Row to="fiche" param="ines:direct">
          Tester l’invitation
        </Row>
      </Panel>
    )
  if (page === 'banque')
    return (
      <Panel>
        <h3>Identité et versements</h3>
        <Note>
          Au lancement, ces contrôles passeront par Stripe Connect. Ne saisis aucune donnée bancaire.
        </Note>
        <SavedForm button="Simuler l’activation">
          <label className="check">
            <input type="checkbox" required name="bank" defaultChecked={!!s.settings.bank} />
            Utiliser un compte de test fictif
          </label>
        </SavedForm>
        <Row to="versements">Voir mes versements</Row>
      </Panel>
    )
  if (page === 'tableau')
    return (
      <div className="stack">
        <div className="dash-banner">
          <Photo name="course" />
          <div className="stack">
            <Tag>Coach de démonstration</Tag>
            <h2>
              Bonjour Inès<span>.</span>
            </h2>
            <CTA to="disponibilites">Ouvrir un créneau</CTA>
          </div>
        </div>
        <div className="grid2">
          <Panel>
            <CalendarDays />
            <h3>Sur le terrain</h3>
            <Row to="agenda">Agenda</Row>
            <Row to="planning">Mes séances</Row>
            <Row to="demandes">Demandes à traiter</Row>
            <Row to="conversations">Messages</Row>
          </Panel>
          <Panel>
            <h3>Mon activité</h3>
            <Row to="tarifs">Tarifs</Row>
            <Row to="revenus">Revenus et versements</Row>
            <Row to="invitation">Inviter un client</Row>
            <Row to="vitrine">Profil public</Row>
            <Row to="retours">Avis reçus</Row>
          </Panel>
        </div>
      </div>
    )
  return <Finance />
}

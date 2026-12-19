import { useState } from 'react'
import {
  BadgeCheck,
  CalendarDays,
  Clock3,
  CreditCard,
  Heart,
  List,
  MapIcon,
  MapPin,
  MessageCircle,
  Printer,
  SlidersHorizontal,
  Star,
} from 'lucide-react'
import {
  address,
  coaches,
  days,
  defaultFilters,
  draft,
  go,
  hours,
  matches,
  money,
  places,
  sports,
  type Booking,
  type Coach,
  type Filters,
} from './model'
import {
  Chips,
  Copy,
  CTA,
  Empty,
  Form,
  Link,
  Note,
  Panel,
  Photo,
  Pick,
  Price,
  Row,
  Tag,
  useStudio,
} from './ui'

function HeartButton({ id }: { id: string }) {
  const { s, update } = useStudio()
  const active = s.favorites.includes(id)
  return (
    <button
      className="circle heart"
      aria-label="Favori"
      aria-pressed={active}
      onClick={() =>
        update({ favorites: active ? s.favorites.filter((x) => x !== id) : [...s.favorites, id] })
      }
    >
      <Heart fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
function CoachCard({ c }: { c: Coach }) {
  const { s } = useStudio()
  return (
    <article className="coach-card">
      <Link to="fiche" param={c.id}>
        <Photo name={c.id} />
        <div className="stack">
          <h3>
            {c.name} <BadgeCheck size={20} />
          </h3>
          <strong>{c.sports.join(' · ')}</strong>
          <small>
            <MapPin size={15} />
            {c.city} · {c.places.map((i) => places[i]).join(', ')}
          </small>
          <div className="spread">
            <Price amount={s.prices[coaches.indexOf(c)]} />
            <Tag>{hours[c.times[0]]}</Tag>
          </div>
        </div>
      </Link>
      <HeartButton id={c.id} />
    </article>
  )
}
function SearchPage() {
  const { page, s, update } = useStudio()
  const [more, set] = useState(false)
  const [sort, sortBy] = useState('Pertinence')
  const map = page === 'carte'
  const f = s.filters
  function filter(key: keyof Filters, val: string) {
    update({ filters: { ...f, [key]: val } })
  }
  const price = (c: Coach) => s.prices[coaches.indexOf(c)]
  const results = coaches.filter((c) =>
    page === 'favoris' ? s.favorites.includes(c.id) : matches(c, f, price(c)),
  )
  if (sort === 'Prix croissant') results.sort((a, b) => price(a) - price(b))
  if (page === 'favoris')
    return results.length ? (
      <div className="cards">
        {results.map((c) => (
          <CoachCard c={c} key={c.id} />
        ))}
      </div>
    ) : (
      <Empty title="Garde tes coups de cœur">
        <p>Touche le cœur sur une fiche pour la retrouver ici.</p>
        <CTA to="recherche">Trouver un coach</CTA>
      </Empty>
    )
  const fields = (key: keyof Filters, label: string, items: string[], all = 'Tout') => (
    <Pick items={items} value={f[key]} set={(v) => filter(key, v)} label={label} all={all} />
  )
  return (
    <div className="stack">
      <Panel>
        <div className="filters">
          {fields(
            'sport',
            'Sport',
            sports.map(([v]) => v),
            'Tous les sports',
          )}
          <label>
            Ville
            <input
              value={f.city}
              placeholder="Île-de-France"
              onChange={(e) => filter('city', e.target.value)}
            />
          </label>
          {fields('place', 'Lieu', places, 'Tous les lieux')}
          <button className="btn light" aria-expanded={more} onClick={() => set(!more)}>
            <SlidersHorizontal size={18} />
            Filtres
          </button>
        </div>
        {more && (
          <div className="filters">
            <label>
              Budget max. (€)
              <input
                type="number"
                min="0"
                placeholder="Libre"
                value={f.max}
                onChange={(e) => filter('max', e.target.value)}
              />
            </label>
            {fields('time', 'Disponibilité', hours)}
            {fields('lang', 'Langue', ['Français', ...coaches.map((c) => c.lang)])}
            {fields('public', 'Public', ['Débutants', 'Compétiteurs', 'Seniors'])}
          </div>
        )}
        {Object.values(f).some(Boolean) && (
          <button className="under" onClick={() => update({ filters: defaultFilters })}>
            Effacer les filtres
          </button>
        )}
      </Panel>
      <div className="spread">
        <select aria-label="Tri" className="auto" value={sort} onChange={(e) => sortBy(e.target.value)}>
          <option>Pertinence</option>
          <option>Prix croissant</option>
        </select>
        <Link to={map ? 'recherche' : 'carte'} className="chip">
          {map ? <List size={17} /> : <MapIcon size={17} />}
          {map ? 'Liste' : 'Carte'}
        </Link>
      </div>
      {results.length === 0 ? (
        <Empty title="Aucun profil dans la démo">
          <p>
            Essaie un autre sport, un autre lieu ou élargis tes horaires. Aucune salle partenaire n’est
            annoncée.
          </p>
          <button className="btn" onClick={() => update({ filters: defaultFilters })}>
            Tout afficher
          </button>
        </Empty>
      ) : map ? (
        <div className="map">
          <span>Paris</span>
          {results.map((c) => (
            <Link to="fiche" param={c.id} key={c.id} className={'pin ' + c.id}>
              <MapPin size={16} />
              {c.name} · {c.city}
            </Link>
          ))}
          <small>Schéma indicatif · Aucune adresse exacte</small>
        </div>
      ) : (
        <div className="cards">
          {results.map((c) => (
            <CoachCard key={c.id} c={c} />
          ))}
        </div>
      )}
    </div>
  )
}
function Profile() {
  const { param, s, update } = useStudio()
  const [id, origin] = param.split(':')
  const c = coaches.find((x) => x.id === id) || coaches[0]
  const price = s.prices[coaches.indexOf(c)]
  const invited = origin === 'direct'
  const b = draft(c, price, s.filters.sport, invited)
  if (c.times.includes(hours.indexOf(s.filters.time))) b.time = hours.indexOf(s.filters.time)
  if (c.places.includes(places.indexOf(s.filters.place))) b.place = places.indexOf(s.filters.place)
  return (
    <div className="split">
      <Panel>
        <div className="spread">
          <Link to="recherche" className="under">
            Tous les coachs
          </Link>
          <HeartButton id={c.id} />
        </div>
        <div className="identity">
          <Photo name={c.id} />
          <div>
            <h2>{c.name}</h2>
            <p>{c.sports.join(' · ')}</p>
          </div>
        </div>
        <Note>
          Profil fictif vérifié dans la démo · Diplôme, carte professionnelle et assurance contrôlés.
        </Note>
        <h3>Mon approche</h3>
        <p>{c.desc}</p>
        <strong>
          {c.public} · Français, {c.lang.toLowerCase()}
        </strong>
        <p>
          {c.city} · {c.places.map((i) => places[i]).join(', ')}
        </p>
        <h3>Avis vérifiés</h3>
        <p>Aucun avis à afficher. Seule une séance payée et réalisée permet de laisser un avis.</p>
        <Row to="messages" param={c.id}>
          Poser une question
        </Row>
        <Row to="signalement" param={c.id}>
          Signaler le profil
        </Row>
      </Panel>
      <Panel className="sticky">
        <Tag>{invited ? 'Invitation personnelle' : 'Séance individuelle'}</Tag>
        <Price amount={price} />
        <p>60 min · Sans frais ajoutés</p>
        <strong>Créneaux du lundi 6 septembre 2027</strong>
        <div className="flex gap-2 flex-wrap">
          {c.times.map((t) => (
            <Link
              key={t}
              to="reservation"
              className="chip"
              onClick={() => update({ booking: { ...b, time: t } })}
            >
              {hours[t]}
            </Link>
          ))}
        </div>
        <CTA to="reservation" onClick={() => update({ booking: b })}>
          Choisir ma séance
        </CTA>
        <Copy path={address('fiche', param)} />
      </Panel>
    </div>
  )
}
export function Summary({ b }: { b: Booking }) {
  const c = coaches.find((x) => x.id === b.id)!
  return (
    <div className="summary stack">
      <div className="identity mini">
        <Photo name={c.id} />
        <div>
          <h3>{b.sport}</h3>
          {c.name} · {c.city}
        </div>
      </div>
      <div>
        <CalendarDays />
        {days[b.day]} septembre 2027
      </div>
      <div>
        <Clock3 />
        {hours[b.time]} · 60 min
      </div>
      <div>
        <MapPin />
        {places[b.place]}
        {b.place === 0 ? ` · ${c.area}` : ''}
      </div>
      <div className="spread">
        <strong>Total</strong>
        <Price amount={b.price} />
      </div>
    </div>
  )
}
function BookingPage() {
  const { page, s, update } = useStudio()
  const moving = page === 'report'
  const b = moving ? s.sessions[s.selected] : s.booking
  const [day, chooseDay] = useState(b?.day ?? 0)
  const [time, chooseTime] = useState(b?.time ?? 0)
  const [method, setMethod] = useState('Carte')
  if (!b || (moving && b.status !== 'À venir')) return <NoSession />
  const c = coaches.find((x) => x.id === b.id)!
  const next = { ...b, day, time }
  const conflict = s.sessions.some(
    (slot, i) =>
      (!moving || s.selected !== i) &&
      slot.status === 'À venir' &&
      slot.day === day &&
      slot.time === time,
  )
  function submit() {
    if (conflict) return
    if (moving) {
      update({
        sessions: s.sessions.map((v, i) => (i === s.selected ? next : v)),
        notice: 'Créneau modifié dans la démo.',
      })
      go('detail')
    } else if (page === 'paiement') {
      update({ sessions: [next, ...s.sessions], selected: 0 })
      go('confirmation')
    } else {
      update({ booking: next })
      go('paiement')
    }
  }
  return (
    <div className="split">
      {page === 'paiement' ? (
        <Panel>
          <Tag>Étape 2 / 2</Tag>
          <h2>Comment payer ?</h2>
          <Chips items={['Carte', 'Apple Pay', 'Google Pay']} selected={method} change={setMethod} />
          <div className="payment-card">
            <CreditCard />
            <strong>{method} de démonstration</strong>
            <span>Aucun débit · Aucune donnée bancaire</span>
          </div>
          <Note>
            Le versement au coach intervient après la séance. Si elle n’a pas lieu, signale-le depuis «
            Mes séances ».
          </Note>
          <Row to="reservation">Modifier la réservation</Row>
        </Panel>
      ) : (
        <Panel>
          <Tag>{moving ? 'Nouveau créneau' : 'Étape 1 / 2'}</Tag>
          {!moving && (
            <>
              <h3>Ta discipline</h3>
              <Chips
                items={c.sports}
                selected={b.sport}
                change={(sport) => update({ booking: { ...b, sport } })}
              />
              <h3>Où veux-tu t’entraîner ?</h3>
              <Chips
                items={c.places.map((i) => places[i])}
                selected={places[b.place]}
                change={(v) => update({ booking: { ...b, place: places.indexOf(v) } })}
              />
              <small>
                {
                  [
                    'Point de rendez-vous précisé après paiement.',
                    'Adresse à partager en privé après réservation.',
                    'Lien communiqué après réservation.',
                  ][b.place]
                }
              </small>
            </>
          )}
          <h3>Septembre 2027</h3>
          <Chips items={days} selected={days[day]} change={(v) => chooseDay(days.indexOf(v))} />
          <h3>Heure de Paris</h3>
          <Chips
            items={c.times.map((i) => hours[i])}
            selected={hours[time]}
            change={(v) => chooseTime(hours.indexOf(v))}
          />
        </Panel>
      )}
      <Panel>
        <Summary b={next} />
        <small>
          Annulation {b.id === 'ines' && s.settings.policy ? s.settings.policy.toLowerCase() : 'souple'}{' '}
          dans cet exemple. Le remboursement dépend des règles du coach ou de l’examen du litige.
        </small>
        {conflict ? (
          <Note>
            Tu as déjà une séance à cette heure. Choisis un autre créneau.{' '}
            {page === 'paiement' && (
              <Link to="reservation" className="under">
                Modifier
              </Link>
            )}
          </Note>
        ) : (
          <button className="btn" onClick={submit}>
            {moving
              ? 'Confirmer le changement'
              : page === 'paiement'
                ? `Simuler le paiement de ${money(b.price)}`
                : 'Continuer vers le paiement'}
          </button>
        )}
      </Panel>
    </div>
  )
}
function NoSession() {
  const { s, page, update } = useStudio()
  const past = page === 'historique' || page === 'avis'
  function example() {
    const booking = draft(coaches[0], s.prices[0])
    if (past) booking.status = 'Terminée'
    update({
      sessions: [booking, ...s.sessions],
      selected: 0,
      notice: 'Exemple chargé dans la démo. Aucun débit.',
    })
  }
  return (
    <Empty title={past ? 'Aucune séance terminée' : 'Pas de séance à afficher'}>
      <p>Essaie le parcours complet ou ouvre cet écran avec un exemple de séance payée en démo.</p>
      <button className="btn" onClick={example}>
        Simuler une séance {past ? 'terminée' : 'payée'}
      </button>
      <CTA to="recherche" className="light">
        Trouver mon coach
      </CTA>
    </Empty>
  )
}
export function Sessions() {
  const { s, page, update } = useStudio()
  const history = page === 'historique'
  const list = s.sessions
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => (page === 'planning' ? b.id === 'ines' : history === (b.status !== 'À venir')))
  return (
    <div className="stack">
      {page !== 'planning' && (
        <div className="actions">
          <Link to="seances" className={'chip ' + (!history ? 'active' : '')}>
            À venir
          </Link>
          <Link to="historique" className={'chip ' + (history ? 'active' : '')}>
            Historique
          </Link>
        </div>
      )}
      {list.length ? (
        <div className="grid2">
          {list.map(({ b, i }) => (
            <Panel key={i}>
              <Tag>{b.status}</Tag>
              <Summary b={b} />
              <CTA to="detail" onClick={() => update({ selected: i })}>
                Voir le détail
              </CTA>
            </Panel>
          ))}
        </div>
      ) : (
        <NoSession />
      )}
    </div>
  )
}
function Session() {
  const { page, s, update } = useStudio()
  const [stars, rate] = useState(0)
  const b = s.sessions[s.selected]
  if (!b || (['confirmation', 'annulation'].includes(page) && b.status !== 'À venir'))
    return <NoSession />
  const done = b.status === 'Terminée'
  const reviewed = s.reviews.includes(s.sessions.length - s.selected)
  function change(status: Booking['status']) {
    update({ sessions: s.sessions.map((item, i) => (s.selected === i ? { ...item, status } : item)) })
    go('detail')
  }
  return (
    <div className="split">
      <Panel>
        <Tag>{page === 'recu' ? 'Reçu de démonstration' : b.status}</Tag>
        <Summary b={b} />
        {page === 'recu' ? (
          <>
            <p>Simulation sans valeur comptable · {b.status}</p>
            <button className="btn" onClick={() => window.print()}>
              <Printer size={17} />
              Imprimer
            </button>
          </>
        ) : (
          <Row to="recu">Voir le reçu</Row>
        )}
      </Panel>
      {page === 'annulation' && b.status === 'À venir' ? (
        <Panel>
          <h3>Annuler cette séance ?</h3>
          <p>
            Le montant remboursé dépend des règles du coach. Aucun débit ni remboursement réel dans
            cette démo.
          </p>
          <button className="btn" onClick={() => change('Annulée')}>
            Confirmer l’annulation
          </button>
          <Row to="detail">Garder ma séance</Row>
        </Panel>
      ) : page === 'avis' && done && !reviewed ? (
        <Panel>
          <h3>Comment s’est passée ta séance ?</h3>
          <div className="actions">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} aria-label={`${n} sur 5`} onClick={() => rate(n)}>
                <Star fill={stars >= n ? '#ff692e' : 'none'} />
              </button>
            ))}
          </div>
          <textarea aria-label="Ton avis" placeholder="Ton retour sur la séance…" />
          <button
            disabled={!stars}
            className="btn"
            onClick={() => {
              update({
                reviews: [...s.reviews, s.sessions.length - s.selected],
                notice: 'Avis simulé, rien n’a été publié.',
              })
              go('detail')
            }}
          >
            Simuler l’envoi
          </button>
        </Panel>
      ) : (
        <Panel>
          {page === 'confirmation' && (
            <>
              <h2>
                C’est réservé<span>.</span>
              </h2>
              <p>Paiement simulé, aucune somme débitée.</p>
            </>
          )}
          <Row to="seances">Mes séances</Row>
          <Row to="messages" param={b.id}>
            Écrire au coach
          </Row>
          {b.status === 'À venir' && (
            <>
              <Row to="report">Changer de créneau</Row>
              <Row to="annulation">Annuler la séance</Row>
              <button className="btn light" onClick={() => change('Terminée')}>
                Simuler la fin de séance
              </button>
            </>
          )}
          {done && !reviewed && <CTA to="avis">Laisser un avis</CTA>}
          {b.status === 'En litige' ? (
            <Row to="suivi">Suivre le litige</Row>
          ) : (
            <Row to="signalement" param="seance">
              Signaler un problème
            </Row>
          )}
        </Panel>
      )}
    </div>
  )
}
export function Messages() {
  const { s, update, param, page } = useStudio()
  const coach = page === 'conversations'
  const c = coaches.find((x) => x.id === param) || coaches[0]
  const thread = s.chats[c.id] || []
  const [text, set] = useState('')
  const paid = s.sessions.some((b) => b.id === c.id)
  return (
    <div className="split">
      <Panel>
        <h3>Conversations</h3>
        {coach ? (
          <strong>Élève de démo</strong>
        ) : (
          coaches.map((x) => (
            <Row key={x.id} to="messages" param={x.id}>
              {x.name} · {x.sports[0]}
            </Row>
          ))
        )}
      </Panel>
      <Panel>
        <h3>
          <MessageCircle size={20} />
          {coach ? 'Élève de démo' : c.name}
        </h3>
        {!paid && <small>Les coordonnées sont masquées avant la première réservation payée.</small>}
        <div className="chat" aria-live="polite">
          {thread.length ? (
            thread.map((msg, i) => (
              <p key={i} className={msg.startsWith(coach ? 'C' : 'E') ? 'mine' : ''}>
                {msg.slice(1)}
              </p>
            ))
          ) : (
            <small>Commence la conversation. Les messages restent dans cette démo.</small>
          )}
        </div>
        <Form
          button="Envoyer en démo"
          save={() => {
            if (!text.trim()) return
            const content = !paid
              ? text.replace(/\S+@\S+|(?:\+?\d[\d .()-]*){8,}/g, '[coordonnées masquées]')
              : text
            update({ chats: { ...s.chats, [c.id]: [...thread, (coach ? 'C' : 'E') + content] } })
            set('')
          }}
        >
          <input
            required
            aria-label="Message"
            value={text}
            onChange={(e) => set(e.target.value)}
            placeholder="Écris ton message…"
          />
        </Form>
        <Row to="signalement" param="message">
          Signaler un message
        </Row>
      </Panel>
    </div>
  )
}
export function Student() {
  const { s, page, param, update } = useStudio()
  if (['recherche', 'carte', 'favoris'].includes(page)) return <SearchPage />
  if (page === 'fiche') return <Profile />
  if (['reservation', 'paiement', 'report'].includes(page)) return <BookingPage />
  if (['seances', 'historique'].includes(page)) return <Sessions />
  if (page === 'messages') return <Messages />
  if (page === 'signalement')
    return (
      <Panel>
        <Form
          button="Simuler le signalement"
          save={(v) => {
            const session = param === 'seance' && s.sessions[s.selected]
            update({
              reported: true,
              ticket: v.reason,
              sessions: session
                ? s.sessions.map((b, i) => (i === s.selected ? { ...b, status: 'En litige' } : b))
                : s.sessions,
            })
            go('suivi')
          }}
        >
          <label>
            Motif
            <select name="reason">
              {param === 'seance' && <option>Séance non réalisée</option>}
              <option>Comportement inapproprié</option>
              <option>Autre problème</option>
            </select>
          </label>
          <label>
            Que s’est-il passé ?
            <textarea required placeholder="Utilise uniquement des informations fictives." />
          </label>
          <Note>
            Aucun signalement ne sera transmis. Pour une séance contestée, le versement est suspendu
            pendant l’examen.
          </Note>
        </Form>
      </Panel>
    )
  if (page === 'suivi')
    return (
      <Panel>
        <Tag>{s.ticket || 'Aucun dossier'}</Tag>
        <h3>{s.ticket ? s.decision || 'En cours d’examen' : 'Pas de signalement à suivre'}</h3>
        <Row to="historique">Historique des séances</Row>
        <Row to="aide">Centre d’aide</Row>
      </Panel>
    )
  return <Session />
}

import { useState } from 'react'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  Check,
  ChevronDown,
  CreditCard,
  Menu,
  Play,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { defaultFilters, go, sports, titles, type Page } from './model'
import { CTA, Form, Link, Logo, Note, Panel, Photo, Row, Tag, useStudio } from './ui'

const navigation: [Page, string][] = [
  ['sports', 'Les sports'],
  ['concept', 'Comment ça marche'],
  ['coachs', 'Pour les coachs'],
  ['faq', 'FAQ'],
]
const questions = [
  [
    'Quand pourrai-je réserver ?',
    'La bêta est prévue en juin 2027, puis l’ouverture au public en septembre 2027 en Île-de-France. Avant cette date, tu peux explorer la démo.',
  ],
  [
    'Comment les coachs seront-ils vérifiés ?',
    'Avant de publier un profil, Train Time contrôlera le diplôme, la carte professionnelle et l’attestation d’assurance du coach.',
  ],
  [
    'Est-ce que je peux choisir ma salle ?',
    'Uniquement si le coach la propose. Beaucoup de salles refusent les coachs extérieurs. Les lieux disponibles seront précisés sur chaque fiche : chez toi, en extérieur, en salle partenaire ou en visio.',
  ],
  [
    'Quel sera le prix d’une séance ?',
    'Le coach fixe son tarif. Tu vois le prix total avant de payer, sans frais de service ajoutés côté élève.',
  ],
  [
    'Et si la séance n’a pas lieu ?',
    'Signale le problème depuis la réservation. Le versement sera suspendu pendant l’examen de la demande. Le remboursement dépendra des conditions d’annulation ou de la décision prise après examen.',
  ],
  [
    'Qui peut publier un avis ?',
    'Seul un élève ayant payé et réalisé une séance sur Train Time pourra donner son avis sur cette séance.',
  ],
  [
    'Je suis coach, comment rejoindre Train Time ?',
    'Choisis le parcours coach sur la liste d’attente. À l’ouverture des candidatures, prépare ton diplôme, ta carte professionnelle et ton assurance. Aucune pièce n’est demandée aujourd’hui.',
  ],
]
export function Header() {
  const [open, set] = useState(false)
  const { page } = useStudio()
  return (
    <header
      className={'topbar ' + (page === 'accueil' ? 'overlay ' : '') + (open ? 'opened' : '')}
      onKeyDown={(e) => {
        if (e.key === 'Escape') set(false)
      }}
    >
      <div className="wrap">
        <Logo />
        <nav aria-label="Navigation principale" onClick={() => set(false)}>
          {navigation.map(([key, name]) => (
            <Link key={key} to={key}>
              {name}
            </Link>
          ))}
          <Link className="mobile" to="plan">
            Plan des écrans
          </Link>
        </nav>
        <Link to="demo" className="btn white demo-link">
          <Play size={15} fill="currentColor" />
          Explorer la démo
        </Link>
        <button className="mobile" aria-label="Menu" aria-expanded={open} onClick={() => set(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
export function Footer() {
  return (
    <footer>
      <div className="wrap stack">
        <div className="spread">
          <Logo />
          <CTA to="plan" className="outline">
            Plan des écrans
          </CTA>
        </div>
        <div className="footer-links">
          <Link to="mentions">Mentions légales</Link>
          <Link to="conditions">Conditions générales</Link>
          <Link to="confidentialite">Confidentialité</Link>
          <Link to="cookies">Cookies</Link>
          <Link to="aide">Aide</Link>
          <span>Prototype local · Aucun envoi</span>
        </div>
      </div>
    </footer>
  )
}

function Hero() {
  const [slide, setSlide] = useState(0)
  const frames = [
    ['course', 'Running'],
    ['ring', 'Boxe'],
    ['court', 'Tennis'],
  ]
  return (
    <section className="hero">
      <Photo key={slide} name={frames[slide][0]} className="hero-visual" />
      <div className="wrap hero-inner">
        <div className="pitch">
          <div className="kicker">
            <i />
            Bêta en juin 2027 <b /> Île-de-France
          </div>
          <h1>
            Ton coach.
            <br />
            <em>Ton rythme.</em>
          </h1>
          <p>
            Trouve un coach sportif vérifié et réserve ta séance
            <br className="desktop" /> au bon créneau, au bon endroit.
          </p>
          <div className="actions">
            <CTA to="attente" param="eleve">
              Rejoindre la liste d’attente
            </CTA>
            <Link to="coachs" className="btn outline">
              Je suis coach
            </Link>
          </div>
        </div>
        <div className="spread hero-controls">
          <button
            className="scroll-link"
            onClick={() => document.getElementById('disciplines')?.scrollIntoView()}
          >
            <ArrowDown size={17} />
            Découvrir
          </button>
          <div className="carousel" aria-label="Visuels sportifs">
            <span className="counter" aria-live="polite">
              <span className="sr-only">{frames[slide][1]}</span>0{slide + 1}
              <span className="track">
                <i style={{ width: `${((slide + 1) * 100) / frames.length}%` }} />
              </span>
              <span>03</span>
            </span>
            <button
              className="circle"
              aria-label="Sport précédent"
              onClick={() => setSlide((slide + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            <button
              className="circle"
              aria-label="Sport suivant"
              onClick={() => setSlide((slide + 1) % 3)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
function Disciplines({ full = false }: { full?: boolean }) {
  const { update } = useStudio()
  return (
    <div className="sport-list">
      {sports.map(([sport, picture]) => (
        <Link
          key={sport}
          className="cover"
          to={full ? 'recherche' : 'attente'}
          param={full ? '' : sport}
          onClick={() => update({ filters: { ...defaultFilters, sport } })}
        >
          <Photo name={picture} />
          <span>{sport}</span>
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  )
}
const steps = [
  [
    Search,
    'Trouve ton coach',
    'Choisis ton sport et ta ville. Compare les lieux, les tarifs et les disponibilités sur chaque profil.',
  ],
  [
    CalendarCheck2,
    'Choisis ton créneau',
    'Sélectionne une heure et l’un des lieux proposés par le coach. Tu connais le prix total avant de payer.',
  ],
  [
    CreditCard,
    'Entraîne-toi',
    'Paie en ligne. Le coach reçoit son versement après la séance. Un souci ? Signale-le depuis ta réservation.',
  ],
] as const
function Steps() {
  return (
    <div className="steps">
      {steps.map(([Icon, title, copy], i) => (
        <article key={title}>
          <div className="spread">
            <Icon size={32} />
            <span>0{i + 1}</span>
          </div>
          <h3>{title}</h3>
          <p>{copy}</p>
        </article>
      ))}
    </div>
  )
}
export function FAQ() {
  return (
    <div className="questions">
      {questions.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <ChevronDown size={19} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  )
}
export function Home() {
  return (
    <>
      <Hero />
      <section className="wrap section" id="disciplines">
        <div className="spread section-head">
          <h2>
            Choisis ton sport<span>.</span>
          </h2>
          <Link to="sports" className="under">
            Tous les sports <ArrowUpRight size={18} />
          </Link>
        </div>
        <Disciplines />
      </section>
      <section className="wrap section">
        <div className="spread section-head">
          <h2>
            Comment ça marche<span> ?</span>
          </h2>
          <Link to="confiance" className="under">
            <ShieldCheck size={18} />
            Nos engagements
          </Link>
        </div>
        <Steps />
      </section>
      <section className="coach-band">
        <Photo name="duo" alt="Une coach et un coureur sur une piste" />
        <div className="stack">
          <div className="kicker">
            <i />
            Côté coach
          </div>
          <h2>
            Plus de temps
            <br />
            sur le terrain<span>.</span>
          </h2>
          <p>Fixe ton prix, ouvre tes créneaux et retrouve tes paiements au même endroit.</p>
          <CTA to="coachs" className="white">
            Découvrir l’espace coach
          </CTA>
        </div>
      </section>
      <section className="wrap section faq-grid">
        <div>
          <h2>
            Des questions<span> ?</span>
          </h2>
          <CTA to="attente">Rejoindre la liste</CTA>
        </div>
        <FAQ />
      </section>
    </>
  )
}
function Waitlist() {
  const { param, s, update } = useStudio()
  const [coach, set] = useState(param === 'coach')
  return (
    <div className="split wait">
      <Photo name={coach ? 'duo' : 'course'} className="poster" />
      <div className="stack">
        <Tag>Île-de-France · Septembre 2027</Tag>
        <h1>
          Sur la liste<span>.</span>
        </h1>
        <p>
          Indique ce qui t’intéresse pour être prévenu de l’ouverture. La bêta est prévue en juin 2027.
        </p>
        <div className="segments">
          {['Je cherche un coach', 'Je suis coach'].map((v, i) => (
            <button key={v} aria-pressed={coach === !!i} onClick={() => set(!!i)}>
              {v}
            </button>
          ))}
        </div>
        <Form
          button="Simuler mon inscription"
          save={() => {
            update({ role: coach ? 'Coach' : 'Élève' })
            go('bienvenue')
          }}
        >
          <label>
            Ton e-mail
            <input required type="email" placeholder="toi@exemple.fr" autoComplete="off" />
          </label>
          <div className="pair">
            <label>
              {coach ? 'Ta discipline' : 'Ton sport'}
              <input
                list="sport-options"
                placeholder="Ex. Tennis"
                defaultValue={sports.find(([sport]) => sport === param)?.[0] || s.filters.sport}
              />
            </label>
            <label>
              Ta ville
              <input placeholder="Ex. Paris" />
            </label>
          </div>
          <datalist id="sport-options">
            {sports.map(([sport]) => (
              <option key={sport}>{sport}</option>
            ))}
          </datalist>
          <label className="check">
            <input type="checkbox" required />
            Je souhaite recevoir les nouvelles du lancement.
          </label>
          <small>
            Maquette uniquement. Utilise une adresse fictive. Aucune donnée ne sera conservée ou
            envoyée.
          </small>
        </Form>
      </div>
    </div>
  )
}
const legal = {
  mentions:
    'Projet porté par Andrys Magar, Magar Développement. Les coordonnées de l’éditeur, son statut et les informations d’hébergement restent à compléter avant publication.',
  conditions:
    'Les comptes seront réservés aux adultes au lancement. Le coach fixe le prix et les lieux proposés. Le remboursement dépendra des conditions affichées avant le paiement ou de l’examen du litige.',
  confidentialite:
    'La liste d’attente servira à informer les personnes inscrites de l’ouverture. Les durées de conservation et les modalités d’exercice des droits restent à préciser. Le prototype n’envoie aucune donnée.',
  cookies:
    'Le prototype ne dépose aucun cookie publicitaire ou de mesure d’audience. Les préférences ci-dessous ne concernent que la simulation.',
}
export function PublicPage() {
  const { page, s, update } = useStudio()
  if (page === 'accueil') return <Home />
  if (page === 'attente') return <Waitlist />
  if (page === 'bienvenue')
    return (
      <Panel className="empty">
        <Check size={42} />
        <h1>
          Inscription simulée<span>.</span>
        </h1>
        <p>
          Parcours {s.role.toLowerCase()} · Aucune adresse enregistrée. Découvre maintenant les écrans
          prévus pour la bêta.
        </p>
        <CTA to={s.role === 'Coach' ? 'candidature' : 'recherche'}>Explorer la démo</CTA>
      </Panel>
    )
  if (page === 'coachs')
    return (
      <div className="split wait">
        <Photo name="duo" className="poster" />
        <div className="stack">
          <Tag>Pour les coachs</Tag>
          <h1>
            Ton terrain<span>.</span>
            <br />
            Tes règles<span>.</span>
          </h1>
          <p>
            Garde la main sur ton tarif, tes horaires et les lieux où tu exerces. Partage ton lien
            personnel avec tes clients ou accueille de nouveaux élèves.
          </p>
          <Note>
            Ton profil ne sera visible qu’après contrôle de ton diplôme, de ta carte professionnelle et
            de ton assurance.
          </Note>
          <p>
            La commission est déduite du versement après la séance. Un taux réduit est envisagé pour tes
            propres clients.
          </p>
          <CTA to="attente" param="coach">
            Rejoindre la liste coach
          </CTA>
          <Row to="candidature">Simuler ma candidature</Row>
          <Row to="tableau">Visiter l’espace coach</Row>
        </div>
      </div>
    )
  return (
    <div className="stack roomy">
      <h1>
        {titles[page]}
        <span>.</span>
      </h1>
      {page === 'concept' && (
        <>
          <Steps />
          <CTA to="recherche">Essayer le parcours élève</CTA>
          <Row to="confiance">Nos engagements</Row>
        </>
      )}
      {page === 'faq' && <FAQ />}
      {page === 'sports' && (
        <>
          <p>
            Explore un sport dans la démo. Les profils sont fictifs et le catalogue est illustratif.
          </p>
          <Disciplines full />
          <p>Ta discipline n’est pas là ? Indique-la sur la liste d’attente.</p>
        </>
      )}
      {page === 'confiance' && (
        <div className="grid3">
          {[questions[1], questions[4], questions[5]].map(([q, a]) => (
            <Panel key={q}>
              <ShieldCheck />
              <h3>{q}</h3>
              <p>{a}</p>
            </Panel>
          ))}
        </div>
      )}
      {page in legal ? (
        <Panel>
          <Tag>Brouillon à valider par un avocat</Tag>
          <p>{legal[page as keyof typeof legal]}</p>
          {page === 'cookies' && (
            <button
              className="btn"
              onClick={() => update({ notice: 'Préférence simulée : cookies essentiels uniquement.' })}
            >
              Essentiels uniquement
            </button>
          )}
          <Row to="accueil">Retour à l’accueil</Row>
        </Panel>
      ) : (
        <CTA to="attente">Rejoindre la liste d’attente</CTA>
      )}
    </div>
  )
}

import { createContext, useContext, useState, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleCheck,
  ShieldCheck,
  X,
} from 'lucide-react'
import { address, coaches, defaultFilters, draft, money, type Page, type Booking } from './model'

export function initialState() {
  return {
    filters: defaultFilters,
    favorites: [] as string[],
    prices: [45, 45, 45, 45],
    rates: [15, 5],
    booking: draft(coaches[0], 45),
    sessions: [] as Booking[],
    selected: 0,
    chats: {} as Record<string, string[]>,
    reviews: [] as number[],
    fileStatus: 'À compléter',
    docs: [] as string[],
    slots: [] as string[],
    decision: '',
    ticket: '',
    role: 'Élève',
    profile: {} as Record<string, string>,
    settings: {} as Record<string, string>,
    applied: false,
    reported: false,
    suspended: false,
    notice: '',
  }
}
export type State = ReturnType<typeof initialState>
export const Studio = createContext<{
  s: State
  update: (values: Partial<State>) => void
  page: Page
  param: string
} | null>(null)
export function useStudio() {
  const ctx = useContext(Studio)
  if (!ctx) throw new Error('Espace absent')
  return ctx
}
export function Logo() {
  return (
    <Link to="accueil" className="brand" label="Train Time, accueil">
      <svg width="55" height="37" viewBox="0 0 63 40" aria-hidden="true">
        <defs>
          <linearGradient id="fire" x1="0" y1="1" x2="1" y2="0">
            <stop stopColor="#ff3825" />
            <stop offset="1" stopColor="#ff9a24" />
          </linearGradient>
        </defs>
        <path
          fill="url(#fire)"
          d="M4 2H34L30 12H22L13 38H1L10 12H0ZM37 2H63L59 12H50L41 38H29L38 12H33ZM16 35L35 15L24 35Z"
        />
      </svg>
      TRAIN TIME
    </Link>
  )
}
type Content = { children: ReactNode; className?: string }
export function Link({
  to,
  param = '',
  children,
  className = '',
  label,
  onClick,
}: { to: Page; param?: string; label?: string; onClick?: () => void } & Content) {
  return (
    <a className={className} aria-label={label} href={address(to, param)} onClick={onClick}>
      {children}
    </a>
  )
}
export function CTA({
  to,
  param,
  children,
  className = '',
  onClick,
}: { to: Page; param?: string; onClick?: () => void } & Content) {
  return (
    <Link to={to} param={param} className={'btn ' + className} onClick={onClick}>
      {children}
      <ArrowUpRight size={19} />
    </Link>
  )
}
export function Photo({
  name,
  alt = '',
  className = '',
}: {
  name: string
  alt?: string
  className?: string
}) {
  return (
    <div
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      className={'photo ' + className}
      style={{ backgroundImage: `url("/${name}.webp")` }}
    />
  )
}
export function Panel({ children, className = '' }: Content) {
  return <section className={'panel stack ' + className}>{children}</section>
}
export function Tag({ children }: Content) {
  return <span className="tag">{children}</span>
}
export function Note({ children }: Content) {
  return (
    <div className="note">
      <ShieldCheck size={21} />
      <div>{children}</div>
    </div>
  )
}
export function Row({ to, children, param }: { to: Page; param?: string } & Content) {
  return (
    <Link to={to} param={param} className="row">
      {children}
      <ChevronRight size={18} />
    </Link>
  )
}
export function Empty({ title, children }: Content & { title: string }) {
  return (
    <Panel className="empty">
      <span className="slashes" />
      <h2>{title}</h2>
      {children}
    </Panel>
  )
}
export function Pick({
  items,
  value,
  set,
  all,
  label,
}: {
  items: string[]
  value: string
  set: (v: string) => void
  all?: string
  label: string
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        {all && <option value="">{all}</option>}
        {items.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  )
}
export function Chips({
  items,
  selected,
  change,
}: {
  items: string[]
  selected: string
  change: (v: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((x) => (
        <button
          type="button"
          key={x}
          aria-pressed={x === selected}
          className="chip"
          onClick={() => change(x)}
        >
          {x === selected && <Check size={15} />}
          {x}
        </button>
      ))}
    </div>
  )
}
export function Submit({ children }: Content) {
  return (
    <button type="submit" className="btn">
      {children}
      <ArrowRight size={18} />
    </button>
  )
}
export function Form({
  children,
  save,
  button = 'Enregistrer',
  className = '',
}: Content & { save: (data: Record<string, string>) => void; button?: string }) {
  return (
    <form
      className={'stack ' + className}
      onSubmit={(e) => {
        e.preventDefault()
        save(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>)
      }}
    >
      {children}
      <Submit>{button}</Submit>
    </form>
  )
}
export function SavedForm({ children, button = 'Enregistrer' }: Content & { button?: string }) {
  const { s, update, page } = useStudio()
  return (
    <Form
      button={button}
      save={(values) =>
        update({ settings: { ...s.settings, ...values }, notice: `${button} : simulation effectuée.` })
      }
    >
      {children}
      <input type="hidden" name={page} value="enregistré" />
    </Form>
  )
}
export function Toast() {
  const { s, update } = useStudio()
  return s.notice ? (
    <div role="status" className="toast">
      <CircleCheck size={20} />
      {s.notice}
      <button aria-label="Fermer" onClick={() => update({ notice: '' })}>
        <X size={18} />
      </button>
    </div>
  ) : null
}
export function Price({ amount }: { amount: number }) {
  return (
    <strong className="price">
      {money(amount)} <small>/ séance</small>
    </strong>
  )
}
export function Copy({ path }: { path: string }) {
  const [value, set] = useState('')
  return (
    <div className="stack">
      <button
        className="btn"
        onClick={async () => {
          const url = new URL(path, location.href).href
          try {
            await navigator.clipboard.writeText(url)
            set('Lien local copié.')
          } catch {
            set(url)
          }
        }}
      >
        Copier le lien de démo <ArrowUpRight size={18} />
      </button>
      {value && <small role="status">{value}</small>}
    </div>
  )
}

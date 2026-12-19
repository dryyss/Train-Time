'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft, LayoutGrid, UserRound } from 'lucide-react'
import { decode, groupOf, titles, type Page } from './model'
import { initialState, Link, Logo, Studio, Toast, type State } from './ui'
import { Footer, Header, PublicPage } from './public'
import { Student } from './student'
import { CoachPages } from './coach'
import { Account, Admin, Directory } from './other'

const menus: Record<string, [Page, string][]> = {
  Élève: [
    ['recherche', 'Recherche'],
    ['favoris', 'Favoris'],
    ['seances', 'Mes séances'],
    ['messages', 'Messages'],
    ['profil', 'Mon profil'],
  ],
  Coach: [
    ['tableau', 'Vue d’ensemble'],
    ['agenda', 'Agenda'],
    ['planning', 'Séances'],
    ['revenus', 'Revenus'],
    ['conversations', 'Messages'],
    ['vitrine', 'Profil public'],
  ],
  Plateforme: [
    ['pilotage', 'Pilotage'],
    ['dossiers', 'Dossiers'],
    ['moderation', 'Modération'],
    ['litiges', 'Litiges'],
    ['finances', 'Finances'],
    ['commissions', 'Commissions'],
  ],
  Compte: [
    ['profil', 'Profil'],
    ['notifications', 'Notifications'],
    ['reglages', 'Réglages'],
    ['aide', 'Aide'],
    ['recherche', 'Espace élève'],
  ],
}
function Workspace({ group, page }: { group: string; page: Page }) {
  return (
    <>
      <header className="workspace-header">
        <div className="wrap spread">
          <Logo />
          <div className="actions">
            <Link to="demo">Changer d’espace</Link>
            <Link to="plan" className="chip">
              <LayoutGrid size={16} />
              Toutes les pages
            </Link>
            <Link to="reglages" label="Réglages" className="circle">
              <UserRound />
            </Link>
          </div>
        </div>
        <nav className="wrap tabs" aria-label={`Espace ${group}`}>
          {menus[group].map(([key, label]) => (
            <Link key={key} to={key} className={page === key ? 'current' : ''}>
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <div className="demo-note">
        Démo {group.toLowerCase()} · Données fictives, aucune opération réelle
      </div>
      <main className="wrap work enter">
        <div className="work-heading">
          <Link className="under" to={menus[group][0][0]}>
            <ArrowLeft size={16} />
            Espace {group.toLowerCase()}
          </Link>
          <h1>
            {titles[page]}
            <span>.</span>
          </h1>
        </div>
        {group === 'Élève' ? (
          <Student />
        ) : group === 'Coach' ? (
          <CoachPages />
        ) : group === 'Compte' ? (
          <Account />
        ) : (
          <Admin />
        )}
      </main>
    </>
  )
}
export default function App() {
  const [[page, param], route] = useState<[Page, string]>(['accueil', ''])
  const [s, set] = useState(initialState)
  const update = (values: Partial<State>) => set((prev) => ({ ...prev, ...values }))
  useEffect(() => {
    function navigate() {
      route(decode(location.hash))
      set((prev) => ({ ...prev, notice: '' }))
    }
    navigate()
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])
  useEffect(() => {
    document.title =
      page === 'accueil' ? 'Train Time | Ton coach. Ton rythme.' : `${titles[page]} | Train Time`
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.querySelector('h1')?.setAttribute('tabindex', '-1')
    document.querySelector('h1')?.focus({ preventScroll: true })
  }, [page, param])
  useEffect(() => {
    if (!s.notice) return
    const timer = setTimeout(() => set((prev) => ({ ...prev, notice: '' })), 3800)
    return () => clearTimeout(timer)
  }, [s.notice])
  const group = groupOf(page)
  return (
    <Studio.Provider value={{ s, update, page, param }}>
      <div key={`${page}-${param}`} className="shell">
        {group && menus[group] ? (
          <Workspace group={group} page={page} />
        ) : (
          <>
            <Header />
            <main className={page === 'accueil' ? '' : 'wrap public-content enter'}>
              {group ? <PublicPage /> : <Directory />}
            </main>
          </>
        )}
        <Footer />
      </div>
      <Toast />
    </Studio.Provider>
  )
}

import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from '../app/page'
import { address, coaches, defaultFilters, draft, matches, net, pages, type Page } from '../app/model'

function visit(page: Page, param = '') {
  act(() => {
    history.replaceState(null, '', address(page, param))
    window.dispatchEvent(new Event('hashchange'))
  })
}
beforeEach(() => {
  window.scrollTo = vi.fn()
  history.replaceState(null, '', '/')
})
afterEach(cleanup)

describe('Prototype Train Time', () => {
  test('chaque destination présente un titre et une issue', () => {
    render(<App />)
    for (const page of pages) {
      visit(page)
      expect(document.querySelectorAll('h1').length, page).toBe(1)
      expect(document.querySelector('main')?.textContent?.trim().length, page).toBeGreaterThan(10)
      expect(document.querySelector('a[href="#/plan"]'), page).not.toBeNull()
    }
  })

  test('la liste coach ne conserve pas le courriel', async () => {
    render(<App />)
    visit('attente', 'coach')
    fireEvent.change(screen.getByLabelText('Ton e-mail'), { target: { value: 'test@example.com' } })
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByText('Simuler mon inscription'))
    await screen.findByText(/Parcours coach/)
    expect(document.body.textContent).not.toContain('test@example.com')
    expect(localStorage.length).toBe(0)
  })

  test('seule la fin de séance débloque le formulaire d’avis', async () => {
    render(<App />)
    visit('avis')
    expect(screen.queryByRole('textbox')).toBeNull()
    visit('fiche', 'ines')
    fireEvent.click(screen.getByText('Choisir ma séance'))
    fireEvent.click(await screen.findByText('Continuer vers le paiement'))
    fireEvent.click(await screen.findByText(/Simuler le paiement de/))
    const finish = await screen.findByText('Simuler la fin de séance')
    expect(screen.queryByText('Laisser un avis')).toBeNull()
    fireEvent.click(finish)
    fireEvent.click(await screen.findByText('Laisser un avis'))
    await screen.findByLabelText('Ton avis')
  })

  test('le dépôt incomplet ne permet pas de demander la validation', () => {
    render(<App />)
    visit('justificatifs')
    const submit = screen.getByText('Simuler l’envoi du dossier') as HTMLButtonElement
    expect(submit.disabled).toBe(true)
  })

  test('un exemple de séance reste modifiable depuis le plan', async () => {
    render(<App />)
    visit('report')
    fireEvent.click(screen.getByText('Simuler une séance payée'))
    fireEvent.click(screen.getByText('Mar. 7'))
    fireEvent.click(screen.getByText('Confirmer le changement'))
    await screen.findByText('Mar. 7 septembre 2027')
    visit('recu')
    expect(screen.getByText('Reçu de démonstration')).toBeTruthy()
  })

  test('le dossier reste privé avant le contrôle de toutes les pièces', async () => {
    render(<App />)
    visit('candidature')
    fireEvent.click(screen.getByRole('checkbox'))
    fireEvent.click(screen.getByText('Passer aux justificatifs'))
    const submit = await screen.findByText('Simuler l’envoi du dossier')
    screen.getAllByRole('button', { pressed: false }).forEach((button) => fireEvent.click(button))
    fireEvent.click(submit)
    await screen.findByText('En vérification')
    visit('dossiers')
    const accept = screen.getByText('Valider') as HTMLButtonElement
    expect(accept.disabled).toBe(true)
    screen.getAllByRole('checkbox').forEach((box) => fireEvent.click(box))
    fireEvent.click(accept)
    await screen.findByText('Validé')
  })

  test('les lieux et commissions suivent les paramètres du parcours', () => {
    const b = draft(coaches[0], 45)
    expect(net(b, [15, 5])).toBe(38.25)
    expect(net({ ...b, invited: true }, [15, 5])).toBe(42.75)
    expect(
      coaches.some((c) => matches(c, { ...defaultFilters, place: 'En salle partenaire' }, 45)),
    ).toBe(false)
  })
})

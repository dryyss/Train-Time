import { expect, test } from '@playwright/test'

import { sansDefilementHorizontal } from './aides'

const SECTIONS = [
  'titre-promesse',
  'sports',
  'comment-ca-marche',
  'lieux',
  'confiance',
  'programme-duo',
  'coachs',
  'bientot',
  'questions',
  'liste-attente',
] as const

test.describe("page d'accueil", () => {
  test('un seul titre principal, en français', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText('Ton coach. Ton rythme.')
    await expect(page.locator('[aria-labelledby="titre-promesse"]')).toContainText('au bon créneau, au bon endroit')
    await expect(page).toHaveTitle('Train Time : trouve un coach sportif vérifié en Île-de-France')
  })

  test('les photos changent à la demande et les cartes ouvrent la recherche filtrée', async ({ page }) => {
    await page.goto('/')
    const photos = page.getByRole('group', { name: 'Photos des disciplines' })
    await expect(photos).toContainText('Course à pied')
    await photos.getByRole('button', { name: 'Sport précédent' }).click()
    await expect(photos).toContainText('Tennis')
    await photos.getByRole('button', { name: 'Sport suivant' }).click()
    await expect(photos).toContainText('Course à pied')
    await page.locator('#sports').getByRole('link', { name: 'Tennis' }).click()
    // La première ouverture compile la recherche à la demande sur le serveur de développement.
    await expect(page).toHaveURL(/\/coachs\?sport=tennis$/, { timeout: 30_000 })
    await expect(page.locator('select[name="sport"]')).toHaveValue('tennis')
  })

  test('les dix sections sont présentes, dans le bon ordre', async ({ page }) => {
    await page.goto('/')
    const positions: number[] = []
    for (const id of SECTIONS) {
      const section = page.locator(`#${id}`)
      await expect(section, `section #${id}`).toHaveCount(1)
      const boite = await section.boundingBox()
      expect(boite, `section #${id} affichée`).not.toBeNull()
      positions.push((boite?.y ?? 0) + (await page.evaluate(() => window.scrollY)))
    }
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  test('repères de page : en-tête, navigation, contenu, pied de page', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('banner')).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Navigation principale' })).toBeVisible()
    await expect(page.getByRole('main')).toBeVisible()
    const pied = page.getByRole('contentinfo')
    await expect(pied).toContainText('Site en préparation. Ouverture prévue en Île-de-France en 2027.')
    await expect(pied.getByRole('link', { name: 'Mentions légales' })).toHaveAttribute('href', '/mentions-legales')
    await expect(pied.getByRole('link', { name: 'Confidentialité' })).toHaveAttribute('href', '/confidentialite')
    await expect(pied.getByRole('link', { name: 'Questions fréquentes' })).toHaveAttribute(
      'href',
      '/questions-frequentes',
    )
  })

  test('aucun taux, aucun prix chiffré, aucun mot écarté', async ({ page }) => {
    await page.goto('/')
    const texte = await page.locator('body').innerText()
    expect(texte).not.toMatch(/\d\s?%/)
    expect(texte).not.toMatch(/\d\s?€/)
    expect(texte).not.toMatch(/certifi|séquestre|garanti|tiers de confiance/i)
  })

  test('les questions fréquentes se déplient au clavier', async ({ page }) => {
    await page.goto('/')
    const premiere = page.locator('#questions details').first()
    await expect(page.locator('#questions details')).toHaveCount(11)
    await expect(premiere).not.toHaveAttribute('open', '')
    await premiere.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(premiere).toHaveAttribute('open', '')
    await expect(premiere.locator('p')).toBeVisible()
  })

  test('aucun défilement horizontal à 375 px de large', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    for (const chemin of ['/', '/questions-frequentes', '/mentions-legales', '/confidentialite']) {
      await page.goto(chemin)
      await sansDefilementHorizontal(page)
    }
  })

  test('navigation au clavier : lien d’évitement, puis le formulaire', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    const evitement = page.getByRole('link', { name: 'Aller au contenu' })
    await expect(evitement).toBeFocused()
    await expect(evitement).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#contenu$/)

    // En tabulant depuis le début du contenu, on atteint le premier champ du formulaire.
    let atteint = false
    for (let i = 0; i < 250 && !atteint; i += 1) {
      await page.keyboard.press('Tab')
      atteint = await page.evaluate(() => document.activeElement?.getAttribute('name') === 'role')
    }
    expect(atteint, 'le premier champ du formulaire est atteint au clavier').toBe(true)
    await expect(page.locator('#liste-attente')).toBeInViewport()
  })

  test("captures d'écran pour la relecture visuelle", async ({ page }, infos) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    // Fait défiler toute la page pour charger les images différées, puis revient en haut.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise((suite) => setTimeout(suite, 120))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForLoadState('networkidle')
    await page.screenshot({ path: `test-results/captures/accueil-${infos.project.name}.png`, fullPage: true })
  })
})

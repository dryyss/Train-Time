import { expect, test, type Page } from '@playwright/test'

async function ouvrirMenu(page: Page) {
  const menu = page.getByRole('navigation', { name: 'Navigation principale' }).locator('summary')
  if (await menu.isVisible()) await menu.click()
}

const EN_TETE = [
  { nom: 'Trouver un coach', href: '/coachs' },
  { nom: 'Spécialistes', href: '/specialistes' },
  { nom: 'Comment ça marche', href: '/comment-ca-marche' },
  { nom: 'Sports', href: '/sports' },
  { nom: 'Devenir coach', href: '/devenir-coach' },
] as const

const PIED_DE_PAGE = [
  '/coachs',
  '/specialistes',
  '/sports',
  '/comment-ca-marche',
  '/programme-duo',
  '/bientot',
  '/a-propos',
  '/questions-frequentes',
  '/devenir-coach',
  '/mentions-legales',
  '/confidentialite',
] as const

test.describe('navigation du site', () => {
  test("l'en-tête mène à la recherche, aux pages de contenu et à la connexion", async ({ page }) => {
    await page.goto('/')
    await ouvrirMenu(page)
    const navigation = page.getByRole('navigation', { name: 'Navigation principale' })
    for (const lien of EN_TETE) {
      await expect(navigation.getByRole('link', { name: lien.nom, exact: true })).toHaveAttribute('href', lien.href)
    }
    // Sans session : « Connexion ».
    const compte = navigation.getByTestId('lien-compte')
    await expect(compte).toHaveText('Connexion')
    await expect(compte).toHaveAttribute('href', '/connexion')
    await expect(
      page.getByRole('banner').getByRole('link', { name: /Rejoindre la liste d'attente|M'inscrire/ }),
    ).toHaveAttribute('href', '/#liste-attente')
  })

  test('le pied de page liste toutes les pages publiques, et chacune répond', async ({ page, request }) => {
    // Onze pages à compiler une première fois sur le serveur de développement.
    test.setTimeout(240_000)
    await page.goto('/')
    const pied = page.getByRole('contentinfo')
    for (const href of PIED_DE_PAGE) {
      await expect(pied.locator(`a[href="${href}"]`), `lien ${href}`).toHaveCount(1)
      const reponse = await request.get(href)
      expect(reponse.status(), `page ${href}`).toBe(200)
    }
    await expect(pied.locator('a[href="/connexion"]')).toHaveText('Connexion')
  })

  test('chaque lien de navigation fait au moins 44 px de haut', async ({ page }) => {
    await page.goto('/')
    await ouvrirMenu(page)
    for (const zone of [page.getByRole('banner'), page.getByRole('contentinfo')]) {
      const liens = zone.getByRole('link')
      const nombre = await liens.count()
      expect(nombre).toBeGreaterThan(5)
      for (let i = 0; i < nombre; i += 1) {
        const boite = await liens.nth(i).boundingBox()
        // Le logo fait 36 px dans un en-tête de hauteur fixe : seule sa largeur de cible est mesurée ailleurs.
        const nom = await liens.nth(i).getAttribute('aria-label')
        if (nom === 'Train Time, accueil') continue
        expect(boite?.height ?? 0, await liens.nth(i).innerText()).toBeGreaterThanOrEqual(44)
      }
    }
  })

  test('une fois connecté, le lien du compte devient « Mon espace »', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/connexion')
    await page.getByRole('button', { name: 'Me connecter en tant que Élève de démonstration', exact: true }).click()
    await expect(page).not.toHaveURL(/\/connexion(\?.*)?$/, { timeout: 30_000 })

    await page.goto('/')
    await ouvrirMenu(page)
    const compte = page.getByRole('navigation', { name: 'Navigation principale' }).getByTestId('lien-compte')
    await expect(compte).toHaveText('Mon espace')
    await expect(compte).toHaveAttribute('href', '/espace')
    await expect(page.getByRole('contentinfo').locator('a[href="/espace"]')).toHaveText('Mon espace')
    await expect(page.getByRole('contentinfo').locator('a[href="/connexion"]')).toHaveCount(0)
  })
})

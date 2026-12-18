import { expect, test } from '@playwright/test'

/**
 * Pages de contenu du site public. Pour chacune : elle répond, elle a un seul titre principal,
 * elle tient dans 375 px de large, elle ne cite ni taux ni mot interdit (décisions P03 et P17),
 * et elle mène à la liste d'attente.
 */
const PAGES = [
  { chemin: '/comment-ca-marche', titre: /je trouve, je réserve/i },
  { chemin: '/devenir-coach', titre: /des clients, un agenda/i },
  { chemin: '/sports', titre: /tous les sports/i },
  { chemin: '/programme-duo', titre: /programme duo/i },
  { chemin: '/a-propos', titre: /le projet train time/i },
  { chemin: '/bientot', titre: /bientôt sur train time/i },
] as const

/** Mots que le site public n'emploie pas tant que l'avocat ne les a pas validés (décision P03). */
const MOTS_INTERDITS = [/certifi/i, /séquestre/i, /garanti/i, /tiers de confiance/i]

for (const { chemin, titre } of PAGES) {
  test.describe(`page ${chemin}`, () => {
    test('répond 200 avec un seul titre principal', async ({ page }) => {
      const reponse = await page.goto(chemin)
      expect(reponse?.status()).toBe(200)
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).toHaveText(titre)
      await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    })

    test('tient dans 375 px de large, sans défilement horizontal', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 })
      await page.goto(chemin)
      const debordement = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(debordement).toBeLessThanOrEqual(0)
    })

    test('ne cite ni taux de commission ni mot interdit', async ({ page }) => {
      await page.goto(chemin)
      const texte = await page.locator('main').innerText()
      expect(texte).not.toContain('%')
      expect(texte).not.toContain('€')
      for (const mot of MOTS_INTERDITS) {
        expect(texte).not.toMatch(mot)
      }
      // Pas de tiret cadratin dans les textes (règle permanente du projet).
      expect(texte).not.toContain('—')
    })

    test("a un lien vers la liste d'attente dans son contenu", async ({ page }) => {
      await page.goto(chemin)
      const lien = page.locator('main a[href$="#liste-attente"]').first()
      await expect(lien).toBeVisible()
    })

    test('a une adresse canonique et une description', async ({ page }) => {
      await page.goto(chemin)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${chemin}$`))
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{80,}/)
    })
  })
}

test("le lien de liste d'attente mène au formulaire de l'accueil", async ({ page }) => {
  await page.goto('/devenir-coach')
  await page.locator('main a[href$="#liste-attente"]').first().click()
  await expect(page).toHaveURL(/\/#liste-attente$/)
  await expect(page.locator('#liste-attente')).toBeVisible()
})

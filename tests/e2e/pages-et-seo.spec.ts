import { expect, test } from '@playwright/test'

import { lireJsonLd } from './aides'

const BANDEAU = "Brouillon à valider par un avocat. Ce texte n'a aucune valeur juridique en l'état."

/** Cherche une clé à n'importe quelle profondeur d'un objet JSON. */
function contientCle(valeur: unknown, cles: readonly string[]): boolean {
  if (Array.isArray(valeur)) return valeur.some((element) => contientCle(element, cles))
  if (valeur && typeof valeur === 'object') {
    return Object.entries(valeur).some(([cle, contenu]) => cles.includes(cle) || contientCle(contenu, cles))
  }
  return false
}

test.describe('pages légales', () => {
  for (const { chemin, titre } of [
    { chemin: '/mentions-legales', titre: 'Mentions légales' },
    { chemin: '/confidentialite', titre: 'Politique de confidentialité' },
  ]) {
    test(`${chemin} : bandeau de brouillon, noindex, un seul h1`, async ({ page }) => {
      const reponse = await page.goto(chemin)
      expect(reponse?.status()).toBe(200)
      await expect(page.getByTestId('bandeau-brouillon')).toHaveText(BANDEAU)
      await expect(page.getByTestId('bandeau-brouillon')).toBeInViewport()
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).toHaveText(titre)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
      await expect(page.getByText('[À COMPLÉTER', { exact: false }).first()).toBeVisible()
    })
  }
})

test.describe('questions fréquentes', () => {
  test('toutes les questions, en deux groupes, avec le balisage FAQPage', async ({ page }) => {
    await page.goto('/questions-frequentes')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 2, name: 'Tu cherches un coach' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Tu es coach' })).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/questions-frequentes$/)

    const questionsVisibles = await page.locator('main article h3').allTextContents()
    expect(questionsVisibles.length).toBeGreaterThanOrEqual(30)

    const blocs = await lireJsonLd(page)
    const faq = blocs.find(
      (bloc): bloc is { '@type': string; mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> } =>
        typeof bloc === 'object' && bloc !== null && (bloc as { '@type'?: string })['@type'] === 'FAQPage',
    )
    expect(faq, 'un bloc FAQPage est présent').toBeDefined()
    // Le contenu balisé est identique au contenu visible.
    expect(faq?.mainEntity.map((entree) => entree.name)).toEqual(questionsVisibles)
    const reponsesVisibles = await page.locator('main article p').allTextContents()
    expect(faq?.mainEntity.map((entree) => entree.acceptedAnswer.text)).toEqual(reponsesVisibles)

    expect(contientCle(blocs, ['aggregateRating', 'review', 'ratingValue'])).toBe(false)
    const texte = await page.locator('main').innerText()
    expect(texte).not.toMatch(/\d\s?%/)
    expect(texte).not.toMatch(/\d\s?€/)
    expect(texte).not.toMatch(/certifi|séquestre|garanti|tiers de confiance|Apple Pay|messagerie/i)
  })
})

test.describe('référencement', () => {
  test("accueil : noindex par défaut, canonique, image de partage, JSON-LD de l'organisation", async ({
    page,
    request,
  }) => {
    await page.goto('/')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /liste d'attente/)

    const image = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect(image).toBeTruthy()
    const reponseImage = await request.get(image ?? '')
    expect(reponseImage.status()).toBe(200)
    expect(reponseImage.headers()['content-type']).toContain('image/png')

    const blocs = await lireJsonLd(page)
    expect(blocs).toHaveLength(1)
    const graphe = (blocs[0] as { '@graph': Array<Record<string, unknown>> })['@graph']
    expect(graphe.map((noeud) => noeud['@type'])).toEqual(['Organization', 'WebSite'])
    expect(graphe[0]?.name).toBe('Train Time')
    expect(String(graphe[0]?.url)).toMatch(/^https?:\/\//)
    // Rien d'inventé : pas d'adresse, de téléphone, de réseaux, d'avis ni de note.
    expect(
      contientCle(blocs, ['address', 'telephone', 'sameAs', 'legalName', 'aggregateRating', 'review', 'ratingValue']),
    ).toBe(false)
    expect(contientCle(blocs, ['mainEntity'])).toBe(false)
  })

  test('robots.txt ferme le site par défaut', async ({ request }) => {
    const reponse = await request.get('/robots.txt')
    expect(reponse.status()).toBe(200)
    expect(reponse.headers()['content-type']).toContain('text/plain')
    const texte = await reponse.text()
    expect(texte).toMatch(/^User-Agent: \*$/m)
    expect(texte).toMatch(/^Disallow: \/$/m)
    expect(texte).not.toMatch(/^Allow:/m)
  })

  test('le plan du site est vide tant que le site est en noindex', async ({ request }) => {
    const reponse = await request.get('/sitemap.xml')
    expect(reponse.status()).toBe(200)
    expect(await reponse.text()).not.toContain('<url>')
  })

  test('llms.txt est servi en texte, avec les adresses du site', async ({ request, baseURL }) => {
    const reponse = await request.get('/llms.txt')
    expect(reponse.status()).toBe(200)
    expect(reponse.headers()['content-type']).toContain('text/plain')
    const texte = await reponse.text()
    expect(texte).toMatch(/^# Train Time$/m)
    expect(texte).toContain(`Base URL: ${baseURL}/`)
    expect(texte).toContain(`${baseURL}/questions-frequentes`)
    expect(texte).toContain("n'est pas encore ouvert")
    expect(texte).not.toMatch(/\d\s?%/)
    expect(texte).not.toContain('[DOMAINE]')
  })

  test("le manifeste d'installation est servi et déclaré", async ({ page, request }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', '/manifest.webmanifest')
    const reponse = await request.get('/manifest.webmanifest')
    expect(reponse.status()).toBe(200)
    const manifeste = (await reponse.json()) as { name: string; lang: string }
    expect(manifeste.name).toBe('Train Time')
    expect(manifeste.lang).toBe('fr')
  })

  test('une adresse inconnue renvoie un vrai 404, en français', async ({ page }) => {
    const reponse = await page.goto('/page-qui-n-existe-pas')
    expect(reponse?.status()).toBe(404)
    await expect(page.locator('h1')).toHaveText('Page introuvable')
    await expect(page.getByRole('link', { name: "Revenir à l'accueil" })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  })
})

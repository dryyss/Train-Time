import { expect, type Locator, type Page } from '@playwright/test'

/** Adresse IP fictive, différente à chaque test : la limite d'envois se compte par adresse. */
export function ipFictive(): string {
  const octet = () => 1 + Math.floor(Math.random() * 250)
  return `10.${octet()}.${octet()}.${octet()}`
}

/** E-mail unique par test, sur un domaine réservé aux essais. */
export function emailUnique(prefixe = 'test'): string {
  return `${prefixe}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@exemple.test`
}

export function formulaire(page: Page): Locator {
  return page.locator('#liste-attente form')
}

export function boutonEnvoi(page: Page): Locator {
  return formulaire(page).getByRole('button', { name: "Rejoindre la liste d'attente" })
}

/** Ouvre l'accueil et attend que le formulaire soit prêt (horodatage posé par le navigateur). */
export async function ouvrirFormulaire(page: Page): Promise<void> {
  await page.goto('/')
  await expect(formulaire(page).locator('input[name="afficheA"]')).not.toHaveValue('')
}

/** Le serveur écarte en silence les envois faits moins de 2 secondes après l'affichage. */
export async function attendreDelaiHumain(page: Page): Promise<void> {
  await page.waitForTimeout(2200)
}

export async function sansDefilementHorizontal(page: Page): Promise<void> {
  const largeurs = await page.evaluate(() => ({
    contenu: document.documentElement.scrollWidth,
    fenetre: document.documentElement.clientWidth,
  }))
  expect(largeurs.contenu, 'la page ne doit pas défiler horizontalement').toBeLessThanOrEqual(largeurs.fenetre)
}

/** Lit et analyse tous les blocs JSON-LD de la page. Échoue si l'un d'eux n'est pas du JSON valide. */
export async function lireJsonLd(page: Page): Promise<unknown[]> {
  const blocs = await page.locator('script[type="application/ld+json"]').allTextContents()
  return blocs.map((bloc) => JSON.parse(bloc) as unknown)
}

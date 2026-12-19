import { defineConfig, devices } from '@playwright/test'

/**
 * Parcours de bout en bout. Le serveur de test tourne sur le port 3100, avec sa propre base
 * (traintime_e2e) et son propre dossier de compilation, pour ne pas gêner `pnpm dev`.
 * Les données de démonstration y sont chargées avant le démarrage : les parcours client et professionnel
 * en dépendent. Le chargement ne recrée ni ne modifie ce qui existe déjà.
 */
const PORT = 3100
const baseURL = `http://localhost:${PORT}`
const baseE2E =
  process.env.E2E_DATABASE_URL ?? 'postgresql://traintime:traintime@127.0.0.1:54329/traintime_e2e'

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  timeout: 60_000,
  use: {
    baseURL,
    locale: 'fr-FR',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'] } },
    { name: 'telephone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `pnpm seed:demo && pnpm exec next dev --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 300_000,
    env: {
      NODE_OPTIONS: '--no-deprecation',
      DATABASE_URL: baseE2E,
      PAYLOAD_SECRET: process.env.PAYLOAD_SECRET ?? 'secret-e2e-sans-valeur',
      NEXT_PUBLIC_SITE_URL: baseURL,
      NEXT_DIST_DIR: '.next-e2e',
      // Base jetable : pas de question au moment de synchroniser le schéma.
      PAYLOAD_FORCE_DRIZZLE_PUSH: 'true',
    },
  },
})

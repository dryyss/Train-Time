# Train Time

Marketplace de coaching sportif : des élèves, des coachs vérifiés, tous les sports. Réservation et paiement en ligne.

- Le projet en bref : `docs/00-presentation.md`
- Les règles du projet : `CLAUDE.md`
- L'architecture : `ARCHITECTURE.md`
- L'avancement : `PLAN.md`, puis `RAPPORT-NUIT.md`
- Les décisions à valider : `DECISIONS.md`
- Les clés manquantes et les blocages : `BLOCAGES.md`

## Lancer le projet en local

Il faut pnpm (10 ou 11) et Docker. Node.js 24 est téléchargé par pnpm pour ce projet.

```bash
pnpm install
pnpm db:up        # base PostgreSQL locale (Docker, port 54329)
cp .env.example .env.local   # facultatif en local : sans clés, des remplaçants locaux sont utilisés
pnpm dev          # http://localhost:3000, administration sur /admin
```

## Vérifier

```bash
pnpm typecheck    # types
pnpm lint         # ESLint
pnpm test         # tests unitaires et d'intégration
pnpm build        # compilation
pnpm test:e2e     # parcours Playwright (la première fois : pnpm exec playwright install chromium)
```

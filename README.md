# Portfolio Dashboard

Web-based cockpit for tracking active positions, risk, and scenario planning on SpacetimeDB v2. The project follows the `spacetime-best-practices` skill for schema/reducer discipline and the `impeccable-ui-style` skill for measured spacing, typography, and soft gradients.

## Key features

- **Active positions & PnL:** Table of current holdings with real-time value, quantity, and unrealized profit/loss. The rows highlight the most valuable assets for quick triage.
- **Historical performance:** Hero chart of total portfolio value plus allocation focus sparkline view keeps past performance in sight.
- **Scenario lab:** Switch between baseline/bull/bear confidence profiles, tweak the horizon slider, and immediately see projected values with commentary.
- **Liquidity & contributions:** Cash runway meter calculates days of coverage and lets you simulate monthly contributions to understand the buffer impact.
- **Rebalancing cues:** Drift table that surfaces deviations from target allocations and suggests trim/add actions so the portfolio stays aligned.
- **Diversification heatmap:** Asset-class cards with allocation ratios, drift badges, and a diversification score derived from 1 − Σp².
- **Alerts & projections:** Severity timeline, alert counts, and scenario tables stay front-and-center to reflect emerging risk signals.

## Getting started

```bash
cd /home/marius/.openclaw/workspace/portfolio-dashboard
npm install
cp .env.example .env
```

Populate `.env` with the production Spacetime endpoints you plan to use (see section below). The UI will default to `demo-tenant` when no tenant override is supplied.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on `localhost:5173`. |
| `npm run build` | Builds the TypeScript bundle for production. |
| `npm run preview` | Serves the production build locally for verification. |

## Environment variables

| Variable | Description |
| --- | --- |
| `VITE_SPACETIME_API_URL` | HTTPS endpoint for the Spacetime REST API. |
| `VITE_SPACETIME_WS_URL` | WebSocket endpoint for subscriptions. |
| `VITE_TENANT_ID` | Default tenant id loaded at start (can be changed in the UI). |

## Spacetime client

The React app instantiates `src/lib/spacetimeClient.ts` by reading the `VITE_*` variables and wiring the fetch/subscribe helpers that power `usePortfolioSubscription`. This keeps the UI ready for real Spacetime data once the backend is live.

## Notes

- `@zed-industries/spacetime` is declared as an optional dependency; install or replace it with the appropriate SDK when the package becomes available in your registry.
- Follow `spacetime-best-practices` for reducers/metrics and run `codex run impeccable-ui-style --task "review dashboard spacing"` when iterating on the layout.

## Cloudflare deployment

- **Project:** `alfred-portfolio-dashboard` (Cloudflare Pages, master branch). The last manual upload created the deployment `https://0a003b14.alfred-portfolio-dashboard.pages.dev` so you can preview the current UI until the next cron run.
- **Automation script:** `scripts/deploy-pages.sh` runs `npm run build`, zips `dist/`, and calls `skills/cloudflare-compute/scripts/manage_compute.py deploy-pages --project alfred-portfolio-dashboard --branch master`. Keep the Cloudflare tokens under `.openclaw/secrets/` so the helper can talk to the right account.
- **Cron job:** `portfolio-dashboard-cf-deploy` (cron expr `*/30 * * * *`, ID `c960e751-a516-41f0-8eab-7ad91b401b2e`), delivered by the `codex` agent. Every 30 minutes it runs `./scripts/deploy-pages.sh` inside the repo so Cloudflare always reflects the latest build. The job will report success/failure and the latest deployment URL.


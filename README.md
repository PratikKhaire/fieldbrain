# FieldBrain: concept prototype

**Every service visit should make the next one smarter, and FieldBrain is where that happens.**

A clickable, 5-screen prototype of Industrility's service flow and a redesigned FieldBrain, built with sample data for the fictional OEM *Nordair Compression*. Concept prototype by Pratik Khaire. Not affiliated with Industrility.

| # | Route | Screen |
| --- | --- | --- |
| 0 | `/flow` | End-to-end flow map: 6 steps and the 5 places knowledge gets lost |
| 1 | `/fieldbrain?role=leader` | FieldBrain home, with a different first view for Leader, Engineering, Sales and Technician |
| 2 | `/fieldbrain/clusters/valve-seat-wear` | Problem cluster detail: phrasings, trend, customers, parts, evidence, actions |
| 3 | `/fieldbrain/ask?q=high+vibration+and+bearing+wear` | Plain-English search with exact source sentences |
| 4 | `/jobs/job-1` | Technician job card with the FieldBrain pre-visit brief (mobile-first) |

## The 5 gaps it closes

1. **Schedule → Prepare:** the supervisor's note never reaches TwinAgent. *Fix:* an automatic pre-visit brief with similar past issues.
2. **Prepare → Inspect:** the handoff is email-only, with no acknowledgement. *Fix:* a push notification and accept/decline status.
3. **Inspect → Report:** a voice note saying "replace coupling" stays plain text. *Fix:* a confirm card with finding · part · urgency.
4. **Report → Sell:** opportunities have no owner, and the technician gets no credit. *Fix:* an owner, a pipeline status and "your finding became an order".
5. **Learn → Schedule:** FieldBrain insights stop at a dashboard. *Fix:* feed insights into the next job's brief.

## Run it

Requires Node 20+ (tested on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build && npm start` | Production build and serve |
| `npm test` | Unit tests (vitest): data integrity, selectors, search |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm run gen` | Regenerate `src/data/*.json` from the seeded generator (deterministic) |

No environment variables are needed: there is no backend, auth or external API. `.env.example` is intentionally empty.

## How it works

- **Data:** `scripts/generate-data.ts` (faker seed 42) writes 8 customers, 36 assets, 6 technicians, 12 parts, 220 reports, 211 findings, 6 clusters and 3 jobs to `src/data`. Every finding sentence appears word for word in its report's notes.
- **Selectors:** `src/lib/data.ts` computes every derived number (KPIs, risk scores, trends, part values, the job brief), so all screens agree.
- **Search:** `src/lib/search.ts` is a Fuse.js index plus a small synonym map (vibration → play, noise…; leak → weep, drip…). No LLM.
- **State:** the URL holds role, filters, query and sort. Actions, saved searches, accepted jobs and ticked parts persist in localStorage.
- **Stack:** Next.js 15 App Router (fully static), TypeScript, Tailwind v4, shadcn/ui (Base UI), Recharts, Fuse.js, next-themes, framer-motion, date-fns.

See `docs/ARCHITECTURE.md` and `docs/PROGRESS.md` for details and decisions, and `docs/DEPLOY.md` to deploy.

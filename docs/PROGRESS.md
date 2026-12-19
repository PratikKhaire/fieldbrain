# PROGRESS

## Status: build complete, ready to deploy (2026-12-19)

| Phase | Status |
| --- | --- |
| 1. Setup, tokens, shell, footer | ✅ |
| 2. Types + seeded data generator + JSON | ✅ |
| 3. Selectors (KPIs, risk, trends, brief) | ✅ |
| 4. Screen 2: cluster detail | ✅ |
| 5. Screen 1: home by role | ✅ |
| 6. Screen 3: Ask (Fuse + synonyms) | ✅ |
| 7. Screen 0: flow map | ✅ |
| 8. Screen 4: job card | ✅ |
| 9. Polish: a11y, mobile, dark mode, Lighthouse | ✅ |
| 10. Deploy, Loom, email | ⏳ owner action (see `docs/DEPLOY.md`) |

**Verification (last run):** `tsc` clean · ESLint clean · 17/17 vitest tests pass · `next build` passes, all 17 routes static · no console errors on any screen · no horizontal scroll at 375px · Lighthouse Accessibility, Best Practices and SEO all 100 on all 5 screens (desktop), with no layout-shift flag.

## Requirement traceability

| REQ | Requirement (PRD §) | Where | Verified by |
| --- | --- | --- | --- |
| R1 | Stack: Next 15, TS, Tailwind v4, shadcn, Recharts, Fuse, next-themes, framer-motion, date-fns (§2) | `package.json` | build |
| R2 | Data model types (§3) | `src/types/index.ts` | tsc |
| R3 | Seeded generator, fixed lists, 6 clusters, 220 reports / 211 findings / 20 unclustered / 40 clean, sentences verbatim in notes (§4) | `scripts/generate-data.ts`, `src/data/*.json` | `data.test.ts` |
| R4 | Derived: risk score 40/30/20/10, trend 3 vs 3 months, KPIs (§3) | `src/lib/data.ts` | `data.test.ts` |
| R5 | Shell: sidebar, mobile bottom tabs, top bar (role switcher → `?role=`, search → Ask, ⌘K, theme), footer (§5) | `src/components/shell/*` | browser |
| R6 | Design tokens light/dark, type scale, Geist (§5) | `src/app/globals.css`, `layout.tsx` | screenshots |
| R7 | Screen 0 flow map: 6 steps, 5 gaps, panel, loop arrow, links, keyboard, 1440 one row, 375 stacked (§6) | `src/components/flow/*` | browser 1440 / 375 |
| R8 | Screen 1: filters in URL, 4 KPIs with deltas and click-to-focus, 4 role views, emerging issues, action dialogs + toast + persisted Open actions, skeleton, empty state (§7) | `src/components/fieldbrain/home/*`, `filter-bar.tsx` | browser |
| R9 | Screen 2: header chips, sticky action bar (mobile menu), stats, trend chart + band + split, phrasings + expert controls, root cause + template button, customers, parts, paginated and filtered evidence, report sheet with Esc focus return, not-found (§8) | `src/components/fieldbrain/cluster/*` | browser (action → toast → persisted; Esc → focus on "Open report") |
| R10 | Screen 3: Fuse index with PRD weights, synonyms, URL state, 200ms debounce, facets with counts, grouped results, data-built answer card, saved and recent searches (§9) | `src/lib/search.ts`, `src/components/fieldbrain/ask/*` | `search.test.ts`, browser |
| R11 | Screen 4: phone frame, accept/decline, brief (similar issues, history, parts checklist, checks), TwinAgent sheet, confirm-finding → opportunity toast (§10) | `src/components/jobs/job-card.tsx`, `jobBrief()` | `data.test.ts` (24 / 11, parts), browser |
| R12 | Shared components (§11) | `src/components/shared/*` | used across screens |
| R13 | State: URL for role, filters, query and sort; localStorage context with try/catch (§11) | `src/lib/use-url-state.ts`, `src/lib/store.tsx` | browser reload |
| R14 | Accessibility: one h1, th scope, aria-labels, focus, colour + text, chart summaries, reduced motion (§11) | all | Lighthouse a11y 100 |
| R15 | Responsive 640/768/1024/1280; tables → cards; filter rail → sheet (§11) | all | 375 + 1440 screenshots |
| R16 | Performance: fixed chart heights, next/font, static (§11) | all | CLS fixed; Performance score not measured (see below) |
| R17 | README with what, how to run, the 5 gaps (§12) | `README.md` | – |
| R18 | Deploy to Vercel, Loom, email (§1, §12) | `docs/DEPLOY.md` | **not done: needs the owner's accounts** |

## Redesign (2026-12-19): reference "Dashboard Overview" design system
- Tokens: white cards, #E9E9E9 grey pills, #F3F3F3 canvas, #FFCB5B yellow accent, #101010 black primary, Inter; light by default, dark kept. Rules are in `docs/DESIGN.md`.
- Shell: icon rail (clusters and saved searches in flyout menus), pill search, round icon buttons, a floating black tab bar on mobile.
- Home is rebuilt as the reference bento: promo card, Findings overview chart, Cluster status gauge, Top clusters (hatched), Customers at risk, Next job countdown, Account owners. All PRD §7 content is kept below it.
- This supersedes PRD §5's blue brand colour: the user asked for the reference design. Risk colours were darkened in light mode for contrast.
- Verified: tsc, lint and 17 tests pass; build passes; Lighthouse a11y, best practices and SEO are 100 on all 5 screens; no overflow at 375px; dark mode checked.

## Decisions
- Next 15.5 + shadcn "base-nova" (Base UI primitives, `render` prop).
- Data "today" is fixed at 2026-12-19 (`AS_OF`), so numbers never drift.
- Trends are computed from the data. Integer counts at the PRD totals can't hit every target: valve +31% (PRD +32), seal −11% (PRD −6), overheating +40% (PRD +41). Bearing, coupling and filter match.
- Risk score = 40·min(high/critical findings in 90d ÷ 16, 1) + 30·min(clusters in 90d ÷ 6, 1) + 20·max(0, 1 − days since last ÷ 30) + 10·(assets affected in 90d ÷ assets). 3 customers score ≥ 60 (Kaveri 87, Medline 82, Rhein 67).
- Ask summary counts findings on the top model (e.g. "Bearing wear on NA-350 (21 of 38)"). The brief's "24 findings" counts all NA-350 bearing findings, and the search matches 35 of the 38.
- Job parts to carry = primary part of each similar cluster + the first cluster's consumable (main bearing, coupling insert, gasket set).
- Footer text follows PRD §5.
- `distDir` can be overridden with `NEXT_DIST_DIR`, so a verification build doesn't clash with a running `next dev`.
- Removed a stray `cn` npm package that the shadcn CLI added; `cn` is local in `src/lib/utils.ts`.

## Known limitations
- Lighthouse **Performance** score not measured: the audit tool used covers only a11y, SEO and best practices. Bundles are 176–371 kB first load (Recharts on Screens 1 and 2). Run Lighthouse in Chrome DevTools after deploy.
- The data covers 2026 only, so Ask shows "2026" instead of a year range and the 12M view has no previous-period deltas ("Full year shown").
- On the 375px cluster page, the sticky action bar sits under a slightly taller top bar (the role row).
- Ask filters are single-select per facet.
- Language field is always "en" (translation is a PRD stretch goal).

## Suggested next features (not in PRD)
- Multi-select facets in Ask; a clusters index page for the breadcrumb.
- Original-language notes with translation (da/it).
- A real pipeline status for opportunities ("your finding became an order").

## Run / test / build
`npm install` · `npm run dev` · `npm test` · `npm run lint` · `npm run typecheck` · `npm run build && npm start` · `npm run gen` (regenerate data).

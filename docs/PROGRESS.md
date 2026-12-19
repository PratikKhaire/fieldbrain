# PROGRESS

## Status
Phase 1 (foundation) done: setup, tokens, types, data generator, selectors, shell, shared components.
Phase 2 (screens 0-4) in progress.

## Decisions
- Next 15.5 + shadcn "base-nova" (Base UI primitives, `render` prop).
- Data "today" is fixed at 2026-12-19 (`AS_OF`), so numbers never drift.
- Trends are computed from the data. The PRD targets can't all be hit exactly with integer counts at the PRD finding totals: valve +31% (PRD +32), seal −11% (PRD −6), overheating +40% (PRD +41); bearing +18, coupling +9, filter −12 match.
- Risk score: 40·min(high/critical findings in 90d ÷ 16, 1) + 30·min(clusters in 90d ÷ 6, 1) + 20·max(0, 1 − days since last finding ÷ 30) + 10·(assets affected in 90d ÷ assets). Result: 3 customers ≥ 60.
- Footer text follows PRD section 5 (it covers the section 1 wording).
- Removed a stray `cn` npm package that the shadcn CLI pulled in; `cn` is local in `src/lib/utils.ts`.

# FieldBrain concept: architecture

Source of truth: `../FieldBrain prototype build PRD.md` (one level above this folder).

## Stack
Next.js 15 (App Router, static) · TypeScript · Tailwind v4 · shadcn/ui on **Base UI** (use the `render` prop, not `asChild`: `<DialogTrigger render={<Button />}>Label</DialogTrigger>`, `<Button render={<Link href="/x" />}>Go</Button>`) · lucide-react · Recharts 3 · Fuse.js 7 · next-themes · framer-motion · date-fns · vitest.

## Data flow
- `scripts/generate-data.ts` (seeded, `npm run gen`) writes `src/data/*.json`. Never edit JSON by hand.
- `src/lib/data.ts` holds typed collections and pure selectors. **Every number on screen must come from a selector**, so screens agree.
  - Lookups: `getCluster/getCustomer/getAsset/getReport/getFinding/getPart/getTechnician/getJob`, `findingsOfCluster`.
  - Filters: `Filters`, `DEFAULT_FILTERS`, `parseFilters(searchParams)`, `filterFindings(filters, shift?)`, `filterReports`.
  - Derived: `getKpis`, `customerRisk`, `customerRiskRows(list?)`, `customersAtRisk`, `clusterSummary`, `clusterSummaries(list?)`, `emergingClusters`, `clusterCustomers`, `clusterMonthlyByCustomer`, `clusterPartUsage`, `partUsage`, `componentCounts`, `salesOpportunities`, `clustersForUpcomingModels`, `seniorFindings`, `jobBrief(jobId)`, `computeTrendPct`, `monthlyCounts`, `severityMix`, `highestSeverity`.
  - `AS_OF = "2026-12-19"` is "today" for the data (never use the real clock for data logic).
- `src/lib/synonyms.ts`: synonym map + `queryWords`, `expandWord`, `highlightTerms`.
- `src/lib/store.tsx`: `useStore()` holds client state in localStorage: actions, saved/recent searches, job accept, ticked parts, confirmed findings. Check `hydrated` before showing stored data.
- `src/lib/use-url-state.ts`: `useUrlState()` → `{ params, set(updates, {push?}) }`. The URL is the source of truth for role, filters, query and sort.
- `src/lib/roles.ts`, `src/lib/actions.ts`, `src/lib/format.ts` (formatEur, formatDate, formatPct, formatMonth...).

## Shared components (`src/components/shared`), reuse, don't duplicate
`TrendBadge{pct}`, `SeverityBadge{severity}`, `SeverityMixBar{counts}` (badges.tsx) · `Sparkline{data,label,rising}` · `RiskScorePill{score,breakdown}` · `KpiCard{label,value,delta,href|onClick,active}` · `EmptyState{title,body,action}` · `Highlight{text,terms}` · `SourceSentence{finding,highlight}` (an `<li>`; wrap in `<ul>`) · `ReportSheet{reportId,open,onClose}` and `OpenReportButton{reportId,highlight}` · `ActionDialog{kind,clusterId,customerId?,children}` (button + dialog + toast + store) · `OpenActions{clusterId?}` · `PageHeader{title,subtitle,actions}`.
Shell (`src/components/shell`) is done: sidebar, top bar (role switcher, search → /fieldbrain/ask?q=, ⌘K, theme), bottom tabs, footer.

## Design tokens
Tailwind colours: `brand`, `risk-high`, `risk-med`, `ok`, plus the shadcn ones (`muted-foreground`, `card`, `border`...). Red only for risk. Card = `rounded-xl border bg-card p-4`. Page title is in `PageHeader` (28px), section title `text-lg font-semibold`, KPI numbers 32px tabular-nums. Charts: fixed heights; colours via `var(--chart-1..5)`, `var(--brand)`, `var(--risk-high)`.

## Rules
- Pages are server components, with client components only where needed. Anything using `useSearchParams` must sit inside `<Suspense>`.
- One h1 per page, `th scope`, aria-labels on icon buttons, visible focus, keyboard works. Never use colour alone.
- Tables become stacked cards below 640px. Filter rails become a Sheet below 1024px.
- No new dependencies, and no edits to shared files without a reason.

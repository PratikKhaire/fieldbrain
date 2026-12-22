"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Clock, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { highlightTerms } from "@/lib/synonyms";
import { SUGGESTED_QUERIES, UNCLASSIFIED, buildAnswer, facetCounts, groupByCluster, search, searchStats, type SearchFilters, type SortKey } from "@/lib/search";
import { useStore } from "@/lib/store";
import { useUrlState } from "@/lib/use-url-state";
import { AnswerCard } from "./answer-card";
import { FILTER_LABELS, FilterPanel } from "./filter-rail";
import { FixCard } from "./fix-card";
import { ResultGroups } from "./result-groups";
import { SaveSearchDialog } from "./save-search-dialog";
import { MatchesByMonth, SearchStatsStrip } from "./search-stats";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "relevance", label: "Relevance" },
  { value: "newest", label: "Newest" },
  { value: "severity", label: "Severity" },
];

function Chips({ queries, onPick, icon }: { queries: readonly string[]; onPick: (q: string) => void; icon?: boolean }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {queries.map((q) => (
        <li key={q}>
          <button
            type="button"
            onClick={() => onPick(q)}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3.5 py-1.5 text-sm hover:bg-surface/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {icon ? <Clock aria-hidden className="size-3.5 text-muted-foreground" /> : null}
            {q}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function AskView() {
  const { params, set } = useUrlState();
  const { state, hydrated, pushRecentSearch } = useStore();
  const urlQ = params.get("q") ?? "";
  const sort: SortKey = params.get("sort") === "newest" || params.get("sort") === "severity" ? (params.get("sort") as SortKey) : "relevance";
  const filters: SearchFilters = useMemo(() => {
    const f: SearchFilters = {};
    for (const { key } of FILTER_LABELS) {
      const v = params.get(key);
      if (v) f[key] = v;
    }
    return f;
  }, [params]);

  const [text, setText] = useState(urlQ);
  const lastWritten = useRef(urlQ);
  const session = useRef(false);

  // Back/forward or a link changed the URL: show that query in the input.
  useEffect(() => {
    if (urlQ !== lastWritten.current) {
      lastWritten.current = urlQ;
      session.current = false;
      setText(urlQ);
    }
  }, [urlQ]);

  // Live results: debounce typing 200ms; one history entry per typing session, replaced afterwards.
  useEffect(() => {
    const t = text.trim();
    if (t === lastWritten.current.trim()) return;
    const id = setTimeout(() => {
      lastWritten.current = t;
      set({ q: t }, { push: !session.current });
      session.current = true;
    }, 200);
    return () => clearTimeout(id);
  }, [text, set]);

  function commit(q: string) {
    const t = q.trim();
    setText(t);
    session.current = false;
    if (!t) return;
    pushRecentSearch(t);
    if (t !== lastWritten.current.trim()) {
      lastWritten.current = t;
      set({ q: t }, { push: true });
    }
  }

  function setFilter(key: keyof SearchFilters, value: string | null) {
    set({ [key]: value }, { push: true });
  }
  function clearFilters() {
    set(Object.fromEntries(FILTER_LABELS.map(({ key }) => [key, null])), { push: true });
  }

  const query = urlQ.trim();
  const hasFilters = Object.values(filters).some(Boolean);
  const active = !!query || hasFilters;
  const out = useMemo(() => search(query, filters, sort), [query, filters, sort]);
  const facets = useMemo(() => facetCounts(query, filters), [query, filters]);
  const groups = useMemo(() => groupByCluster(out.results), [out.results]);
  const answer = useMemo(() => buildAnswer(out.results), [out.results]);
  const terms = useMemo(() => highlightTerms(query), [query]);
  const stats = useMemo(() => searchStats(out.results), [out.results]);
  // Fix steps follow the most-matched cluster (relevance order), not the current sort.
  const topCluster = groups.find((g) => g.clusterId !== UNCLASSIFIED)?.clusterId ?? null;

  const countText = `${out.total} matching ${out.total === 1 ? "finding" : "findings"} across ${out.customers} ${out.customers === 1 ? "customer" : "customers"}`;
  const panel = <FilterPanel facets={facets} filters={filters} onChange={setFilter} onClear={clearFilters} />;
  const recent = hydrated ? state.recentSearches : [];

  return (
    <div className="space-y-5">
      <PageHeader title="Ask FieldBrain" subtitle="Search every service report in plain English. Each answer shows the exact source sentence." />

      <form role="search" onSubmit={(e) => { e.preventDefault(); commit(text); }} className="space-y-3">
        <label htmlFor="ask-input" className="sr-only">Ask about any problem across your installed base</label>
        <div className="relative flex items-center">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            id="ask-input"
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask about any problem across your installed base…"
            autoComplete="off"
            className="h-14 w-full rounded-full bg-surface pr-28 pl-13 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
          <Button type="submit" className="absolute right-2 h-10 px-6">Ask</Button>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Try:</p>
          <Chips queries={SUGGESTED_QUERIES} onPick={commit} />
        </div>
      </form>

      {!active ? (
        recent.length ? (
          <section aria-labelledby="recent-h" className="space-y-2">
            <h2 id="recent-h" className="text-[17px] font-medium tracking-tight">Recent searches</h2>
            <Chips queries={recent} onPick={commit} icon />
          </section>
        ) : null
      ) : (
        <div className="grid gap-3 lg:grid-cols-[260px_1fr]">
          <aside aria-label="Filters" className="hidden self-start rounded-[22px] bg-card p-5 lg:block">{panel}</aside>
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p aria-live="polite" role="status" className="text-sm font-medium">{countText}</p>
              <div className="flex flex-wrap items-center gap-2">
                <Sheet>
                  <SheetTrigger render={<Button variant="outline" size="sm" className="lg:hidden h-9" />}>
                    <SlidersHorizontal aria-hidden /> Filters
                  </SheetTrigger>
                  <SheetContent side="left" className="overflow-y-auto p-4">
                    <SheetHeader className="p-0"><SheetTitle>Filters</SheetTitle></SheetHeader>
                    {panel}
                  </SheetContent>
                </Sheet>
                <SaveSearchDialog query={query} params={params.toString()} />
                <label className="flex items-center gap-1.5 text-sm">
                  <span className="text-muted-foreground">Sort</span>
                  <select
                    value={sort}
                    onChange={(e) => set({ sort: e.target.value === "relevance" ? null : e.target.value })}
                    className="h-8 rounded-full bg-surface px-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </label>
              </div>
            </div>

            {out.total === 0 ? (
              <EmptyState
                title="No findings match. Try fewer words"
                body="Try one of these searches instead."
                action={<Chips queries={SUGGESTED_QUERIES} onPick={commit} />}
              />
            ) : (
              <>
                <SearchStatsStrip stats={stats} />
                <div className="grid gap-3 xl:grid-cols-2">
                  <AnswerCard answer={answer} total={out.total} />
                  <MatchesByMonth stats={stats} />
                </div>
                {topCluster ? <FixCard clusterId={topCluster} /> : null}
                <div id="results" tabIndex={-1} className="scroll-mt-20 space-y-3 outline-none"><ResultGroups groups={groups} highlight={terms} showMatch={!!query} /></div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

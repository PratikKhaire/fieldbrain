"use client";

import { useEffect, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { KpiCard } from "@/components/shared/kpi-card";
import { OpenActions } from "@/components/shared/open-actions";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/fieldbrain/filter-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { filterFindings, getKpis, oem, parseFilters, reports } from "@/lib/data";
import { parseRole } from "@/lib/roles";
import { useUrlState } from "@/lib/use-url-state";
import { Emerging } from "./emerging";
import { EngineeringView } from "./engineering-view";
import { LeaderView, type SortDir, type SortKey } from "./leader-view";
import { SalesView } from "./sales-view";
import { TechnicianView } from "./technician-view";

const LOADING_MS = 300;
/** The skeleton shows on the first mount only; later visits render straight away. */
let shownOnce = false;

const FOCUS_KEYS = ["reports", "findings", "clusters", "risk"] as const;

export function HomeView() {
  const { params, set } = useUrlState();
  const [loading, setLoading] = useState(!shownOnce);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => { shownOnce = true; setLoading(false); }, LOADING_MS);
    return () => clearTimeout(t);
  }, [loading]);

  const filters = parseFilters(params);
  const role = parseRole(params.get("role"));
  const focusParam = params.get("focus");
  const focus = FOCUS_KEYS.find((k) => k === focusParam) ?? null;
  const sort: SortKey = params.get("sort") === "findings" ? "findings" : "trend";
  const dir: SortDir = params.get("dir") === "asc" ? "asc" : "desc";

  const list = filterFindings(filters);
  const kpis = getKpis(filters).slice(0, 4);

  const onKpi = (key: string) => {
    const next = focus === key ? null : key;
    set({ focus: next });
    if (!next) return;
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-focus~="${next}"]`);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  };
  const onSort = (k: SortKey) => set(k === sort ? { dir: dir === "desc" ? "asc" : "desc" } : { sort: k, dir: "desc" });
  const reset = () => set({ family: null, period: null, severity: null, focus: null });

  return (
    <div className="space-y-6">
      <PageHeader title="FieldBrain" subtitle={`What ${reports.length} service reports are telling ${oem.name.split(" ")[0]}`} actions={<FilterBar filters={filters} />} />

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading
          ? FOCUS_KEYS.map((k) => <Skeleton key={k} className="h-[104px] rounded-xl" />)
          : kpis.map((k) => <KpiCard key={k.key} label={k.label} value={k.value} delta={k.delta} active={focus === k.key} onClick={() => onKpi(k.key)} />)}
      </section>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-[520px] rounded-xl lg:col-span-8" />
          <Skeleton className="h-[520px] rounded-xl lg:col-span-4" />
        </div>
      ) : list.length === 0 && role !== "technician" ? (
        <EmptyState title="No findings match these filters" body="Try a longer period or include all severities." action={<Button onClick={reset}>Reset filters</Button>} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-8">
            {role === "leader" ? <LeaderView list={list} focus={focus} sort={sort} dir={dir} onSort={onSort} /> : null}
            {role === "engineering" ? <EngineeringView list={list} focus={focus} /> : null}
            {role === "sales" ? <SalesView list={list} focus={focus} /> : null}
            {role === "technician" ? <TechnicianView focus={focus} /> : null}
          </div>
          <div className="lg:col-span-4"><Emerging /></div>
        </div>
      )}

      <OpenActions />
    </div>
  );
}

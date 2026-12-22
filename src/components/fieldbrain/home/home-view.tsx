"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Briefcase, Plus, Search, Workflow } from "lucide-react";
import { ActionDialog } from "@/components/shared/action-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { KpiCard } from "@/components/shared/kpi-card";
import { OpenActions } from "@/components/shared/open-actions";
import { PageHeader } from "@/components/shared/page-header";
import { FilterBar } from "@/components/fieldbrain/filter-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { emergingClusters, filterFindings, getKpis, oem, parseFilters, reports } from "@/lib/data";
import { parseRole } from "@/lib/roles";
import { useUrlState } from "@/lib/use-url-state";
import { cn } from "@/lib/utils";
import { AccountOwners } from "./account-owners";
import { Emerging } from "./emerging";
import { EngineeringInsights, EngineeringView } from "./engineering-view";
import { FleetInsights } from "./fleet-insights";
import { LeaderBento, LeaderTables, type SortDir, type SortKey } from "./leader-view";
import { NextJobCountdown } from "./next-job";
import { PromoCard } from "./promo-card";
import { RiskLeaderboard } from "./risk-leaderboard";
import { SalesView } from "./sales-view";
import { accountOwners, nextJob } from "./selectors";
import { TechnicianView } from "./technician-view";

const LOADING_MS = 300;
/** The skeleton shows on the first mount only; later visits render straight away. */
let shownOnce = false;

const FOCUS_KEYS = ["reports", "findings", "clusters", "risk"] as const;
const GRID = "grid gap-3 md:grid-cols-2 lg:grid-cols-4";
const PILL = "h-10 rounded-full px-4";

export function HomeView() {
  const { params, set } = useUrlState();
  const [loading, setLoading] = useState(!shownOnce);
  const [promo, setPromo] = useState(true);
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
  const job = nextJob();
  const topEmerging = emergingClusters(1)[0];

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
      <div className="space-y-4">
        <PageHeader
          title="FieldBrain"
          subtitle={`What ${reports.length} service reports are telling ${oem.name.split(" ")[0]}`}
          actions={
            <>
              <Button variant="outline" className={PILL} render={<Link href="/fieldbrain/ask" />}><Search aria-hidden />Ask FieldBrain</Button>
              <Button variant="outline" className={PILL} render={<Link href="/flow" />}><Workflow aria-hidden />Flow map</Button>
              <Button variant="outline" className={PILL} render={<Link href={job?.href ?? "/jobs/job-1"} />}><Briefcase aria-hidden />Open next job</Button>
              {topEmerging ? <ActionDialog kind="sales_task" clusterId={topEmerging.id} variant="default" size="default" className={PILL}><Plus aria-hidden />New action</ActionDialog> : null}
            </>
          }
        />
        <FilterBar filters={filters} />
      </div>

      <section aria-label="Key numbers" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading
          ? FOCUS_KEYS.map((k) => <Skeleton key={k} className="h-[104px] rounded-[22px]" />)
          : kpis.map((k) => <KpiCard key={k.key} label={k.label} value={k.value} delta={k.deltaPct} deltaLabel={k.deltaLabel ?? undefined} unit={k.unit} active={focus === k.key} onClick={() => onKpi(k.key)} />)}
      </section>

      {loading ? (
        <div className={GRID}>
          <Skeleton className="h-[532px] rounded-[22px] md:col-span-2 lg:col-span-1 lg:row-span-2" />
          <Skeleton className="h-[260px] rounded-[22px] md:col-span-2 lg:col-span-2" />
          <Skeleton className="h-[260px] rounded-[22px]" />
          <Skeleton className="h-[260px] rounded-[22px]" />
          <Skeleton className="h-[260px] rounded-[22px]" />
          <Skeleton className="h-[260px] rounded-[22px]" />
        </div>
      ) : list.length === 0 && role !== "technician" ? (
        <EmptyState title="No findings match these filters" body="Try a longer period or include all severities." action={<Button className="rounded-full" onClick={reset}>Reset filters</Button>} />
      ) : (
        <>
          <div className={GRID}>
            {promo ? <PromoCard job={job} onClose={() => setPromo(false)} /> : null}
            {role === "leader" ? <LeaderBento list={list} filters={filters} focus={focus} promo={promo} /> : null}
            {role === "engineering" ? <EngineeringView list={list} focus={focus} promo={promo} /> : null}
            {role === "sales" ? <SalesView list={list} focus={focus} promo={promo} /> : null}
            {role === "technician" ? <TechnicianView focus={focus} promo={promo} /> : null}
            {role === "leader" ? (
              <div className={cn("flex min-w-0 flex-col gap-3", !promo && "md:col-span-2 lg:col-span-1")}>
                {job ? <NextJobCountdown job={job} /> : null}
                <AccountOwners owners={accountOwners(list)} />
              </div>
            ) : job ? (
              <div className="flex min-w-0 flex-col md:col-span-2 lg:col-span-1"><NextJobCountdown job={job} /></div>
            ) : null}
          </div>
          {role === "leader" ? <FleetInsights list={list} filters={filters} focus={focus} /> : null}
          {role === "engineering" ? <EngineeringInsights list={list} focus={focus} /> : null}
          {role === "sales" ? <div className={GRID}><RiskLeaderboard list={list} focus={focus} /></div> : null}
          <Emerging />
          {role === "leader" ? (
            <div className={GRID}><LeaderTables list={list} focus={focus} sort={sort} dir={dir} onSort={onSort} /></div>
          ) : null}
        </>
      )}

      <OpenActions />
    </div>
  );
}

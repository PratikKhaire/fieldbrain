"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp, Building2 } from "lucide-react";
import { SeverityMixBar, TrendBadge } from "@/components/shared/badges";
import { Gauge } from "@/components/shared/gauge";
import { IconCircle, ProgressLine } from "@/components/shared/panel";
import { RiskScorePill } from "@/components/shared/risk-score-pill";
import { ActionDialog } from "@/components/shared/action-dialog";
import { clusters, clusterSummaries, computeTrendPct, monthlyCounts, RISK_HIGH, RISK_THRESHOLD, type Filters } from "@/lib/data";
import type { Finding } from "@/types";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { OverviewChart } from "./overview-chart";
import { RBody, RHead, RRow, RTable, RTd, RTh } from "./responsive-table";
import { Section } from "./section";
import { CreditTable } from "./credit-table";
import { atRiskRows, clusterStatus, overviewSeries, peakPoint, spans, topClusterShares } from "./selectors";

export type SortKey = "trend" | "findings";
export type SortDir = "asc" | "desc";

function SortHeader({ label, k, sort, dir, onSort }: { label: string; k: SortKey; sort: SortKey; dir: SortDir; onSort: (k: SortKey) => void }) {
  const active = sort === k;
  const Icon = dir === "desc" ? ArrowDown : ArrowUp;
  return (
    <RTh sort={active ? (dir === "desc" ? "descending" : "ascending") : "none"}>
      <button type="button" onClick={() => onSort(k)} className={cn("inline-flex items-center gap-1 rounded font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", active && "text-foreground")} aria-label={`Sort by ${label.toLowerCase()}${active ? `, currently ${dir === "desc" ? "descending" : "ascending"}` : ""}`}>
        {label}
        {active ? <Icon aria-hidden className="size-3" /> : null}
      </button>
    </RTh>
  );
}

const linkCls = "font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** The bento cards of the leader view (placed directly in the home grid). */
export function LeaderBento({ list, filters, focus, promo }: { list: Finding[]; filters: Filters; focus: string | null; promo: boolean }) {
  const s = spans(promo);
  const series = overviewSeries(list, filters);
  const peak = peakPoint(series);
  const total = list.length;
  const trend = computeTrendPct(monthlyCounts(list));
  const reportTotal = series.reduce((a, p) => a + p.reports, 0);
  const summaries = clusterSummaries(list);
  const status = clusterStatus(summaries);
  const shares = topClusterShares(summaries, total);
  const risk = atRiskRows(list).slice(0, 3);
  const chartSummary = `Monthly findings and reports. ${peak ? `Peak month ${peak.label} with ${peak.findings} findings.` : "No findings."} ${series.map((p) => `${p.label}: ${p.findings} findings, ${p.reports} reports`).join("; ")}.`;
  return (
    <>
      <Section id="overview" title="Findings overview" focusKeys={["findings", "reports"]} focus={focus} expandHref="/fieldbrain/ask" expandLabel="Open Ask FieldBrain" className={cn(s.main, "min-h-[260px]")}>
        <div className="grid items-center gap-4 md:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
          <div>
            <p className="text-sm text-muted-foreground">Findings this period</p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <Link href="/fieldbrain/ask" className="text-[44px] leading-none font-medium tracking-tight tabular-nums hover:underline">{formatNumber(total)}</Link>
              <TrendBadge pct={trend} className="text-sm" suffix="vs prior 3M" />
            </div>
            <ul className="mt-4 flex flex-wrap gap-2 text-xs">
              <li className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1"><span aria-hidden className="size-2 rounded-full bg-foreground" />Findings</li>
              <li className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1"><span aria-hidden className="size-2 rounded-full border border-muted-foreground" />Reports ({formatNumber(reportTotal)})</li>
            </ul>
          </div>
          <OverviewChart data={series} peak={peak} summary={chartSummary} />
        </div>
      </Section>

      <Section id="status" title="Cluster status" focusKeys={["clusters"]} focus={focus} expandHref={summaries[0] ? `/fieldbrain/clusters/${summaries[0].cluster.id}` : "/fieldbrain/ask"} expandLabel="Open top cluster" className="min-h-[260px]">
        <Gauge segments={status.map((x) => ({ value: x.value, color: x.color }))} value={summaries.length} label="Problem clusters"
          ariaLabel={`${summaries.length} problem clusters: ${status.map((x) => `${x.value} ${x.label.toLowerCase()}`).join(", ")}`} />
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
          {status.map((x) => (
            <li key={x.key} className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-2 shrink-0 rounded-full", x.dot)} />
              <span className="text-muted-foreground">{x.label}{x.key === "emerging" ? " (30%+)" : ""}</span>
              <span className="ml-auto font-medium tabular-nums">({x.value})</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="top-clusters" title="Top clusters" subtitle="Share of findings" focusKeys={["clusters", "findings"]} focus={focus} expandHref="/fieldbrain/ask" expandLabel="Open Ask FieldBrain" className="min-h-[260px]">
        <ul className="space-y-3">
          {shares.map((x, i) => {
            const max = shares[0]?.count || 1;
            return (
              <li key={x.summary.cluster.id}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <Link href={`/fieldbrain/clusters/${x.summary.cluster.id}`} className={cn(linkCls, "min-w-0 truncate")}>{x.summary.cluster.name}</Link>
                  <Link href={`/fieldbrain/ask?cluster=${x.summary.cluster.id}`} className="shrink-0 text-xs text-muted-foreground tabular-nums hover:underline" aria-label={`${x.count} findings, ${x.pct}% of all`}>{x.pct}%</Link>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface" aria-hidden>
                  <div className={cn("h-full rounded-full", i === 0 ? "bg-hatch" : "bg-foreground/15")} style={{ width: `${Math.max(4, (x.count / max) * 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="risk-customers" title="Customers at risk" subtitle={`Risk score ${RISK_THRESHOLD}+`} focusKeys={["risk"]} focus={focus} expandHref="/fieldbrain?role=sales" expandLabel="Open sales view" className="min-h-[260px]">
        {risk.length === 0 ? <p className="text-sm text-muted-foreground">No customers at risk for these filters.</p> : (
          <ul className="space-y-3.5">
            {risk.map((r) => (
              <li key={r.customer.id}>
                <div className="flex items-center gap-3">
                  <IconCircle><Building2 /></IconCircle>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium">{r.customer.name}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      Top cluster: {r.topCluster ? <Link href={`/fieldbrain/clusters/${r.topCluster.id}`} className="hover:underline">{r.topCluster.name}</Link> : "—"}
                    </p>
                  </div>
                  <RiskScorePill score={r.score} breakdown={r.breakdown} />
                </div>
                <div className="mt-2"><ProgressLine value={r.score / 100} tone={r.score >= RISK_HIGH ? "risk" : r.score >= RISK_THRESHOLD ? "highlight" : "ok"} label={`${r.customer.name} risk score`} /></div>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

/** Full tables of the leader view (below the bento): clusters with sort + Assign owner, customers at risk. */
export function LeaderTables({ list, focus, sort, dir, onSort }: { list: Finding[]; focus: string | null; sort: SortKey; dir: SortDir; onSort: (k: SortKey) => void }) {
  const rows = clusterSummaries(list).sort((a, b) => {
    const d = sort === "trend" ? a.trendPct - b.trendPct : a.findings.length - b.findings.length;
    return dir === "desc" ? -d : d;
  });
  const risk = atRiskRows(list);
  return (
    <>
      <Section id="clusters-table" title="Top problem clusters" subtitle={`Recurring issues found across service reports (${clusters.length} clusters)`} focusKeys={["findings", "clusters"]} focus={focus} className="md:col-span-2 lg:col-span-4">
        <RTable caption="Problem clusters">
          <RHead>
            <RTh>Cluster</RTh><RTh>Family</RTh>
            <SortHeader label="Findings" k="findings" sort={sort} dir={dir} onSort={onSort} />
            <RTh>Customers affected</RTh>
            <SortHeader label="Trend" k="trend" sort={sort} dir={dir} onSort={onSort} />
            <RTh>Severity</RTh><RTh><span className="sr-only">Action</span></RTh>
          </RHead>
          <RBody>
            {rows.map((s) => (
              <RRow key={s.cluster.id}>
                <RTd label="Cluster"><Link href={`/fieldbrain/clusters/${s.cluster.id}`} className={linkCls}>{s.cluster.name}</Link></RTd>
                <RTd label="Family" className="capitalize">{s.cluster.family}</RTd>
                <RTd label="Findings"><Link href={`/fieldbrain/ask?cluster=${s.cluster.id}`} className="tabular-nums hover:underline">{formatNumber(s.findings.length)}</Link></RTd>
                <RTd label="Customers affected"><span className="tabular-nums">{s.customersAffected}</span></RTd>
                <RTd label="Trend"><TrendBadge pct={s.trendPct} /></RTd>
                <RTd label="Severity"><SeverityMixBar counts={s.severity} /></RTd>
                <RTd label="Action"><ActionDialog kind="engineering_flag" clusterId={s.cluster.id} title="Assign owner" className="rounded-full">Assign owner</ActionDialog></RTd>
              </RRow>
            ))}
          </RBody>
        </RTable>
      </Section>
      <Section id="risk-table" title="Customers at risk" subtitle={`Risk score ${RISK_THRESHOLD} or higher`} focusKeys={["risk"]} focus={focus} className="md:col-span-2 lg:col-span-4">
        {risk.length === 0 ? <p className="text-sm text-muted-foreground">No customers at risk for these filters.</p> : (
          <RTable caption="Customers at risk">
            <RHead>
              <RTh>Customer</RTh><RTh>City</RTh><RTh>Risk</RTh><RTh>Top cluster</RTh><RTh>Assets affected</RTh><RTh>Owner</RTh><RTh><span className="sr-only">Action</span></RTh>
            </RHead>
            <RBody>
              {risk.map((r) => (
                <RRow key={r.customer.id}>
                  <RTd label="Customer"><span className="font-medium">{r.customer.name}</span></RTd>
                  <RTd label="City">{r.customer.city}</RTd>
                  <RTd label="Risk"><RiskScorePill score={r.score} breakdown={r.breakdown} /></RTd>
                  <RTd label="Top cluster">{r.topCluster ? <Link href={`/fieldbrain/clusters/${r.topCluster.id}`} className={linkCls}>{r.topCluster.name}</Link> : "—"}</RTd>
                  <RTd label="Assets affected">{r.topCluster ? <Link href={`/fieldbrain/ask?cluster=${r.topCluster.id}`} className="tabular-nums hover:underline">{r.assetsAffected}</Link> : <span className="tabular-nums">{r.assetsAffected}</span>}</RTd>
                  <RTd label="Owner">{r.customer.accountOwner}</RTd>
                  <RTd label="Action">
                    {r.topCluster ? <ActionDialog kind="sales_task" clusterId={r.topCluster.id} customerId={r.customer.id} title="Assign owner" className="rounded-full">Assign owner</ActionDialog> : "—"}
                  </RTd>
                </RRow>
              ))}
            </RBody>
          </RTable>
        )}
      </Section>
      <CreditTable list={list} focus={focus} />
    </>
  );
}

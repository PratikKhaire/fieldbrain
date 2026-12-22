import {
  MONTHS, componentPareto, getAsset, getCustomer, getJob, upcomingJobs, filterReports, monthlyCounts, customerRiskRows, salesOpportunities, RISK_THRESHOLD,
  type ClusterSummary, type Filters,
} from "@/lib/data";
import { formatMonth } from "@/lib/format";
import type { Finding } from "@/types";

/** Trend (%) from which a cluster counts as "emerging". */
export const EMERGING_PCT = 30;

/** Grid column spans (xl) for the bento, depending on whether the promo card is shown. */
export function spans(promo: boolean) {
  return {
    wide: promo ? "md:col-span-2 lg:col-span-3" : "md:col-span-2 lg:col-span-4",
    main: promo ? "md:col-span-2 lg:col-span-2" : "md:col-span-2 lg:col-span-3",
  };
}

export interface OverviewPoint { month: string; label: string; findings: number; reports: number }

/** Monthly findings (filtered) with monthly reports as the second series. */
export function overviewSeries(list: Finding[], filters: Filters): OverviewPoint[] {
  const reportList = filterReports(filters);
  const counts = monthlyCounts(list);
  return MONTHS.map((month, i) => ({
    month, label: formatMonth(month), findings: counts[i]?.count ?? 0, reports: reportList.filter((r) => r.date.startsWith(month)).length,
  }));
}

export function peakPoint(series: OverviewPoint[]): OverviewPoint | null {
  let best: OverviewPoint | null = null;
  for (const p of series) if (!best || p.findings > best.findings) best = p;
  return best && best.findings > 0 ? best : null;
}

export interface StatusSegment { key: string; label: string; value: number; color: string; dot: string }

/** Clusters grouped by trend: emerging (>= 30%), rising, stable, falling. */
export function clusterStatus(summaries: ClusterSummary[]): StatusSegment[] {
  const n = (f: (t: number) => boolean) => summaries.filter((s) => f(s.trendPct)).length;
  return [
    { key: "emerging", label: "Emerging", value: n((t) => t >= EMERGING_PCT), color: "var(--chart-3)", dot: "bg-chart-3" },
    { key: "rising", label: "Rising", value: n((t) => t > 0 && t < EMERGING_PCT), color: "var(--highlight)", dot: "bg-highlight" },
    { key: "falling", label: "Falling", value: n((t) => t < 0), color: "#FDE3A7", dot: "bg-[#FDE3A7]" },
    { key: "stable", label: "Stable", value: n((t) => t === 0), color: "var(--surface)", dot: "bg-surface border border-border" },
  ];
}

export function topClusterShares(summaries: ClusterSummary[], total: number, n = 4) {
  return [...summaries]
    .sort((a, b) => b.findings.length - a.findings.length)
    .slice(0, n)
    .map((s) => ({ summary: s, count: s.findings.length, pct: total > 0 ? Math.round((s.findings.length / total) * 100) : 0 }));
}

export function atRiskRows(list: Finding[]) {
  return customerRiskRows(list).filter((r) => r.score >= RISK_THRESHOLD && r.findingCount > 0);
}

export interface OwnerStack { owner: string; customers: string[]; valueEur: number }

/** Account owners of the at-risk customers, ordered by their highest-risk customer; value = estimated parts. */
export function accountOwners(list: Finding[]): OwnerStack[] {
  const opps = salesOpportunities(list);
  const out: OwnerStack[] = [];
  for (const r of atRiskRows(list)) {
    const owner = r.customer.accountOwner;
    let o = out.find((x) => x.owner === owner);
    if (!o) { o = { owner, customers: [], valueEur: 0 }; out.push(o); }
    o.customers.push(r.customer.name);
    o.valueEur += opps.find((p) => p.customer.id === r.customer.id)?.valueEur ?? 0;
  }
  return out;
}

export interface NextJob { id: string; href: string; hour: number; minute: number; hhmm: string; line: string; customer: string; model: string }

export function nextJob(): NextJob | null {
  const job = getJob("job-1") ?? upcomingJobs()[0];
  if (!job) return null;
  const asset = getAsset(job.assetId);
  const customer = asset ? getCustomer(asset.customerId) : undefined;
  const hhmm = job.date.slice(11, 16);
  const [h, m] = hhmm.split(":").map(Number);
  const model = asset?.model ?? "Service";
  const name = customer?.name ?? "Customer";
  return { id: job.id, href: `/jobs/${job.id}`, hour: h || 0, minute: m || 0, hhmm, customer: name, model, line: `${name} · ${model} ${job.type}` };
}

export interface ParetoBar { name: string; count: number; high: number; rest: number; cumulativePct: number; other: boolean }

/** Top components by findings; the tail is grouped as "Other". */
export function paretoBars(list: Finding[], n = 8): ParetoBar[] {
  const rows = componentPareto(list);
  const top = rows.slice(0, n).map((r) => ({ name: r.component, count: r.count, high: r.high, rest: r.count - r.high, cumulativePct: r.cumulativePct, other: false }));
  const tail = rows.slice(n);
  if (tail.length === 0) return top;
  const count = tail.reduce((a, r) => a + r.count, 0);
  const high = tail.reduce((a, r) => a + r.high, 0);
  return [...top, { name: `Other (${tail.length})`, count, high, rest: count - high, cumulativePct: 100, other: true }];
}

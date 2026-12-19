/**
 * Typed loaders and pure selectors over the sample JSON (PRD sections 3 and 11).
 * Every derived number in the UI comes from here, so screens always agree.
 */
import assetsJson from "@/data/assets.json";
import clustersJson from "@/data/clusters.json";
import customersJson from "@/data/customers.json";
import findingsJson from "@/data/findings.json";
import jobsJson from "@/data/jobs.json";
import oemJson from "@/data/oem.json";
import partsJson from "@/data/parts.json";
import reportsJson from "@/data/reports.json";
import techniciansJson from "@/data/technicians.json";
import { expandWord, queryWords } from "@/lib/synonyms";
import type {
  Asset, Cluster, Customer, EquipmentFamily, Finding, Job, Oem, Part, PartAction, ServiceReport, Severity, Technician,
} from "@/types";

export const oem = (oemJson as Oem[])[0];
export const customers = customersJson as Customer[];
export const assets = assetsJson as Asset[];
export const technicians = techniciansJson as Technician[];
export const parts = partsJson as Part[];
export const reports = reportsJson as ServiceReport[];
export const findings = findingsJson as Finding[];
export const clusters = clustersJson as Cluster[];
export const jobs = jobsJson as Job[];

/** The sample data is frozen "as of" this date, so numbers never drift with the real clock. */
export const AS_OF = "2026-12-19";
export const MONTHS = clusters[0].monthlyCounts.map((m) => m.month);
export const SEVERITIES: Severity[] = ["low", "medium", "high", "critical"];
export const SEVERITY_RANK: Record<Severity, number> = { low: 0, medium: 1, high: 2, critical: 3 };

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
const customerMap = byId(customers);
const assetMap = byId(assets);
const techMap = byId(technicians);
const partMap = byId(parts);
const reportMap = byId(reports);
const findingMap = byId(findings);
const clusterMap = byId(clusters);
const jobMap = byId(jobs);

export const getCustomer = (id: string) => customerMap.get(id);
export const getAsset = (id: string) => assetMap.get(id);
export const getTechnician = (id: string) => techMap.get(id);
export const getPart = (id: string) => partMap.get(id);
export const getReport = (id: string) => reportMap.get(id);
export const getFinding = (id: string) => findingMap.get(id);
export const getCluster = (id: string) => clusterMap.get(id);
export const getJob = (id: string) => jobMap.get(id);
export const findingsOfCluster = (id: string) => findings.filter((f) => f.clusterId === id);
export const familyOfFinding = (f: Finding) => assetMap.get(f.assetId)!.family;

// ---------- Dates ----------
const DAY = 86_400_000;
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const daysAgo = (iso: string) => daysBetween(iso.slice(0, 10), AS_OF);

// ---------- Filters ----------
export type FamilyFilter = "all" | EquipmentFamily;
export type Period = "3m" | "6m" | "12m";
export type SeverityFilter = "all" | "high";
export interface Filters { family: FamilyFilter; period: Period; severity: SeverityFilter }
export const DEFAULT_FILTERS: Filters = { family: "all", period: "12m", severity: "all" };
export const PERIOD_MONTHS: Record<Period, number> = { "3m": 3, "6m": 6, "12m": 12 };

/** Month keys in the period, offset back by `shift` periods (shift 1 = previous period). */
export function periodMonths(period: Period, shift = 0): string[] {
  const n = PERIOD_MONTHS[period];
  const end = MONTHS.length - n * shift;
  return MONTHS.slice(Math.max(0, end - n), Math.max(0, end));
}

export function parseFilters(params: { get(key: string): string | null }): Filters {
  const family = params.get("family");
  const period = params.get("period");
  const severity = params.get("severity");
  return {
    family: family === "compressor" || family === "pump" ? family : "all",
    period: period === "3m" || period === "6m" ? period : "12m",
    severity: severity === "high" ? "high" : "all",
  };
}

const severityOk = (s: Severity, f: SeverityFilter) => f === "all" || SEVERITY_RANK[s] >= SEVERITY_RANK.high;

export function filterFindings(filters: Filters, shift = 0, list: Finding[] = findings): Finding[] {
  const months = new Set(periodMonths(filters.period, shift));
  return list.filter(
    (f) =>
      months.has(f.date.slice(0, 7)) &&
      (filters.family === "all" || familyOfFinding(f) === filters.family) &&
      severityOk(f.severity, filters.severity),
  );
}

export function filterReports(filters: Filters, shift = 0): ServiceReport[] {
  const months = new Set(periodMonths(filters.period, shift));
  return reports.filter(
    (r) => months.has(r.date.slice(0, 7)) && (filters.family === "all" || assetMap.get(r.assetId)!.family === filters.family),
  );
}

// ---------- Trends ----------
/** Last 3 months vs previous 3 months, as a whole percentage. */
export function computeTrendPct(monthly: { count: number }[]): number {
  const last3 = monthly.slice(-3).reduce((a, m) => a + m.count, 0);
  const prev3 = monthly.slice(-6, -3).reduce((a, m) => a + m.count, 0);
  if (prev3 === 0) return last3 > 0 ? 100 : 0;
  return Math.round(((last3 - prev3) / prev3) * 100);
}

export function monthlyCounts(list: Finding[]): { month: string; count: number }[] {
  return MONTHS.map((month) => ({ month, count: list.filter((f) => f.date.startsWith(month)).length }));
}

export function severityMix(list: Finding[]): Record<Severity, number> {
  const mix: Record<Severity, number> = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const f of list) mix[f.severity]++;
  return mix;
}

export function highestSeverity(list: Finding[]): Severity {
  return list.reduce<Severity>((best, f) => (SEVERITY_RANK[f.severity] > SEVERITY_RANK[best] ? f.severity : best), "low");
}

// ---------- Customer risk (PRD section 3) ----------
export interface RiskBreakdown {
  /** Each part is already weighted; the four parts sum to the score. */
  highCritical: number; clusters: number; recency: number; assets: number;
  raw: { highCritical90: number; distinctClusters: number; daysSinceLast: number | null; assetsAffected: number; assetsTotal: number };
}
export interface CustomerRisk { customer: Customer; score: number; breakdown: RiskBreakdown }

/** Normalisation caps: reaching the cap gives the full weight for that part. */
const RISK_CAPS = { highCritical90: 16, clusters: 6, recencyDays: 30 } as const;

export function customerRisk(customerId: string): CustomerRisk {
  const customer = customerMap.get(customerId)!;
  const fs = findings.filter((f) => f.customerId === customerId);
  const recent = fs.filter((f) => daysAgo(f.date) <= 90);
  const highCritical90 = recent.filter((f) => SEVERITY_RANK[f.severity] >= SEVERITY_RANK.high).length;
  const distinctClusters = new Set(recent.filter((f) => f.clusterId).map((f) => f.clusterId)).size;
  const last = fs.reduce<string | null>((m, f) => (!m || f.date > m ? f.date : m), null);
  const daysSinceLast = last ? daysAgo(last) : null;
  const assetsTotal = assets.filter((a) => a.customerId === customerId).length;
  const assetsAffected = new Set(recent.map((f) => f.assetId)).size;

  const highCritical = 40 * Math.min(highCritical90 / RISK_CAPS.highCritical90, 1);
  const clustersPart = 30 * Math.min(distinctClusters / RISK_CAPS.clusters, 1);
  const recency = daysSinceLast === null ? 0 : 20 * Math.max(0, 1 - daysSinceLast / RISK_CAPS.recencyDays);
  const assetsPart = assetsTotal ? 10 * (assetsAffected / assetsTotal) : 0;
  const r1 = (n: number) => Math.round(n * 10) / 10;
  return {
    customer,
    score: Math.round(highCritical + clustersPart + recency + assetsPart),
    breakdown: {
      highCritical: r1(highCritical), clusters: r1(clustersPart), recency: r1(recency), assets: r1(assetsPart),
      raw: { highCritical90, distinctClusters, daysSinceLast, assetsAffected, assetsTotal },
    },
  };
}

export const RISK_THRESHOLD = 60;
export const RISK_HIGH = 75;

export interface CustomerRiskRow extends CustomerRisk {
  topCluster: Cluster | null; assetsAffected: number; reason: string; findingCount: number;
}

/** All customers with risk details, highest score first. `list` scopes top cluster/assets (e.g. filtered findings). */
export function customerRiskRows(list: Finding[] = findings): CustomerRiskRow[] {
  return customers
    .map((c) => {
      const risk = customerRisk(c.id);
      const fs = list.filter((f) => f.customerId === c.id);
      const counts = new Map<string, number>();
      for (const f of fs) if (f.clusterId) counts.set(f.clusterId, (counts.get(f.clusterId) ?? 0) + 1);
      const topId = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      const topCluster = topId ? clusterMap.get(topId)! : null;
      const { highCritical90, distinctClusters } = risk.breakdown.raw;
      const reason = `${highCritical90} high/critical findings and ${distinctClusters} problem clusters in 90 days`;
      return { ...risk, topCluster, assetsAffected: new Set(fs.map((f) => f.assetId)).size, reason, findingCount: fs.length };
    })
    .sort((a, b) => b.score - a.score);
}

export const customersAtRisk = () => customerRiskRows().filter((r) => r.score >= RISK_THRESHOLD);

// ---------- KPIs ----------
export interface Kpi { key: "reports" | "findings" | "clusters" | "risk" | "week"; label: string; value: number; delta: number | null }

export function getKpis(filters: Filters): Kpi[] {
  const cur = filterFindings(filters);
  const prevAvailable = PERIOD_MONTHS[filters.period] < 12;
  const prev = prevAvailable ? filterFindings(filters, 1) : null;
  const clusterCount = (l: Finding[]) => new Set(l.filter((f) => f.clusterId).map((f) => f.clusterId)).size;
  const riskCustomers = new Set(customersAtRisk().map((r) => r.customer.id));
  const riskIn = (l: Finding[]) => new Set(l.filter((f) => riskCustomers.has(f.customerId)).map((f) => f.customerId)).size;
  const weekStart = new Date(Date.parse(AS_OF) - 7 * DAY).toISOString().slice(0, 10);
  const prevWeekStart = new Date(Date.parse(AS_OF) - 14 * DAY).toISOString().slice(0, 10);
  const base = findings.filter((f) => (filters.family === "all" || familyOfFinding(f) === filters.family) && severityOk(f.severity, filters.severity));
  const week = base.filter((f) => f.date >= weekStart).length;
  const prevWeek = base.filter((f) => f.date >= prevWeekStart && f.date < weekStart).length;
  return [
    { key: "reports", label: "Reports processed", value: filterReports(filters).length, delta: prevAvailable ? filterReports(filters).length - filterReports(filters, 1).length : null },
    { key: "findings", label: "Findings detected", value: cur.length, delta: prev ? cur.length - prev.length : null },
    { key: "clusters", label: "Problem clusters", value: clusterCount(cur), delta: prev ? clusterCount(cur) - clusterCount(prev) : null },
    { key: "risk", label: "Customers at risk", value: riskIn(cur), delta: prev ? riskIn(cur) - riskIn(prev) : null },
    { key: "week", label: "New findings this week", value: week, delta: week - prevWeek },
  ];
}

// ---------- Clusters ----------
export interface ClusterSummary {
  cluster: Cluster; findings: Finding[]; customersAffected: number; assetsAffected: number;
  severity: Record<Severity, number>; trendPct: number; estimatedPartsValueEur: number;
}

export function clusterSummary(clusterId: string, list: Finding[] = findings): ClusterSummary {
  const cluster = clusterMap.get(clusterId)!;
  const fs = list.filter((f) => f.clusterId === clusterId);
  const assetsAffected = new Set(fs.map((f) => f.assetId)).size;
  const partsSum = cluster.partIds.reduce((a, id) => a + partMap.get(id)!.unitPriceEur, 0);
  return {
    cluster, findings: fs,
    customersAffected: new Set(fs.map((f) => f.customerId)).size,
    assetsAffected,
    severity: severityMix(fs),
    trendPct: computeTrendPct(monthlyCounts(fs)),
    estimatedPartsValueEur: partsSum * assetsAffected,
  };
}

/** Cluster summaries for a filtered finding list, sorted by trend (desc), skipping empty clusters. */
export function clusterSummaries(list: Finding[] = findings): ClusterSummary[] {
  return clusters
    .map((c) => clusterSummary(c.id, list))
    .filter((s) => s.findings.length > 0)
    .map((s) => ({ ...s, trendPct: s.cluster.trendPct }))
    .sort((a, b) => b.trendPct - a.trendPct);
}

export const emergingClusters = (n = 3) => [...clusters].sort((a, b) => b.trendPct - a.trendPct).slice(0, n);

export interface ClusterCustomerRow {
  customer: Customer; assets: number; findings: number; lastSeen: string; highestSeverity: Severity; riskScore: number;
}
export function clusterCustomers(clusterId: string): ClusterCustomerRow[] {
  const fs = findingsOfCluster(clusterId);
  const ids = [...new Set(fs.map((f) => f.customerId))];
  return ids
    .map((id) => {
      const cf = fs.filter((f) => f.customerId === id);
      return {
        customer: customerMap.get(id)!, assets: new Set(cf.map((f) => f.assetId)).size, findings: cf.length,
        lastSeen: cf.reduce((m, f) => (f.date > m ? f.date : m), ""), highestSeverity: highestSeverity(cf), riskScore: customerRisk(id).score,
      };
    })
    .sort((a, b) => b.findings - a.findings);
}

/** Monthly counts split per customer, for stacked bars: [{ month, [customerName]: count }]. */
export function clusterMonthlyByCustomer(clusterId: string): { rows: Record<string, string | number>[]; keys: string[] } {
  const fs = findingsOfCluster(clusterId);
  const keys = [...new Set(fs.map((f) => customerMap.get(f.customerId)!.name))];
  const rows = MONTHS.map((month) => {
    const row: Record<string, string | number> = { month };
    for (const k of keys) row[k] = 0;
    for (const f of fs) if (f.date.startsWith(month)) row[customerMap.get(f.customerId)!.name] = (row[customerMap.get(f.customerId)!.name] as number) + 1;
    return row;
  });
  return { rows, keys };
}

export interface PartUsage { part: Part; count: number; actions: Record<PartAction, number>; valueEur: number }

/** Parts used in the reports of the given findings. */
export function partUsage(list: Finding[], onlyPartIds?: string[]): PartUsage[] {
  const reportIds = new Set(list.map((f) => f.reportId));
  const usage = new Map<string, PartUsage>();
  for (const r of reports) {
    if (!reportIds.has(r.id)) continue;
    for (const p of r.partsUsed) {
      if (onlyPartIds && !onlyPartIds.includes(p.partId)) continue;
      const part = partMap.get(p.partId)!;
      const u = usage.get(p.partId) ?? { part, count: 0, actions: { replaced: 0, ordered: 0, adjusted: 0, installed: 0 }, valueEur: 0 };
      u.count += p.qty;
      u.actions[p.action] += p.qty;
      u.valueEur += p.qty * part.unitPriceEur;
      usage.set(p.partId, u);
    }
  }
  return [...usage.values()].sort((a, b) => b.count - a.count);
}

export const clusterPartUsage = (clusterId: string) => partUsage(findingsOfCluster(clusterId), clusterMap.get(clusterId)!.partIds);

export function componentCounts(list: Finding[]): { component: string; family: EquipmentFamily; count: number }[] {
  const m = new Map<string, { component: string; family: EquipmentFamily; count: number }>();
  for (const f of list) {
    const key = f.clusterId ? clusterMap.get(f.clusterId)!.component : f.component;
    const e = m.get(key) ?? { component: key, family: familyOfFinding(f), count: 0 };
    e.count++;
    m.set(key, e);
  }
  return [...m.values()].sort((a, b) => b.count - a.count);
}

// ---------- Sales ----------
export interface SalesOpportunity { customer: Customer; risk: number; cluster: Cluster; parts: { part: Part; qty: number }[]; valueEur: number; assetsAffected: number }

/** Likely parts per at-risk customer: their top cluster's parts × assets affected by that cluster. */
export function salesOpportunities(list: Finding[] = findings): SalesOpportunity[] {
  return customerRiskRows(list)
    .filter((r) => r.score >= RISK_THRESHOLD && r.topCluster)
    .map((r) => {
      const cluster = r.topCluster!;
      const assetsAffected = new Set(list.filter((f) => f.customerId === r.customer.id && f.clusterId === cluster.id).map((f) => f.assetId)).size;
      const ps = cluster.partIds.slice(0, 2).map((id) => ({ part: partMap.get(id)!, qty: assetsAffected }));
      return { customer: r.customer, risk: r.score, cluster, parts: ps, valueEur: ps.reduce((a, p) => a + p.qty * p.part.unitPriceEur, 0), assetsAffected };
    });
}

// ---------- Technician ----------
export const upcomingJobs = () => [...jobs].sort((a, b) => a.date.localeCompare(b.date));

/** Clusters seen on the models of upcoming jobs, with counts on those models. */
export function clustersForUpcomingModels(): { cluster: Cluster; models: string[]; count: number }[] {
  const models = [...new Set(upcomingJobs().map((j) => assetMap.get(j.assetId)!.model))];
  return clusters
    .map((c) => {
      const fs = findingsOfCluster(c.id).filter((f) => models.includes(assetMap.get(f.assetId)!.model));
      return { cluster: c, models: [...new Set(fs.map((f) => assetMap.get(f.assetId)!.model))], count: fs.length };
    })
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count);
}

/** "Learn from seniors": the most detailed recent clustered findings by senior technicians. */
export function seniorFindings(n = 5): { finding: Finding; technician: Technician; report: ServiceReport }[] {
  return findings
    .map((f) => ({ finding: f, report: reportMap.get(f.reportId)! }))
    .map((x) => ({ ...x, technician: techMap.get(x.report.technicianId)! }))
    .filter((x) => x.technician.seniority === "senior" && x.finding.clusterId && daysAgo(x.finding.date) <= 120)
    .sort((a, b) => b.finding.sentence.length - a.finding.sentence.length || b.finding.date.localeCompare(a.finding.date))
    .slice(0, n);
}

// ---------- Job brief (Screen 4) ----------
export interface JobBrief {
  job: Job; asset: Asset; customer: Customer; technician: Technician;
  similar: { cluster: Cluster; count: number; whatOthersFound: string }[];
  history: Finding[];
  partsToCarry: Part[];
  checks: { clusterName: string; text: string }[];
}

/** A cluster matches a note if any of its phrasings or finding sentences contain a synonym of a note word. */
function clusterMatchesText(c: Cluster, text: string): boolean {
  const terms = queryWords(text).flatMap(expandWord);
  const corpus = [c.name, ...c.phrasings.map((p) => p.text), ...findingsOfCluster(c.id).map((f) => f.sentence)].join(" ").toLowerCase();
  return terms.some((t) => t.length > 3 && corpus.includes(t));
}

export function jobBrief(jobId: string): JobBrief | null {
  const job = jobMap.get(jobId);
  if (!job) return null;
  const asset = assetMap.get(job.assetId)!;
  const modelFindings = (c: Cluster) => findingsOfCluster(c.id).filter((f) => assetMap.get(f.assetId)!.model === asset.model);
  const similar = clusters
    .filter((c) => c.family === asset.family && clusterMatchesText(c, job.supervisorNote))
    .map((c) => ({ cluster: c, count: modelFindings(c).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 2)
    .map((x) => ({ ...x, whatOthersFound: `Most often: “${x.cluster.phrasings[0].text}”. ${x.cluster.likelyRootCause.split(/[,;.]/)[0]}.` }));
  const history = findings.filter((f) => f.assetId === asset.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  // Primary part of each similar cluster, then the first cluster's consumable (last listed part, e.g. gasket set).
  const carry: string[] = [];
  for (const s of similar) carry.push(s.cluster.partIds[0]);
  if (similar[0]) carry.push(similar[0].cluster.partIds[similar[0].cluster.partIds.length - 1]);
  return {
    job, asset, customer: customerMap.get(asset.customerId)!, technician: techMap.get(job.technicianId)!,
    similar, history,
    partsToCarry: [...new Set(carry)].map((id) => partMap.get(id)!),
    checks: similar.map((s) => ({ clusterName: s.cluster.name, text: s.cluster.recommendedCheck })),
  };
}

import assetsJson from "@/data/assets.json";
import clustersJson from "@/data/clusters.json";
import customersJson from "@/data/customers.json";
import findingsJson from "@/data/findings.json";
import jobsJson from "@/data/jobs.json";
import oemJson from "@/data/oem.json";
import partsJson from "@/data/parts.json";
import reportsJson from "@/data/reports.json";
import techniciansJson from "@/data/technicians.json";
import notesJson from "@/data/notes.json";
import customerFactorsJson from "@/data/customer-factors.json";
import { expandWord, queryWords } from "@/lib/synonyms";
import type {
  Asset, Cluster, Customer, CustomerFactor, CustomerFactorKind, EquipmentFamily, Finding, FixType, Job, MachineType, Oem, Part, PartAction,
  ReportNote, Responsibility, RootCause, SafetyKind, ServiceReport, Severity, Technician,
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
export const safetyNotes = notesJson as ReportNote[];
export const customerFactors = customerFactorsJson as CustomerFactor[];

// Fixed "today" for the sample data, so the numbers never drift.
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

const DAY = 86_400_000;
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const daysAgo = (iso: string) => daysBetween(iso.slice(0, 10), AS_OF);

export type FamilyFilter = "all" | EquipmentFamily;
export type Period = "3m" | "6m" | "12m";
export type SeverityFilter = "all" | "high";
export interface Filters { family: FamilyFilter; period: Period; severity: SeverityFilter; model: string }
export const DEFAULT_FILTERS: Filters = { family: "all", period: "12m", severity: "all", model: "all" };
export const PILOT_MODEL = "NA-350";
const MODELS = new Set(assets.map((a) => a.model));
export const PERIOD_MONTHS: Record<Period, number> = { "3m": 3, "6m": 6, "12m": 12 };

export function periodMonths(period: Period, shift = 0): string[] {
  const n = PERIOD_MONTHS[period];
  const end = MONTHS.length - n * shift;
  return MONTHS.slice(Math.max(0, end - n), Math.max(0, end));
}

export function parseFilters(params: { get(key: string): string | null }): Filters {
  const family = params.get("family");
  const period = params.get("period");
  const severity = params.get("severity");
  const model = params.get("model");
  return {
    family: family === "compressor" || family === "pump" ? family : "all",
    period: period === "3m" || period === "6m" ? period : "12m",
    severity: severity === "high" ? "high" : "all",
    model: model && MODELS.has(model) ? model : "all",
  };
}

const severityOk = (s: Severity, f: SeverityFilter) => f === "all" || SEVERITY_RANK[s] >= SEVERITY_RANK.high;

export function filterFindings(filters: Filters, shift = 0, list: Finding[] = findings): Finding[] {
  const months = new Set(periodMonths(filters.period, shift));
  return list.filter(
    (f) =>
      months.has(f.date.slice(0, 7)) &&
      (filters.family === "all" || familyOfFinding(f) === filters.family) &&
      (filters.model === "all" || assetMap.get(f.assetId)!.model === filters.model) &&
      severityOk(f.severity, filters.severity),
  );
}

export function filterReports(filters: Filters, shift = 0): ServiceReport[] {
  const months = new Set(periodMonths(filters.period, shift));
  return reports.filter(
    (r) => months.has(r.date.slice(0, 7)) &&
      (filters.family === "all" || assetMap.get(r.assetId)!.family === filters.family) &&
      (filters.model === "all" || assetMap.get(r.assetId)!.model === filters.model),
  );
}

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

// Industrility's customer risk score: problems + 2 × high-severity problems + customer factors.
// Safety-floor notes (gas leak, arc flash, bypassed interlock) count as high-severity problems.
export interface RiskBreakdown { problems: number; highSeverity: number; safetyFloor: number; customerFactors: number }
export interface CustomerRisk { customer: Customer; score: number; breakdown: RiskBreakdown }

export const riskScoreOf = (b: RiskBreakdown) => b.problems + b.safetyFloor + 2 * (b.highSeverity + b.safetyFloor) + b.customerFactors;

export function customerRisk(customerId: string): CustomerRisk {
  const customer = customerMap.get(customerId)!;
  const fs = findings.filter((f) => f.customerId === customerId);
  const breakdown: RiskBreakdown = {
    problems: fs.length,
    highSeverity: fs.filter((f) => SEVERITY_RANK[f.severity] >= SEVERITY_RANK.high).length,
    safetyFloor: safetyNotes.filter((n) => n.customerId === customerId && n.floor).length,
    customerFactors: customerFactors.filter((n) => n.customerId === customerId).length,
  };
  return { customer, score: riskScoreOf(breakdown), breakdown };
}

export const RISK_THRESHOLD = 60;
export const RISK_HIGH = 75;

export interface CustomerRiskRow extends CustomerRisk {
  topCluster: Cluster | null; assetsAffected: number; reason: string; findingCount: number;
}

export function customerRiskRows(list: Finding[] = findings): CustomerRiskRow[] {
  return customers
    .map((c) => {
      const risk = customerRisk(c.id);
      const fs = list.filter((f) => f.customerId === c.id);
      const counts = new Map<string, number>();
      for (const f of fs) if (f.clusterId) counts.set(f.clusterId, (counts.get(f.clusterId) ?? 0) + 1);
      const topId = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      const topCluster = topId ? clusterMap.get(topId)! : null;
      const { highSeverity, safetyFloor, customerFactors: cfs } = risk.breakdown;
      const reason = `${highSeverity + safetyFloor} high-severity problems and ${cfs} customer factors`;
      return { ...risk, topCluster, assetsAffected: new Set(fs.map((f) => f.assetId)).size, reason, findingCount: fs.length };
    })
    .sort((a, b) => b.score - a.score);
}

export const customersAtRisk = () => customerRiskRows().filter((r) => r.score >= RISK_THRESHOLD);

export interface Kpi { key: "reports" | "findings" | "clusters" | "risk"; label: string; value: number; unit: string; deltaPct: number | null; deltaLabel: string | null }

const PERIOD_DELTA_LABEL: Record<Period, string | null> = { "3m": "vs last quarter", "6m": "vs previous 6 months", "12m": null };
const pctChange = (cur: number, prev: number) => (prev === 0 ? null : Math.round(((cur - prev) / prev) * 100));

// 12M has no earlier period in the sample data, so it shows no delta rather than a made-up one.
export function getKpis(filters: Filters): Kpi[] {
  const label = PERIOD_DELTA_LABEL[filters.period];
  const cur = filterFindings(filters);
  const prev = label ? filterFindings(filters, 1) : null;
  const clusterCount = (l: Finding[]) => new Set(l.filter((f) => f.clusterId).map((f) => f.clusterId)).size;
  const riskCustomers = new Set(customersAtRisk().map((r) => r.customer.id));
  const riskIn = (l: Finding[]) => new Set(l.filter((f) => riskCustomers.has(f.customerId)).map((f) => f.customerId)).size;
  const reportsNow = filterReports(filters).length;
  const delta = (a: number, b: number | null) => (label && b !== null ? pctChange(a, b) : null);
  const k = (key: Kpi["key"], name: string, value: number, unit: string, before: number | null): Kpi => {
    const d = delta(value, before);
    return { key, label: name, value, unit, deltaPct: d, deltaLabel: d === null ? null : label };
  };
  return [
    k("reports", "Reports processed", reportsNow, "reports", label ? filterReports(filters, 1).length : null),
    k("findings", "Findings detected", cur.length, "findings", prev ? prev.length : null),
    k("clusters", "Problem clusters", clusterCount(cur), "clusters", prev ? clusterCount(prev) : null),
    k("risk", "Customers at risk", riskIn(cur), "customers", prev ? riskIn(prev) : null),
  ];
}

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

export interface SalesOpportunity { customer: Customer; risk: number; cluster: Cluster; parts: { part: Part; qty: number }[]; valueEur: number; assetsAffected: number }

export function salesOpportunities(list: Finding[] = findings): SalesOpportunity[] {
  return customerRiskRows(list)
    .filter((r) => r.score >= RISK_THRESHOLD && r.topCluster)
    .map((r) => {
      const cluster = r.topCluster!;
      const assetsAffected = new Set(list.filter((f) => f.customerId === r.customer.id && f.clusterId === cluster.id).map((f) => f.assetId)).size;
      const findingCount = list.filter((f) => f.customerId === r.customer.id && f.clusterId === cluster.id).length;
      // Main part: one per affected asset. Second part: one per finding (kits and inserts are used every time).
      const ps = cluster.partIds.slice(0, 2).map((id, i) => ({ part: partMap.get(id)!, qty: i === 0 ? assetsAffected : findingCount }));
      return { customer: r.customer, risk: r.score, cluster, parts: ps, valueEur: ps.reduce((a, p) => a + p.qty * p.part.unitPriceEur, 0), assetsAffected };
    });
}

export const upcomingJobs = () => [...jobs].sort((a, b) => a.date.localeCompare(b.date));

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

export function seniorFindings(n = 5): { finding: Finding; technician: Technician; report: ServiceReport }[] {
  return findings
    .map((f) => ({ finding: f, report: reportMap.get(f.reportId)! }))
    .map((x) => ({ ...x, technician: techMap.get(x.report.technicianId)! }))
    .filter((x) => x.technician.seniority === "senior" && x.finding.clusterId && daysAgo(x.finding.date) <= 120)
    .sort((a, b) => b.finding.sentence.length - a.finding.sentence.length || b.finding.date.localeCompare(a.finding.date))
    .slice(0, n);
}

export interface JobBrief {
  job: Job; asset: Asset; customer: Customer; technician: Technician;
  similar: { cluster: Cluster; count: number; whatOthersFound: string }[];
  history: Finding[];
  partsToCarry: Part[];
  checks: { clusterName: string; text: string }[];
}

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

export interface TechnicianCredit { technician: Technician; findings: number; orders: number; valueEur: number }

// A finding "became an order" when its visit ordered or replaced one of its cluster's parts.
export function technicianCredit(list: Finding[] = findings): TechnicianCredit[] {
  const byTech = new Map<string, TechnicianCredit>();
  for (const f of list) {
    const report = reportMap.get(f.reportId)!;
    const tech = techMap.get(report.technicianId)!;
    const row = byTech.get(tech.id) ?? { technician: tech, findings: 0, orders: 0, valueEur: 0 };
    row.findings++;
    const partIds = f.clusterId ? clusterMap.get(f.clusterId)!.partIds : [];
    const ordered = report.partsUsed.filter((p) => partIds.includes(p.partId) && (p.action === "ordered" || p.action === "replaced"));
    if (ordered.length) {
      row.orders++;
      row.valueEur += ordered.reduce((a, p) => a + p.qty * partMap.get(p.partId)!.unitPriceEur, 0);
    }
    byTech.set(tech.id, row);
  }
  return [...byTech.values()].sort((a, b) => b.valueEur - a.valueEur);
}

// ---- Fleet insights (component Pareto, root cause, customer factors, plant type, fix type, parts) ----

export type FindingCategory = "high" | "medium" | "safety" | "customer";
export const CATEGORY_LABEL: Record<FindingCategory, string> = { high: "High severity", medium: "Medium severity", safety: "Risk & safety note", customer: "Customer factor" };
export const findingCategory = (f: Finding): FindingCategory => (SEVERITY_RANK[f.severity] >= SEVERITY_RANK.high ? "high" : "medium");

export const ROOT_CAUSE_LABEL: Record<RootCause, string> = { maintenance: "Maintenance", process: "Process conditions", vendor: "Vendor", installation: "Installation", design: "Product design" };
export const RESPONSIBILITY_LABEL: Record<Responsibility, string> = { customer: "Customer", supplier: "Supplier", service: "Service team", oem: "OEM" };
export const FIX_TYPE_LABEL: Record<FixType, string> = { repaired: "Repaired", replaced: "Replaced", escalated: "Escalated" };
export const MACHINE_TYPE_LABEL: Record<MachineType, string> = { reciprocating: "Reciprocating", rotary_screw: "Rotary screw", centrifugal: "Centrifugal" };
export const CUSTOMER_FACTOR_LABEL: Record<CustomerFactorKind, string> = {
  parts_not_ordered: "Parts not ordered", deferred_maintenance: "Deferred maintenance", past_service_hours: "Past service hours",
  non_compliance: "Non-compliance", air_quality: "Air quality",
};
export const SAFETY_LABEL: Record<SafetyKind, string> = { gas_leak: "Gas leak", arc_flash: "Arc flash", bypassed_interlock: "Bypassed interlock", missing_guard: "Missing guard", hot_surface: "Hot surface" };

export interface Share<K extends string = string> { key: K; label: string; count: number; pct: number }
function shares<K extends string>(keys: K[], labels: Record<K, string>): Share<K>[] {
  const total = keys.length || 1;
  const counts = new Map<K, number>();
  for (const k of keys) counts.set(k, (counts.get(k) ?? 0) + 1);
  return [...counts.entries()].map(([key, count]) => ({ key, label: labels[key], count, pct: Math.round((count / total) * 1000) / 10 })).sort((a, b) => b.count - a.count);
}

export interface ComponentRow { component: string; count: number; high: number; cumulativePct: number }
export function componentPareto(list: Finding[] = findings): ComponentRow[] {
  const map = new Map<string, { count: number; high: number }>();
  for (const f of list) {
    const m = map.get(f.component) ?? { count: 0, high: 0 };
    m.count++; if (SEVERITY_RANK[f.severity] >= SEVERITY_RANK.high) m.high++;
    map.set(f.component, m);
  }
  let run = 0;
  return [...map.entries()].sort((a, b) => b[1].count - a[1].count).map(([component, m]) => {
    run += m.count;
    return { component, ...m, cumulativePct: Math.round((run / (list.length || 1)) * 100) };
  });
}

export const rootCauseShares = (list: Finding[] = findings) => shares(list.map((f) => f.rootCause), ROOT_CAUSE_LABEL);
export const responsibilityShares = (list: Finding[] = findings) => shares(list.map((f) => f.responsibility), RESPONSIBILITY_LABEL);
export const fixTypeShares = (list: Finding[] = findings) => shares(list.map((f) => f.fixType), FIX_TYPE_LABEL);
export const machineTypeShares = (list: Finding[] = findings) => shares(list.map((f) => assetMap.get(f.assetId)!.machineType), MACHINE_TYPE_LABEL);

// Notes and factors from the same reports as the filtered findings' period/family/model.
const inFilters = (f: Filters) => {
  const months = new Set(periodMonths(f.period));
  return (n: { assetId: string; date: string }) => {
    const a = assetMap.get(n.assetId)!;
    return months.has(n.date.slice(0, 7)) && (f.family === "all" || a.family === f.family) && (f.model === "all" || a.model === f.model);
  };
};
export const filterCustomerFactors = (f: Filters) => customerFactors.filter(inFilters(f));
export const filterSafetyNotes = (f: Filters) => safetyNotes.filter(inFilters(f));
export const customerFactorShares = (f: Filters) => shares(filterCustomerFactors(f).map((n) => n.kind), CUSTOMER_FACTOR_LABEL);

export interface PartShare { part: Part; uses: number; pct: number; topAction: PartAction; topActionPct: number }
export function partShares(list: Finding[] = findings): PartShare[] {
  const reportIds = new Set(list.map((f) => f.reportId));
  const rows = new Map<string, { uses: number; actions: Map<PartAction, number> }>();
  let total = 0;
  for (const r of reports) {
    if (!reportIds.has(r.id)) continue;
    for (const p of r.partsUsed) {
      const row = rows.get(p.partId) ?? { uses: 0, actions: new Map() };
      row.uses++; total++;
      row.actions.set(p.action, (row.actions.get(p.action) ?? 0) + 1);
      rows.set(p.partId, row);
    }
  }
  return [...rows.entries()].map(([id, r]) => {
    const [topAction, n] = [...r.actions.entries()].sort((a, b) => b[1] - a[1])[0];
    return { part: partMap.get(id)!, uses: r.uses, pct: Math.round((r.uses / (total || 1)) * 1000) / 10, topAction, topActionPct: Math.round((n / r.uses) * 100) };
  }).sort((a, b) => b.uses - a.uses);
}

// Cluster tiers from the blog: Strong 10+, Emerging 5-9, Weak 3-4.
export type ClusterTier = "strong" | "emerging" | "weak";
export const clusterTier = (count: number): ClusterTier | null => (count >= 10 ? "strong" : count >= 5 ? "emerging" : count >= 3 ? "weak" : null);
export const CLUSTER_TIER_LABEL: Record<ClusterTier, string> = { strong: "Strong", emerging: "Emerging", weak: "Weak" };

export const notesForReport = (reportId: string) => ({
  safety: safetyNotes.filter((n) => n.reportId === reportId),
  factors: customerFactors.filter((n) => n.reportId === reportId),
});

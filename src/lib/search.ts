import Fuse, { type Expression, type FuseResult } from "fuse.js";
import {
  MONTHS, SEVERITIES, SEVERITY_RANK, clusters, computeTrendPct, findings, getAsset, getCluster, getCustomer, monthlyCounts,
  customers as allCustomers,
} from "@/lib/data";
import { expandWord, queryWords } from "@/lib/synonyms";
import type { Finding, Severity } from "@/types";

export const SUGGESTED_QUERIES = [
  "high vibration and bearing wear",
  "seal leaking on pumps",
  "overheating under load",
  "coupling insert cracked",
] as const;

export const UNCLASSIFIED = "unclassified";

export type SortKey = "relevance" | "newest" | "severity";
export interface SearchFilters { family?: string; cluster?: string; customer?: string; severity?: string }
export interface SearchResult { finding: Finding; score: number; match: number; terms: string[] }
export interface SearchOutput { results: SearchResult[]; total: number; customers: number }
export interface ResultGroup { clusterId: string; name: string; results: SearchResult[] }
export interface Answer { lines: string[] }

interface Doc { id: string; sentence: string; component: string; clusterName: string; clusterPhrasings: string }

const docs: Doc[] = findings.map((f) => {
  const c = f.clusterId ? getCluster(f.clusterId) : undefined;
  return {
    id: f.id,
    sentence: f.sentence,
    component: f.component,
    clusterName: c?.name ?? "",
    clusterPhrasings: c ? c.phrasings.map((p) => p.text).join(" ; ") : "",
  };
});

const fuse = new Fuse(docs, {
  keys: [
    { name: "sentence", weight: 0.6 },
    { name: "component", weight: 0.2 },
    { name: "clusterName", weight: 0.1 },
    { name: "clusterPhrasings", weight: 0.1 },
  ],
  threshold: 0.4,
  ignoreLocation: true,
  includeMatches: true,
  includeScore: true,
});

// Fuzzy matches this tight or tighter count as a real hit; looser ones are noise.
const STRONG_SCORE = 0.3;

const singular = (w: string) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);

const findingById = new Map(findings.map((f) => [f.id, f]));
const familyOf = (f: Finding) => getAsset(f.assetId)!.family;
const clusterKey = (f: Finding) => f.clusterId ?? UNCLASSIFIED;

interface Ranked { finding: Finding; score: number; coverage: number; terms: string[] }
const rankCache = new Map<string, Ranked[]>();

function orQuery(terms: string[]): Expression {
  const clauses: Expression[] = terms.flatMap((t): Expression[] => [{ sentence: t }, { component: t }, { clusterName: t }, { clusterPhrasings: t }]);
  return { $or: clauses };
}

// Rank every finding against the query; keeps only findings matching at least half of the matched concepts.
function rank(query: string): Ranked[] {
  const key = query.trim().toLowerCase();
  const cached = rankCache.get(key);
  if (cached) return cached;
  const words = queryWords(key).map(singular);
  const concepts = Array.from(new Set(words)).map((w) => expandWord(w));
  const acc = new Map<string, { scores: number[]; terms: Set<string> }>();
  concepts.forEach((terms) => {
    const hits: FuseResult<Doc>[] = fuse.search(orQuery(terms));
    for (const h of hits) {
      if ((h.score ?? 1) > STRONG_SCORE) continue;
      const entry = acc.get(h.item.id) ?? { scores: [], terms: new Set<string>() };
      entry.scores.push(h.score ?? 0);
      terms.forEach((t) => entry.terms.add(t));
      acc.set(h.item.id, entry);
    }
  });
  const maxCoverage = Math.max(0, ...Array.from(acc.values()).map((e) => e.scores.length));
  const minCoverage = Math.max(1, Math.ceil(maxCoverage / 2));
  const ranked: Ranked[] = [];
  for (const [id, e] of acc) {
    if (e.scores.length < minCoverage) continue;
    const finding = findingById.get(id)!;
    const lower = finding.sentence.toLowerCase();
    const terms = Array.from(e.terms).filter((t) => lower.includes(t.toLowerCase()));
    ranked.push({ finding, score: e.scores.reduce((a, b) => a + b, 0) / e.scores.length, coverage: e.scores.length, terms });
  }
  ranked.sort((a, b) => b.coverage - a.coverage || a.score - b.score || b.finding.date.localeCompare(a.finding.date));
  rankCache.set(key, ranked);
  return ranked;
}

function base(query: string): Ranked[] {
  if (!queryWords(query).length) {
    return [...findings]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((finding) => ({ finding, score: 0, coverage: 0, terms: [] }));
  }
  return rank(query);
}

function passes(f: Finding, filters: SearchFilters, skip?: keyof SearchFilters): boolean {
  return (
    (skip === "family" || !filters.family || familyOf(f) === filters.family) &&
    (skip === "cluster" || !filters.cluster || clusterKey(f) === filters.cluster) &&
    (skip === "customer" || !filters.customer || f.customerId === filters.customer) &&
    (skip === "severity" || !filters.severity || f.severity === filters.severity)
  );
}

// Fuse scores run 0 (perfect) to 1 (no match); show them as a 0-100 match percentage.
export const matchPct = (score: number) => Math.max(0, Math.min(100, Math.round((1 - score) * 100)));

export function sortResults(results: SearchResult[], sort: SortKey): SearchResult[] {
  const list = [...results];
  if (sort === "newest") list.sort((a, b) => b.finding.date.localeCompare(a.finding.date));
  else if (sort === "severity")
    list.sort((a, b) => SEVERITY_RANK[b.finding.severity] - SEVERITY_RANK[a.finding.severity] || b.finding.date.localeCompare(a.finding.date));
  return list;
}

export function search(query: string, filters: SearchFilters = {}, sort: SortKey = "relevance"): SearchOutput {
  const results = sortResults(
    base(query).filter((r) => passes(r.finding, filters)).map(({ finding, score, terms }) => ({ finding, score, match: matchPct(score), terms })),
    sort,
  );
  return {
    results,
    total: results.length,
    customers: new Set(results.map((r) => r.finding.customerId)).size,
  };
}

export interface FacetOption { value: string; label: string; count: number }
export interface Facets { family: FacetOption[]; cluster: FacetOption[]; customer: FacetOption[]; severity: FacetOption[] }

export function facetCounts(query: string, filters: SearchFilters = {}): Facets {
  const pool = base(query).map((r) => r.finding);
  const count = (facet: keyof SearchFilters, valueOf: (f: Finding) => string) => {
    const m = new Map<string, number>();
    for (const f of pool) if (passes(f, filters, facet)) m.set(valueOf(f), (m.get(valueOf(f)) ?? 0) + 1);
    return m;
  };
  const build = (m: Map<string, number>, options: { value: string; label: string }[], keepSelected?: string): FacetOption[] =>
    options
      .map((o) => ({ ...o, count: m.get(o.value) ?? 0 }))
      .filter((o) => o.count > 0 || o.value === keepSelected);
  return {
    family: build(count("family", familyOf), [{ value: "compressor", label: "Compressor" }, { value: "pump", label: "Pump" }], filters.family),
    cluster: build(
      count("cluster", clusterKey),
      [...clusters.map((c) => ({ value: c.id, label: c.name })), { value: UNCLASSIFIED, label: "Unclassified" }],
      filters.cluster,
    ),
    customer: build(count("customer", (f) => f.customerId), allCustomers.map((c) => ({ value: c.id, label: c.name })), filters.customer),
    severity: build(
      count("severity", (f) => f.severity),
      [...SEVERITIES].reverse().map((s) => ({ value: s, label: s[0].toUpperCase() + s.slice(1) })),
      filters.severity,
    ),
  };
}

export function groupByCluster(results: SearchResult[]): ResultGroup[] {
  const map = new Map<string, ResultGroup>();
  for (const r of results) {
    const id = clusterKey(r.finding);
    const g = map.get(id) ?? { clusterId: id, name: id === UNCLASSIFIED ? "Unclassified" : getCluster(id)!.name, results: [] };
    g.results.push(r);
    map.set(id, g);
  }
  return Array.from(map.values()).sort((a, b) => b.results.length - a.results.length);
}

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

export function buildAnswer(results: SearchResult[]): Answer {
  if (!results.length) return { lines: [] };
  const list = results.map((r) => r.finding);
  const lines: string[] = [];
  const top = groupByCluster(results)[0];
  if (top.clusterId !== UNCLASSIFIED) {
    const models = new Map<string, number>();
    for (const r of top.results) {
      const a = getAsset(r.finding.assetId)!;
      models.set(a.model, (models.get(a.model) ?? 0) + 1);
    }
    const [model, modelCount] = Array.from(models.entries()).sort((a, b) => b[1] - a[1])[0];
    const family = getAsset(top.results[0].finding.assetId)!.family;
    lines.push(`Most matches are **${top.name}** on **${model}** ${family === "pump" ? "pumps" : "compressors"} (${modelCount} of ${list.length}).`);
  } else {
    lines.push(`${plural(list.length, "matching finding")} ${list.length === 1 ? "has" : "have"} no problem cluster yet.`);
  }
  const pct = computeTrendPct(monthlyCounts(list));
  const trend = pct > 0 ? `Mentions rose ${pct}% this quarter.` : pct < 0 ? `Mentions fell ${Math.abs(pct)}% this quarter.` : "Mentions were flat this quarter.";
  const perCustomer = new Map<string, number>();
  for (const f of list) perCustomer.set(f.customerId, (perCustomer.get(f.customerId) ?? 0) + 1);
  const names = Array.from(perCustomer.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([id]) => getCustomer(id)!.name);
  lines.push(`${trend} Most affected: ${names.join(", ")}.`);
  return { lines };
}

export function severityLabel(s: Severity): string {
  return s[0].toUpperCase() + s.slice(1);
}

export interface SearchStats {
  matches: number;
  component: string | null;
  componentMatches: number;
  componentTotal: number;
  sharePct: number;
  assets: number;
  customers: number;
  year: string;
  monthly: { month: string; count: number }[];
}

// Share = matches on the most-matched component / every finding on that component (stays within 0-100%).
export function searchStats(results: SearchResult[]): SearchStats {
  const list = results.map((r) => r.finding);
  const perComponent = new Map<string, number>();
  for (const f of list) perComponent.set(f.component, (perComponent.get(f.component) ?? 0) + 1);
  const top = Array.from(perComponent.entries()).sort((a, b) => b[1] - a[1])[0];
  const component = top?.[0] ?? null;
  const componentTotal = component ? findings.filter((f) => f.component === component).length : 0;
  return {
    matches: list.length,
    component,
    componentMatches: top?.[1] ?? 0,
    componentTotal,
    sharePct: componentTotal ? Math.round((top[1] / componentTotal) * 1000) / 10 : 0,
    assets: new Set(list.map((f) => f.assetId)).size,
    customers: new Set(list.map((f) => f.customerId)).size,
    year: MONTHS[0].slice(0, 4),
    monthly: monthlyCounts(list),
  };
}

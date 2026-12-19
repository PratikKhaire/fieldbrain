import { describe, expect, it } from "vitest";
import {
  clusters, clusterSummary, computeTrendPct, customerRiskRows, customersAtRisk, DEFAULT_FILTERS, filterFindings,
  findings, getKpis, jobBrief, monthlyCounts, reports,
} from "@/lib/data";

describe("sample data (PRD section 4)", () => {
  it("has the PRD counts", () => {
    expect(reports).toHaveLength(220);
    expect(findings).toHaveLength(211);
    expect(findings.filter((f) => !f.clusterId)).toHaveLength(20);
    expect(clusters).toHaveLength(6);
    expect(reports.filter((r) => r.findingIds.length === 0)).toHaveLength(40);
  });
  it("puts every finding sentence word for word in its report notes", () => {
    for (const f of findings) expect(reports.find((r) => r.id === f.reportId)!.notes).toContain(f.sentence);
  });
  it("stores cluster aggregates that match the findings", () => {
    for (const c of clusters) {
      const fs = findings.filter((f) => f.clusterId === c.id);
      expect(c.findingIds).toHaveLength(fs.length);
      expect(c.phrasings.reduce((a, p) => a + p.count, 0)).toBe(fs.length);
      expect(computeTrendPct(monthlyCounts(fs))).toBe(c.trendPct);
    }
  });
});

describe("selectors", () => {
  it("computes trend as last 3 vs previous 3 months", () => {
    const m = [0, 0, 0, 0, 0, 0, 2, 2, 2, 3, 3, 2].map((count) => ({ count }));
    expect(computeTrendPct(m)).toBe(33);
    expect(computeTrendPct([{ count: 0 }])).toBe(0);
  });
  it("keeps risk scores in range and breakdown parts summing to the score", () => {
    for (const r of customerRiskRows()) {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
      const b = r.breakdown;
      expect(Math.abs(b.highCritical + b.clusters + b.recency + b.assets - r.score)).toBeLessThanOrEqual(1);
    }
    expect(customersAtRisk().length).toBeGreaterThan(0);
  });
  it("returns KPIs consistent with the filtered findings", () => {
    const kpis = getKpis(DEFAULT_FILTERS);
    expect(kpis.find((k) => k.key === "reports")!.value).toBe(220);
    expect(kpis.find((k) => k.key === "findings")!.value).toBe(211);
    expect(kpis.find((k) => k.key === "clusters")!.value).toBe(6);
    const pumps = getKpis({ ...DEFAULT_FILTERS, family: "pump" });
    expect(pumps.find((k) => k.key === "findings")!.value).toBe(filterFindings({ ...DEFAULT_FILTERS, family: "pump" }).length);
  });
  it("summarises valve seat wear", () => {
    const s = clusterSummary("valve-seat-wear");
    expect(s.findings).toHaveLength(46);
    expect(s.estimatedPartsValueEur).toBeGreaterThan(0);
  });
  it("builds the job-1 brief with bearing and coupling wear on NA-350", () => {
    const b = jobBrief("job-1")!;
    expect(b.asset.serial).toBe("NA350-24-0187");
    expect(b.similar.map((s) => [s.cluster.id, s.count])).toEqual([["bearing-wear", 24], ["coupling-wear", 11]]);
    expect(b.partsToCarry.map((p) => p.name)).toEqual(["Main bearing", "Coupling insert", "Gasket set"]);
    expect(b.history).toHaveLength(3);
    expect(jobBrief("nope")).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import {
  assets, technicians, technicianCredit,
  clusters, clusterSummary, clusterTier, componentPareto, computeTrendPct, customerFactors, customerRiskRows, customersAtRisk, DEFAULT_FILTERS, filterFindings,
  partShares, rootCauseShares, safetyNotes,
  findings, getKpis, jobBrief, monthlyCounts, reports,
} from "@/lib/data";

describe("sample data", () => {
  it("has the PRD counts", () => {
    expect(reports).toHaveLength(220);
    expect(findings).toHaveLength(211);
    expect(findings.filter((f) => !f.clusterId)).toHaveLength(20);
    expect(clusters).toHaveLength(6);
    expect(reports.filter((r) => r.findingIds.length === 0)).toHaveLength(40);
  });
  it("puts every finding sentence word for word in its report notes", () => {
    for (const f of findings) {
      const r = reports.find((x) => x.id === f.reportId)!;
      expect(r.notesEn ?? r.notes).toContain(f.sentence);
      if (f.originalSentence) expect(r.notes).toContain(f.originalSentence);
    }
    expect(reports.filter((r) => r.language !== "en").length).toBe(3);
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
  it("scores risk as problems + 2 × high severity + customer factors", () => {
    for (const r of customerRiskRows()) {
      const b = r.breakdown;
      expect(r.score).toBe(b.problems + b.safetyFloor + 2 * (b.highSeverity + b.safetyFloor) + b.customerFactors);
    }
    expect(customersAtRisk().map((r) => r.customer.name)).toEqual(["Kaveri Foods", "Torque Auto Parts", "Medline Pharma"]);
  });

  it("adds safety notes, customer factors and insight breakdowns", () => {
    expect(safetyNotes.every((n) => n.floor === ["gas_leak", "arc_flash", "bypassed_interlock"].includes(n.kind))).toBe(true);
    for (const n of [...safetyNotes, ...customerFactors]) expect(reports.find((r) => r.id === n.reportId)!.notes).toContain(n.sentence);
    expect(rootCauseShares()[0].key).toBe("maintenance");
    expect(componentPareto()[0]).toMatchObject({ component: "Valves", count: 46 });
    expect(Math.round(partShares().reduce((a, p) => a + p.pct, 0))).toBe(100);
    expect([clusterTier(12), clusterTier(7), clusterTier(3), clusterTier(2)]).toEqual(["strong", "emerging", "weak", null]);
    expect(clusters.every((c) => c.fixSteps.length >= 4)).toBe(true);
  });

  it("returns KPIs consistent with the filtered findings", () => {
    const kpis = getKpis(DEFAULT_FILTERS);
    expect(kpis.find((k) => k.key === "reports")!.value).toBe(220);
    expect(kpis.find((k) => k.key === "findings")!.value).toBe(211);
    expect(kpis.find((k) => k.key === "clusters")!.value).toBe(6);
    const pumps = getKpis({ ...DEFAULT_FILTERS, family: "pump" });
    expect(pumps.find((k) => k.key === "findings")!.value).toBe(filterFindings({ ...DEFAULT_FILTERS, family: "pump" }).length);
  });
  it("sends Indian technicians to Indian sites and European ones to Europe", () => {
    const europe = new Set(["cus-alpen", "cus-fjord", "cus-rhein"]);
    for (const r of reports) {
      const tech = technicians.find((t) => t.id === r.technicianId)!;
      expect(tech.region).toBe(europe.has(r.customerId) ? "europe" : "india");
    }
  });
  it("credits technicians only for findings that led to an order", () => {
    const credit = technicianCredit();
    expect(credit.reduce((a, c) => a + c.findings, 0)).toBe(211);
    for (const c of credit) expect(c.orders).toBeLessThanOrEqual(c.findings);
  });
  it("filters to the NA-350 pilot", () => {
    const pilot = filterFindings({ ...DEFAULT_FILTERS, model: "NA-350" });
    expect(pilot.length).toBeGreaterThan(0);
    expect(pilot.every((f) => assets.find((a) => a.id === f.assetId)!.model === "NA-350")).toBe(true);
  });
  it("shows no KPI delta for the full year", () => {
    expect(getKpis(DEFAULT_FILTERS).every((k) => k.deltaPct === null)).toBe(true);
    expect(getKpis({ ...DEFAULT_FILTERS, period: "3m" }).find((k) => k.key === "findings")!.deltaLabel).toBe("vs last quarter");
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

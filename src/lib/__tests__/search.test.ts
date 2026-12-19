import { describe, expect, it } from "vitest";
import { findings, getAsset } from "@/lib/data";
import { SUGGESTED_QUERIES, buildAnswer, facetCounts, groupByCluster, search } from "@/lib/search";

const EXPECTED: Record<string, string> = {
  "high vibration and bearing wear": "bearing-wear",
  "seal leaking on pumps": "shaft-seal-leak",
  "overheating under load": "overheating",
  "coupling insert cracked": "coupling-wear",
};

describe("search", () => {
  it.each(SUGGESTED_QUERIES)("'%s' puts the expected cluster first", (q) => {
    const out = search(q);
    const groups = groupByCluster(out.results);
    console.log(q, groups.map((g) => `${g.clusterId}:${g.results.length}`).join(" "), out.total);
    expect(groups[0].clusterId).toBe(EXPECTED[q]);
    expect(groups[0].results.length).toBeGreaterThan(5);
  });

  it("empty query returns every finding; filter-only works", () => {
    expect(search("").total).toBe(findings.length);
    const out = search("", { cluster: "bearing-wear" });
    expect(out.total).toBe(38);
    expect(out.results.every((r) => r.finding.clusterId === "bearing-wear")).toBe(true);
  });

  it("filters narrow results and facet counts agree", () => {
    const q = "high vibration and bearing wear";
    const all = search(q);
    const facets = facetCounts(q, {});
    expect(facets.cluster.reduce((a, o) => a + o.count, 0)).toBe(all.total);
    expect(facets.customer.reduce((a, o) => a + o.count, 0)).toBe(all.total);
    expect(facets.year.reduce((a, o) => a + o.count, 0)).toBe(all.total);
    const opt = facets.customer[0];
    const filtered = search(q, { customer: opt.value });
    expect(filtered.total).toBe(opt.count);
    const f2 = facetCounts(q, { customer: opt.value });
    expect(f2.cluster.reduce((a, o) => a + o.count, 0)).toBe(filtered.total);
    // own-facet counts ignore the facet's own selection
    expect(f2.customer.reduce((a, o) => a + o.count, 0)).toBe(all.total);
  });

  it("sorts by newest and severity", () => {
    const newest = search("seal leaking", {}, "newest").results.map((r) => r.finding.date);
    expect(newest).toEqual([...newest].sort().reverse());
    const sev = search("seal leaking", {}, "severity").results;
    expect(sev[0].finding.severity).toBe(sev.map((r) => r.finding.severity).includes("critical") ? "critical" : sev[0].finding.severity);
  });

  it("returns nothing for gibberish", () => {
    expect(search("zzqxv").total).toBe(0);
  });

  it("buildAnswer numbers match the results", () => {
    const out = search("high vibration and bearing wear");
    const ans = buildAnswer(out.results);
    const top = groupByCluster(out.results)[0];
    const onNa350 = top.results.filter((r) => getAsset(r.finding.assetId)!.model === "NA-350").length;
    expect(ans.lines[0]).toContain("**NA-350**");
    expect(ans.lines[0]).toContain(`(${onNa350} of ${out.total})`);
    expect(ans.lines[0]).toContain("**Bearing wear**");
    const model = getAsset(top.results[0].finding.assetId)!.model;
    expect(ans.lines.join(" ")).toContain(model);
    expect(ans.lines).toHaveLength(3);
    expect(ans.sourceIds).toHaveLength(3);
    expect(ans.sourceIds.every((id) => out.results.some((r) => r.finding.id === id))).toBe(true);
    expect(buildAnswer([]).lines).toHaveLength(0);
  });
});

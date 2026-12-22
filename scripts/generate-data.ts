import { faker } from "@faker-js/faker";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type {
  Asset, Cluster, Customer, CustomerFactor, CustomerFactorKind, EquipmentFamily, Finding, FixType, Job, Oem, Part, PartAction,
  ReportNote, Responsibility, RootCause, SafetyKind, ServiceReport, ServiceType, Severity, Technician,
} from "../src/types";

faker.seed(42);

const OUT = join(__dirname, "..", "src", "data");
const MONTHS = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`);
const AS_OF_DAY_DEC = 18; // data is "as of" 2026-12-19; December findings stop on the 18th

const oem: Oem[] = [{ id: "oem-1", name: "Nordair Compression", families: ["compressor", "pump"] }];

const customers: Customer[] = [
  { id: "cus-kaveri", name: "Kaveri Foods", city: "Pune", country: "India", plantType: "food", accountOwner: "Rohan Mehta" },
  { id: "cus-medline", name: "Medline Pharma", city: "Hyderabad", country: "India", plantType: "pharma", accountOwner: "Ananya Rao" },
  { id: "cus-torque", name: "Torque Auto Parts", city: "Chennai", country: "India", plantType: "automotive", accountOwner: "Karthik Iyer" },
  { id: "cus-bluewave", name: "Bluewave Chemicals", city: "Bharuch", country: "India", plantType: "chemicals", accountOwner: "Rohan Mehta" },
  { id: "cus-silkline", name: "Silkline Textiles", city: "Surat", country: "India", plantType: "textiles", accountOwner: "Ananya Rao" },
  { id: "cus-alpen", name: "Alpen Dairy", city: "Verona", country: "Italy", plantType: "food", accountOwner: "Giulia Romano" },
  { id: "cus-fjord", name: "Fjord Pharma", city: "Aarhus", country: "Denmark", plantType: "pharma", accountOwner: "Mads Nielsen" },
  { id: "cus-rhein", name: "Rhein Auto", city: "Stuttgart", country: "Germany", plantType: "automotive", accountOwner: "Lena Fischer" },
];

const technicians: Technician[] = [
  { id: "tech-1", name: "Suresh Patil", seniority: "senior", skills: ["compressors", "vibration analysis", "valves"], region: "india" },
  { id: "tech-2", name: "Marco Bianchi", seniority: "senior", skills: ["compressors", "pumps", "alignment"], region: "europe" },
  { id: "tech-3", name: "Priya Nair", seniority: "mid", skills: ["pumps", "seals"], region: "india" },
  { id: "tech-4", name: "Jonas Berg", seniority: "mid", skills: ["compressors", "cooling"], region: "europe" },
  { id: "tech-5", name: "Aman Verma", seniority: "junior", skills: ["filters", "preventive maintenance"], region: "india" },
  { id: "tech-6", name: "Sofie Larsen", seniority: "junior", skills: ["pumps", "preventive maintenance"], region: "europe" },
];
const EUROPE = new Set(["cus-alpen", "cus-fjord", "cus-rhein"]);

const parts: Part[] = [
  { id: "part-valve-seat-kit", sku: "NA-VSK-350", name: "Valve seat kit", unitPriceEur: 420, family: "compressor" },
  { id: "part-valve-plate", sku: "NA-VPL-350", name: "Valve plate", unitPriceEur: 680, family: "compressor" },
  { id: "part-main-bearing", sku: "NA-MBR-200", name: "Main bearing", unitPriceEur: 1250, family: "compressor" },
  { id: "part-crank-bearing", sku: "NA-CBR-200", name: "Crank bearing", unitPriceEur: 890, family: "compressor" },
  { id: "part-drive-coupling", sku: "NA-DCP-500", name: "Drive coupling", unitPriceEur: 1800, family: "compressor" },
  { id: "part-coupling-insert", sku: "NA-CIN-500", name: "Coupling insert", unitPriceEur: 95, family: "compressor" },
  { id: "part-shaft-seal", sku: "NP-SSL-080", name: "Shaft seal", unitPriceEur: 310, family: "pump" },
  { id: "part-gasket-set", sku: "NA-GSK-350", name: "Gasket set", unitPriceEur: 65, family: "compressor" },
  { id: "part-oil-filter", sku: "NP-OFL-040", name: "Oil filter", unitPriceEur: 40, family: "pump" },
  { id: "part-air-filter", sku: "NA-AFL-350", name: "Air filter", unitPriceEur: 55, family: "compressor" },
  { id: "part-cooling-fan", sku: "NA-CFN-500", name: "Cooling fan", unitPriceEur: 760, family: "compressor" },
  { id: "part-pressure-switch", sku: "NA-PSW-200", name: "Pressure switch", unitPriceEur: 180, family: "compressor" },
];

const assetPlan: Record<string, string[]> = {
  "cus-kaveri": ["NA-350", "NA-350", "NA-500", "NP-40", "NP-80"],
  "cus-medline": ["NA-350", "NA-200", "NA-350", "NP-40"],
  "cus-torque": ["NA-350", "NA-350", "NA-500", "NA-200", "NP-80", "NP-40"],
  "cus-bluewave": ["NA-500", "NP-80", "NP-80", "NP-40", "NA-200"],
  "cus-silkline": ["NA-200", "NP-40", "NA-350"],
  "cus-alpen": ["NA-350", "NA-200", "NP-40", "NP-80"],
  "cus-fjord": ["NA-350", "NA-500", "NP-80", "NP-40"],
  "cus-rhein": ["NA-500", "NA-350", "NA-200", "NP-80", "NP-40"],
};
const siteNames = ["Plant 1", "Plant 2", "Utility block", "Main compressor room", "Packaging hall", "Process area"];

const assets: Asset[] = [];
const usedSerials = new Set<string>();
for (const c of customers) {
  assetPlan[c.id].forEach((model, i) => {
    const family: EquipmentFamily = model.startsWith("NA") ? "compressor" : "pump";
    const year = faker.number.int({ min: 19, max: 25 });
    let serial = "";
    if (c.id === "cus-kaveri" && i === 0) serial = "NA350-24-0187";
    while (!serial || usedSerials.has(serial)) {
      serial = `${model.replace("-", "")}-${year}-${String(faker.number.int({ min: 1, max: 9999 })).padStart(4, "0")}`;
    }
    usedSerials.add(serial);
    const yy = Number(serial.split("-")[1]);
    const commissionedOn = `20${yy}-${String(faker.number.int({ min: 1, max: 12 })).padStart(2, "0")}-${String(faker.number.int({ min: 1, max: 28 })).padStart(2, "0")}`;
    assets.push({
      id: `ast-${serial.toLowerCase()}`, serial, family, model, customerId: c.id,
      site: `${siteNames[i % siteNames.length]}, ${c.city}`,
      commissionedOn,
      runningHours: (2026 - 2000 - yy) * faker.number.int({ min: 3800, max: 6200 }) + faker.number.int({ min: 200, max: 3000 }),
      machineType: family === "pump" ? "centrifugal" : model === "NA-500" ? "rotary_screw" : "reciprocating",
    });
  });
}
const DEMO_ASSET = assets.find((a) => a.serial === "NA350-24-0187")!;

type SevMix = [number, number, number, number]; // low, medium, high, critical
interface ClusterSpec {
  id: string; name: string; family: EquipmentFamily; component: string;
  phrasings: string[]; phrasingWeights: number[];
  months: number[]; // 12 monthly counts, sum = findings total
  sev: SevMix; confidence: Cluster["confidence"];
  customerWeights: Record<string, number>;
  modelQuota?: { model: string; count: number };
  suffixes: string[];
  partIds: string[];
  likelyRootCause: string; recommendedCheck: string;
  intro: string; recommend: string[];
}

const W = (o: Partial<Record<string, number>>) => Object.fromEntries(customers.map((c) => [c.id, o[c.id] ?? 1]));

const specs: ClusterSpec[] = [
  {
    id: "valve-seat-wear", name: "Valve seat wear", family: "compressor", component: "Valves",
    phrasings: ["valve seat worn", "seat erosion on discharge valve", "valve not sealing, seat damaged", "pitting on valve seat"],
    phrasingWeights: [0.4, 0.25, 0.2, 0.15],
    months: [2, 3, 3, 2, 3, 3, 3, 3, 7, 5, 6, 6],
    sev: [0.05, 0.2, 0.65, 0.1], confidence: "high",
    customerWeights: W({ "cus-kaveri": 4, "cus-medline": 3, "cus-torque": 3, "cus-rhein": 2, "cus-alpen": 2 }),
    suffixes: [" on stage 1 discharge", " at cyl 2", ", approx 0.3 mm wear", " on cylinder head side", " found during teardown", ""],
    partIds: ["part-valve-seat-kit", "part-valve-plate", "part-gasket-set"],
    likelyRootCause: "Wet air after dryer bypass, NA-350s running near full load.",
    recommendedCheck: "Measure seat wear; replace the kit above 0.25 mm.",
    intro: "Opened valve covers on stage 1 and 2.", recommend: ["Recommend valve seat kit replacement at next stop.", "Valve seat kit to be quoted."],
  },
  {
    id: "bearing-wear", name: "Bearing wear", family: "compressor", component: "Crankcase",
    phrasings: ["main bearing noise", "high vibration at bearing", "bearing play observed", "bearing running hot"],
    phrasingWeights: [0.3, 0.3, 0.2, 0.2],
    months: [2, 3, 2, 2, 3, 2, 4, 3, 4, 4, 5, 4],
    sev: [0, 0.1, 0.5, 0.4], confidence: "high",
    customerWeights: W({ "cus-kaveri": 6, "cus-torque": 5, "cus-medline": 2 }),
    modelQuota: { model: "NA-350", count: 24 },
    suffixes: [" at DE side", ", vibration 7.1 mm/s", " on crankcase", " under full load", " confirmed with stethoscope", ""],
    partIds: ["part-main-bearing", "part-crank-bearing", "part-gasket-set"],
    likelyRootCause: "Oil changes stretched too long; soft foot on the base.",
    recommendedCheck: "Log vibration at DE and NDE; above 4.5 mm/s check oil and soft foot.",
    intro: "Checked crankcase and running gear.", recommend: ["Recommend main bearing replacement within 4 weeks.", "Oil sample taken for analysis."],
  },
  {
    id: "coupling-wear", name: "Coupling wear", family: "compressor", component: "Drive",
    phrasings: ["coupling shows visible wear", "insert cracked", "misalignment at coupling", "drive coupling worn"],
    phrasingWeights: [0.35, 0.25, 0.2, 0.2],
    months: [1, 1, 1, 1, 1, 1, 3, 4, 4, 4, 4, 4],
    sev: [0.15, 0.6, 0.2, 0.05], confidence: "high",
    customerWeights: W({ "cus-kaveri": 3, "cus-torque": 3, "cus-bluewave": 2 }),
    modelQuota: { model: "NA-350", count: 11 },
    suffixes: [", abnormal vibration observed at DE", " on motor side", ", needs alignment check", " after 9k running hours", ""],
    partIds: ["part-coupling-insert", "part-drive-coupling"],
    likelyRootCause: "Misalignment after motor swaps; inserts age fast in hot rooms.",
    recommendedCheck: "Laser-align the coupling; replace the insert if cracked.",
    intro: "Inspected drive assembly.", recommend: ["Recommend replacing coupling within 4 weeks.", "Coupling insert to be ordered."],
  },
  {
    id: "shaft-seal-leak", name: "Shaft seal leak", family: "pump", component: "Seal",
    phrasings: ["seal leaking", "oil weep at shaft", "mechanical seal failure", "drip at seal housing"],
    phrasingWeights: [0.35, 0.25, 0.2, 0.2],
    months: [1, 1, 2, 1, 1, 1, 3, 3, 3, 3, 3, 2],
    sev: [0.15, 0.6, 0.25, 0], confidence: "high",
    customerWeights: W({ "cus-bluewave": 4, "cus-fjord": 3, "cus-alpen": 2 }),
    suffixes: [" on pump 2", ", approx 3 drops/min", " at NDE", " after restart", ""],
    partIds: ["part-shaft-seal", "part-gasket-set"],
    likelyRootCause: "Pumps run dry at start-up when suction isn't flooded.",
    recommendedCheck: "Check for drips at start-up; confirm flooded suction.",
    intro: "Inspected pump and seal area.", recommend: ["Recommend shaft seal replacement.", "Seal kit to be quoted."],
  },
  {
    id: "overheating", name: "Overheating", family: "compressor", component: "Cooling",
    phrasings: ["discharge temp high", "fan not keeping up", "thermal trip", "runs hot under load"],
    phrasingWeights: [0.3, 0.25, 0.25, 0.2],
    months: [1, 1, 1, 2, 2, 2, 1, 2, 2, 2, 2, 3],
    sev: [0, 0.2, 0.65, 0.15], confidence: "medium",
    customerWeights: W({ "cus-torque": 3, "cus-silkline": 3, "cus-kaveri": 2 }),
    suffixes: [", 108 °C measured", " in afternoon shift", ", cooler fins dirty", " twice this week", ""],
    partIds: ["part-cooling-fan", "part-pressure-switch", "part-air-filter"],
    likelyRootCause: "Dirty cooler fins and poor room ventilation.",
    recommendedCheck: "Clean cooler fins; check discharge temp at full load.",
    intro: "Checked cooling circuit and temperatures.", recommend: ["Recommend cooler cleaning and fan check.", "Customer to improve room ventilation."],
  },
  {
    id: "filter-clogging", name: "Filter clogging", family: "pump", component: "Intake",
    phrasings: ["filter blocked", "intake restricted", "dP across filter high", "filter overdue"],
    phrasingWeights: [0.35, 0.25, 0.2, 0.2],
    months: [3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 3, 2],
    sev: [0.65, 0.3, 0.05, 0], confidence: "high",
    customerWeights: W({ "cus-bluewave": 3, "cus-silkline": 3, "cus-alpen": 2 }),
    suffixes: [" on suction side", ", changed on site", " (last change 14 months ago)", ""],
    partIds: ["part-oil-filter"],
    likelyRootCause: "Filter intervals not shortened for dusty plants.",
    recommendedCheck: "Read filter dP; replace when high or overdue.",
    intro: "Routine check of pump intake.", recommend: ["Filter replaced.", "Advised customer to shorten filter interval."],
  },
];

const unclusteredSentences: { component: string; sentence: string; family: EquipmentFamily }[] = [
  { component: "Enclosure", sentence: "Paint damage on enclosure side panel, cosmetic only", family: "compressor" },
  { component: "Control panel", sentence: "Loose terminal in control panel, tightened", family: "compressor" },
  { component: "Drain line", sentence: "Hose clamp corroded on condensate drain line", family: "compressor" },
  { component: "Controller", sentence: "Display shows intermittent sensor fault code E14", family: "compressor" },
  { component: "Drain valve", sentence: "Auto drain valve sticking open now and then", family: "compressor" },
  { component: "Base frame", sentence: "Anchor bolt missing on base frame", family: "pump" },
  { component: "Gauge", sentence: "Pressure gauge glass cracked, reading still ok", family: "pump" },
  { component: "Cable", sentence: "Motor cable insulation worn near gland", family: "pump" },
  { component: "Label", sentence: "Safety label faded, needs replacement", family: "pump" },
  { component: "Piping", sentence: "Small air leak at quick coupler on outlet", family: "compressor" },
  { component: "Oil level", sentence: "Oil level slightly below min mark, topped up", family: "compressor" },
  { component: "Belt guard", sentence: "Belt guard rattling, one screw missing", family: "compressor" },
];

const pickWeighted = <T,>(items: T[], weights: number[]): T =>
  faker.helpers.weightedArrayElement(items.map((value, i) => ({ value, weight: weights[i] })).filter((x) => x.weight > 0));
const sevs: Severity[] = ["low", "medium", "high", "critical"];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dayIn = (monthIdx: number) => {
  const maxDay = monthIdx === 11 ? AS_OF_DAY_DEC : 28;
  return `${MONTHS[monthIdx]}-${String(faker.number.int({ min: 1, max: maxDay })).padStart(2, "0")}`;
};

interface DraftFinding { clusterId: string | null; spec?: ClusterSpec; asset: Asset; date: string; sentence: string; component: string; severity: Severity }
const drafts: DraftFinding[] = [];

for (const spec of specs) {
  const total = spec.months.reduce((a, b) => a + b, 0);
  const famAssets = assets.filter((a) => a.family === spec.family);
  const quotaFlags = Array.from({ length: total }, (_, i) => (spec.modelQuota ? i < spec.modelQuota.count : null));
  const shuffledFlags = faker.helpers.shuffle(quotaFlags);
  let idx = 0;
  spec.months.forEach((count, m) => {
    for (let k = 0; k < count; k++, idx++) {
      const flag = shuffledFlags[idx];
      const pool = flag === null ? famAssets : famAssets.filter((a) => (a.model === spec.modelQuota!.model) === flag);
      const weights = pool.map((a) => (spec.customerWeights[a.customerId] ?? 1) * (a.id === DEMO_ASSET.id ? 2 : 1));
      const asset = pickWeighted(pool, weights);
      const phrase = pickWeighted(spec.phrasings, spec.phrasingWeights);
      const sentence = `${cap(phrase)}${faker.helpers.arrayElement(spec.suffixes)}`;
      drafts.push({ clusterId: spec.id, spec, asset, date: dayIn(m), sentence, component: spec.component, severity: pickWeighted(sevs, spec.sev) });
    }
  });
}
for (let i = 0; i < 20; i++) {
  const u = unclusteredSentences[i % unclusteredSentences.length];
  const asset = faker.helpers.arrayElement(assets.filter((a) => a.family === u.family));
  drafts.push({ clusterId: null, asset, date: dayIn(faker.number.int({ min: 0, max: 11 })), sentence: u.sentence, component: u.component, severity: pickWeighted(sevs, [0.6, 0.35, 0.05, 0]) });
}

const REPORTS_WITH_FINDINGS = 180;
const order = faker.helpers.shuffle(drafts.map((_, i) => i));
interface DraftReport { asset: Asset; date: string; findings: DraftFinding[] }
const draftReports: DraftReport[] = [];
const extra: DraftFinding[] = [];
order.forEach((i, n) => {
  if (n < REPORTS_WITH_FINDINGS) draftReports.push({ asset: drafts[i].asset, date: drafts[i].date, findings: [drafts[i]] });
  else extra.push(drafts[i]);
});
for (const f of extra) {
  const month = f.date.slice(0, 7);
  const open = draftReports.filter((r) => r.findings.length < 3 && !r.findings.some((x) => x.clusterId && x.clusterId === f.clusterId));
  // Prefer a visit on the same model in the same month, so model quotas and monthly trends hold.
  const candidates = [
    open.filter((r) => r.asset.model === f.asset.model && r.date.startsWith(month)),
    open.filter((r) => r.asset.model === f.asset.model),
    open.filter((r) => r.asset.family === f.asset.family),
  ].find((c) => c.length)!;
  const target = faker.helpers.arrayElement(candidates);
  f.asset = target.asset;
  f.date = target.date;
  target.findings.push(f);
}

const techFor = (asset: Asset) =>
  faker.helpers.arrayElement(technicians.filter((t) => t.region === (EUROPE.has(asset.customerId) ? "europe" : "india")));
const typeForFindings: ServiceType[] = ["inspection", "preventive", "repair"];
const cleanTypes: ServiceType[] = ["preventive", "inspection", "commissioning", "sales_walkthrough"];
const closings = ["Customer informed.", "Discussed with maintenance head.", "Unit returned to service.", "Photos attached in FieldPro.", "Customer signed off."];
const actions: PartAction[] = ["replaced", "ordered", "adjusted", "installed"];

interface Built { report: Omit<ServiceReport, "id" | "findingIds">; findings: DraftFinding[] }
const built: Built[] = [];

for (const r of draftReports) {
  const tech = techFor(r.asset);
  const lead = r.findings[0];
  const intro = lead.spec ? lead.spec.intro : "General inspection of unit and auxiliaries.";
  const sentences = [intro, ...r.findings.map((f) => `${f.sentence}.`)];
  if (lead.spec) sentences.push(faker.helpers.arrayElement(lead.spec.recommend));
  sentences.push(faker.helpers.arrayElement(closings));
  const partsUsed: ServiceReport["partsUsed"] = [];
  for (const f of r.findings) {
    if (!f.spec || faker.number.float() < 0.25) continue;
    const partId = faker.helpers.arrayElement(f.spec.partIds.slice(0, 2));
    if (partsUsed.some((p) => p.partId === partId)) continue;
    partsUsed.push({ partId, action: pickWeighted(actions, [0.55, 0.3, 0.12, 0.03]), qty: partId.includes("gasket") || partId.includes("filter") ? faker.number.int({ min: 1, max: 2 }) : 1 });
  }
  const type = pickWeighted(typeForFindings, [0.5, 0.25, 0.25]);
  const summary = `${cap(type.replace("_", " "))} of ${r.asset.model} ${r.asset.serial}: ${r.findings.length} finding${r.findings.length > 1 ? "s" : ""}, lead issue ${lead.component.toLowerCase()}.`;
  built.push({ report: { assetId: r.asset.id, customerId: r.asset.customerId, technicianId: tech.id, type, date: r.date, summary, notes: sentences.join(" "), partsUsed, language: "en" }, findings: r.findings });
}
for (let i = 0; i < 40; i++) {
  const asset = faker.helpers.arrayElement(assets);
  const type = faker.helpers.arrayElement(cleanTypes);
  const tech = techFor(asset);
  const notes = [
    type === "commissioning" ? "Commissioning checks completed." : type === "sales_walkthrough" ? "Walkthrough with plant team for upgrade options." : "Routine check of unit, oil and filters.",
    "No abnormal noise or vibration.", "All parameters within limits.", faker.helpers.arrayElement(closings),
  ].join(" ");
  built.push({ report: { assetId: asset.id, customerId: asset.customerId, technicianId: tech.id, type, date: dayIn(faker.number.int({ min: 0, max: 11 })), summary: `${cap(type.replace("_", " "))} of ${asset.model} ${asset.serial}: no findings.`, notes, partsUsed: [], language: "en" }, findings: [] });
}

built.sort((a, b) => a.report.date.localeCompare(b.report.date) || a.report.assetId.localeCompare(b.report.assetId));

const ROOT_CAUSES: RootCause[] = ["maintenance", "process", "vendor", "installation", "design"];
const ROOT_WEIGHTS: Record<string, number[]> = {
  "valve-seat-wear": [0.6, 0.22, 0.06, 0.02, 0.1],
  "bearing-wear": [0.74, 0.08, 0.06, 0.08, 0.04],
  "coupling-wear": [0.45, 0.03, 0.07, 0.42, 0.03],
  "shaft-seal-leak": [0.62, 0.14, 0.14, 0.05, 0.05],
  overheating: [0.55, 0.33, 0.02, 0.02, 0.08],
  "filter-clogging": [0.86, 0.12, 0.01, 0.005, 0.005],
  other: [0.7, 0.1, 0.08, 0.1, 0.02],
};
const RESPONSIBILITY: Record<RootCause, Responsibility> = { maintenance: "customer", process: "customer", vendor: "supplier", installation: "service", design: "oem" };

const reports: ServiceReport[] = [];
const findings: Finding[] = [];
built.forEach((b, i) => {
  const reportId = `rep-${String(i + 1).padStart(4, "0")}`;
  const findingIds: string[] = [];
  for (const f of b.findings) {
    const id = `fnd-${String(findings.length + 1).padStart(4, "0")}`;
    findingIds.push(id);
    const rootCause = pickWeighted(ROOT_CAUSES, ROOT_WEIGHTS[f.clusterId ?? "other"]);
    const usedOwnPart = !!f.spec && b.report.partsUsed.some((p) => f.spec!.partIds.includes(p.partId) && p.action === "replaced");
    const fixType: FixType = usedOwnPart ? "replaced" : (f.severity === "critical" || f.severity === "high") && faker.number.float() < 0.18 ? "escalated" : "repaired";
    findings.push({ id, reportId, assetId: b.report.assetId, customerId: b.report.customerId, component: f.component, sentence: f.sentence, severity: f.severity, clusterId: f.clusterId, date: b.report.date, rootCause, responsibility: RESPONSIBILITY[rootCause], fixType });
  }
  reports.push({ id: reportId, ...b.report, findingIds });
});

// Three single-finding visits are rewritten in the technician's language, with the English kept alongside.
const translated: { customerId: string; clusterId: string; language: "da" | "it"; en: [string, string, string, string]; local: [string, string, string, string] }[] = [
  {
    customerId: "cus-fjord", clusterId: "shaft-seal-leak", language: "da",
    en: ["Inspected pump and seal area.", "Seal leaking at NDE", "Recommend shaft seal replacement.", "Customer informed."],
    local: ["Inspiceret pumpe og tætningsområde.", "Tætningen lækker ved NDE", "Anbefaler udskiftning af akseltætning.", "Kunden er informeret."],
  },
  {
    customerId: "cus-fjord", clusterId: "filter-clogging", language: "da",
    en: ["Routine check of pump intake.", "Filter blocked on suction side", "Filter replaced.", "Customer signed off."],
    local: ["Rutinetjek af pumpeindtag.", "Filter blokeret på sugesiden", "Filter udskiftet.", "Kunden har kvitteret."],
  },
  {
    customerId: "cus-alpen", clusterId: "valve-seat-wear", language: "it",
    en: ["Opened valve covers on stage 1 and 2.", "Valve seat worn on discharge side", "Recommend valve seat kit replacement.", "Customer informed."],
    local: ["Aperti i coperchi valvole, stadio 1 e 2.", "Sede valvola usurata sul lato mandata", "Consigliata sostituzione del kit sede valvola.", "Cliente informato."],
  },
];
for (const t of translated) {
  const report = reports.find((r) => r.customerId === t.customerId && r.language === "en" && r.findingIds.length === 1 &&
    findings.find((f) => f.id === r.findingIds[0])!.clusterId === t.clusterId);
  if (!report) throw new Error(`No ${t.clusterId} report at ${t.customerId} to translate`);
  const finding = findings.find((f) => f.id === report.findingIds[0])!;
  finding.sentence = t.en[1];
  finding.originalSentence = t.local[1];
  report.language = t.language;
  report.notesEn = `${t.en[0]} ${t.en[1]}. ${t.en[2]} ${t.en[3]}`;
  report.notes = `${t.local[0]} ${t.local[1]}. ${t.local[2]} ${t.local[3]}`;
}

// Risk & safety notes and customer factors, appended to reports that already have findings.
const SAFETY: { kind: SafetyKind; floor: boolean; family?: EquipmentFamily; text: string[] }[] = [
  { kind: "gas_leak", floor: true, text: ["Small leak at discharge flange, tightened", "Gas leak at drain valve connection, isolated and re-sealed"] },
  { kind: "arc_flash", floor: true, text: ["Panel door left open with live terminals exposed, arc flash risk", "Burn marks on main contactor, arc flash risk flagged to electrician"] },
  { kind: "bypassed_interlock", floor: true, text: ["Enclosure door interlock bypassed with a cable tie", "Low-oil trip interlock jumpered out by operators"] },
  { kind: "missing_guard", floor: false, text: ["Coupling guard missing after last motor swap", "Belt guard removed and not refitted"] },
  { kind: "hot_surface", floor: false, text: ["Hot discharge line not insulated near walkway", "No hot-surface warning near cylinder head"] },
];
const FACTORS: { kind: CustomerFactorKind; text: string[] }[] = [
  { kind: "parts_not_ordered", text: ["Valve seat kit recommended at last visit was not ordered by the plant", "Spare seal kit from previous quote still not ordered", "Bearing set advised in March not ordered, same noise returned"] },
  { kind: "deferred_maintenance", text: ["Oil change overdue by about 1,500 hours", "Filter change postponed twice by plant maintenance", "Planned overhaul deferred to next budget year"] },
  { kind: "past_service_hours", text: ["Unit running 2,000 hours past recommended overhaul", "Valves running well past the 8,000-hour service interval"] },
  { kind: "non_compliance", text: ["Dryer bypassed by operators to keep pressure up", "Unit run above rated discharge pressure during peak season"] },
  { kind: "air_quality", text: ["Intake air dusty, filter housing door left open", "High humidity at intake, condensate drains not checked"] },
];
const FACTOR_WEIGHT: Record<string, number> = { "cus-kaveri": 5, "cus-medline": 4, "cus-rhein": 3, "cus-torque": 2, "cus-bluewave": 2, "cus-silkline": 1, "cus-alpen": 1, "cus-fjord": 1 };
const withFindings = reports.filter((r) => r.findingIds.length > 0 && r.language === "en");
const pickReport = () => pickWeighted(withFindings, withFindings.map((r) => FACTOR_WEIGHT[r.customerId] ?? 1));
// Insert before the closing sentence ("Customer informed." etc.).
const appendNote = (r: ServiceReport, sentence: string) => {
  const i = r.notes.lastIndexOf(". ") + 2;
  r.notes = `${r.notes.slice(0, i)}${sentence}. ${r.notes.slice(i)}`;
};
const notes: ReportNote[] = [];
for (let i = 0; i < 26; i++) {
  const r = pickReport();
  const spec = faker.helpers.arrayElement(SAFETY);
  const sentence = faker.helpers.arrayElement(spec.text);
  if (notes.some((n) => n.reportId === r.id)) continue;
  appendNote(r, sentence);
  notes.push({ id: `note-${String(notes.length + 1).padStart(3, "0")}`, reportId: r.id, assetId: r.assetId, customerId: r.customerId, date: r.date, sentence, type: "safety", kind: spec.kind, floor: spec.floor });
}
const customerFactors: CustomerFactor[] = [];
for (let i = 0; i < 60; i++) {
  const r = pickReport();
  const spec = faker.helpers.arrayElement(FACTORS);
  const sentence = faker.helpers.arrayElement(spec.text);
  if (customerFactors.some((n) => n.reportId === r.id)) continue;
  appendNote(r, sentence);
  customerFactors.push({ id: `cf-${String(customerFactors.length + 1).padStart(3, "0")}`, reportId: r.id, assetId: r.assetId, customerId: r.customerId, date: r.date, sentence, kind: spec.kind });
}

const FIX_STEPS: Record<string, string[]> = {
  "valve-seat-wear": ["Isolate and depressurise the stage, lock out the drive.", "Remove valve covers and lift out suction and discharge valves.", "Measure seat wear; replace the seat kit above 0.25 mm.", "Lap the seat face, fit new valve plate if cracked.", "Torque covers to spec and leak-test at rated pressure."],
  "bearing-wear": ["Log vibration at DE and NDE before stopping.", "Drain oil and check for metal particles.", "Check for soft foot under the base and correct with shims.", "Replace main bearings as a set; renew gaskets.", "Refill with fresh oil and re-check vibration under load."],
  "coupling-wear": ["Lock out the motor and remove the coupling guard.", "Check alignment with a laser tool.", "Replace the coupling insert.", "Re-align to within 0.05 mm and refit the guard.", "Run 30 minutes and re-check vibration."],
  "shaft-seal-leak": ["Isolate the pump and drain the casing.", "Check shaft run-out and sleeve wear.", "Replace the mechanical seal kit.", "Flush the seal chamber before start-up.", "Watch for drips for the first hour of running."],
  overheating: ["Check discharge temperature against the rated limit.", "Clean the cooler fins and check fan rotation.", "Check thermostatic valve and oil level.", "Replace the fan if the blade is damaged.", "Confirm temperature is stable at full load."],
  "filter-clogging": ["Read the differential pressure across the filter.", "Replace the suction filter element.", "Inspect the strainer and clean the housing.", "Check the intake for dust sources.", "Agree a shorter filter interval with the plant."],
};

const clusters: Cluster[] = specs.map((s) => {
  const fs = findings.filter((f) => f.clusterId === s.id);
  const monthlyCounts = MONTHS.map((month) => ({ month, count: fs.filter((f) => f.date.startsWith(month)).length }));
  const last3 = monthlyCounts.slice(9).reduce((a, m) => a + m.count, 0);
  const prev3 = monthlyCounts.slice(6, 9).reduce((a, m) => a + m.count, 0);
  const phrasings = s.phrasings
    .map((text) => ({ text, count: fs.filter((f) => f.sentence.toLowerCase().startsWith(text.toLowerCase())).length }))
    .sort((a, b) => b.count - a.count);
  return {
    id: s.id, name: s.name, family: s.family, component: s.component, phrasings, confidence: s.confidence,
    findingIds: fs.map((f) => f.id), monthlyCounts, likelyRootCause: s.likelyRootCause, recommendedCheck: s.recommendedCheck,
    partIds: s.partIds, trendPct: prev3 === 0 ? 0 : Math.round(((last3 - prev3) / prev3) * 100), fixSteps: FIX_STEPS[s.id],
  };
});

const jobAsset = (customerId: string, model: string) => assets.find((a) => a.customerId === customerId && a.model === model)!;
const jobs: Job[] = [
  { id: "job-1", assetId: DEMO_ASSET.id, technicianId: "tech-5", date: "2026-12-20T10:00:00", type: "inspection", supervisorNote: "Customer reports intermittent vibration.", status: "assigned" },
  { id: "job-2", assetId: jobAsset("cus-medline", "NA-350").id, technicianId: "tech-4", date: "2026-12-22T09:30:00", type: "preventive", supervisorNote: "Discharge valve noisy on start-up, check valve seats.", status: "assigned" },
  { id: "job-3", assetId: jobAsset("cus-alpen", "NP-40").id, technicianId: "tech-6", date: "2026-12-23T14:00:00", type: "inspection", supervisorNote: "Operator noticed a drip under the pump.", status: "assigned" },
];

mkdirSync(OUT, { recursive: true });
const write = (name: string, data: unknown) => writeFileSync(join(OUT, `${name}.json`), JSON.stringify(data, null, 2) + "\n");
write("oem", oem);
write("customers", customers);
write("assets", assets);
write("technicians", technicians);
write("parts", parts);
write("reports", reports);
write("findings", findings);
write("clusters", clusters);
write("jobs", jobs);
write("notes", notes);
write("customer-factors", customerFactors);

console.log(`safety=${notes.length} (floor ${notes.filter((n) => n.floor).length}) customerFactors=${customerFactors.length}`);
console.log(`assets=${assets.length} reports=${reports.length} findings=${findings.length} unclustered=${findings.filter((f) => !f.clusterId).length}`);
for (const c of clusters) console.log(`${c.name}: ${c.findingIds.length} findings, trend ${c.trendPct}%`);

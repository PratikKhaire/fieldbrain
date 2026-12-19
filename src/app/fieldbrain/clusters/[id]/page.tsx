import Link from "next/link";
import { notFound } from "next/navigation";
import { OpenActions } from "@/components/shared/open-actions";
import { TrendBadge } from "@/components/shared/badges";
import { ActionBar } from "@/components/fieldbrain/cluster/action-bar";
import { CustomerRiskTable } from "@/components/fieldbrain/cluster/customer-risk-table";
import { EvidenceList } from "@/components/fieldbrain/cluster/evidence-list";
import { ExpertControls } from "@/components/fieldbrain/cluster/expert-controls";
import { SPLIT_MIN_FINDINGS, topModel } from "@/components/fieldbrain/cluster/helpers";
import { PartsBar } from "@/components/fieldbrain/cluster/parts-bar";
import { PhrasingList } from "@/components/fieldbrain/cluster/phrasing-list";
import { RootCauseCard } from "@/components/fieldbrain/cluster/root-cause-card";
import { TrendChart } from "@/components/fieldbrain/cluster/trend-chart";
import { clusterCustomers, clusterMonthlyByCustomer, clusterPartUsage, clusterSummary, clusters, getCluster } from "@/lib/data";
import { capitalize, formatEur, formatNumber } from "@/lib/format";

export const generateStaticParams = () => clusters.map((c) => ({ id: c.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getCluster(id);
  if (!c) notFound();
  const s = clusterSummary(id);
  const stats = [
    ["Findings", formatNumber(s.findings.length)],
    ["Customers affected", formatNumber(s.customersAffected)],
    ["Assets affected", formatNumber(s.assetsAffected)],
    ["Estimated parts value", formatEur(s.estimatedPartsValueEur)],
  ];
  const chip = "inline-flex h-6 items-center rounded-full border bg-muted px-2.5 text-xs font-medium";
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/fieldbrain" className="hover:underline">FieldBrain</Link></li>
            <li aria-hidden>/</li>
            <li><Link href="/fieldbrain" className="hover:underline">Clusters</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-foreground">{c.name}</li>
          </ol>
        </nav>
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{c.name}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={chip}>{capitalize(c.family)}</span>
          <span className={chip}>{capitalize(c.component)}</span>
          <span className={chip}>{capitalize(c.confidence)} confidence</span>
          <TrendBadge pct={s.trendPct} suffix="vs last quarter" />
        </div>
      </header>

      <ActionBar clusterId={id} />

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-[32px] leading-none font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <TrendChart
            name={c.name}
            monthly={c.monthlyCounts}
            byCustomer={s.findings.length >= SPLIT_MIN_FINDINGS ? clusterMonthlyByCustomer(id) : undefined}
          />
        </div>
        <section aria-labelledby="phr-h" className="space-y-4 rounded-xl border bg-card p-4 lg:col-span-4">
          <h2 id="phr-h" className="text-lg font-semibold">How technicians described it</h2>
          <PhrasingList phrasings={c.phrasings} />
          <p className="text-sm text-muted-foreground">FieldBrain grouped these because they describe the same component and failure.</p>
          <ExpertControls name={c.name} phrasings={c.phrasings.map((p) => p.text)} others={clusters.filter((o) => o.id !== id).map((o) => ({ id: o.id, name: o.name }))} />
        </section>
      </div>

      <RootCauseCard clusterId={id} rootCause={c.likelyRootCause} check={c.recommendedCheck} model={topModel(s.findings)} />
      <CustomerRiskTable rows={clusterCustomers(id)} clusterId={id} />
      <PartsBar usage={clusterPartUsage(id)} />
      <EvidenceList findings={s.findings} terms={c.phrasings.map((p) => p.text)} />
      <OpenActions clusterId={id} />
    </div>
  );
}

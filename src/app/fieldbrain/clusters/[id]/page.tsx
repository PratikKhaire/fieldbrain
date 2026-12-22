import Link from "next/link";
import { notFound } from "next/navigation";
import { Panel } from "@/components/shared/panel";
import { OpenActions } from "@/components/shared/open-actions";
import { TrendBadge } from "@/components/shared/badges";
import { ActionBar } from "@/components/fieldbrain/cluster/action-bar";
import { CustomerRiskTable } from "@/components/fieldbrain/cluster/customer-risk-table";
import { EvidenceList } from "@/components/fieldbrain/cluster/evidence-list";
import { ExpertControls } from "@/components/fieldbrain/cluster/expert-controls";
import { FixStepsCard } from "@/components/fieldbrain/cluster/fix-steps";
import { SPLIT_MIN_FINDINGS, topModel } from "@/components/fieldbrain/cluster/helpers";
import { PartsBar } from "@/components/fieldbrain/cluster/parts-bar";
import { PhrasingList } from "@/components/fieldbrain/cluster/phrasing-list";
import { RootCauseCard } from "@/components/fieldbrain/cluster/root-cause-card";
import { TrendChart } from "@/components/fieldbrain/cluster/trend-chart";
import { CLUSTER_TIER_LABEL, clusterCustomers, clusterMonthlyByCustomer, clusterPartUsage, clusterSummary, clusterTier, clusters, getCluster } from "@/lib/data";
import { capitalize, formatEur, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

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
  const chip = "inline-flex h-7 items-center rounded-full bg-surface px-3 text-xs font-medium";
  const tier = clusterTier(s.findings.length);
  return (
    <div className="space-y-3">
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
        <h1 className="text-[28px] leading-tight font-medium tracking-tight sm:text-[34px]">{c.name}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={chip}>{capitalize(c.family)}</span>
          <span className={chip}>{capitalize(c.component)}</span>
          <span className={chip}>{capitalize(c.confidence)} confidence</span>
          {tier ? (
            <span className={cn(chip, tier === "strong" && "bg-foreground text-background", tier === "emerging" && "bg-highlight text-highlight-foreground")}
              title="Strong: 10+ findings · Emerging: 5–9 · Weak: 3–4">
              {CLUSTER_TIER_LABEL[tier]} cluster
            </span>
          ) : null}
          <TrendBadge pct={s.trendPct} suffix="vs last quarter" />
        </div>
      </header>

      <ActionBar clusterId={id} />

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="rounded-[22px] bg-card p-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-2 text-[32px] leading-none font-medium tracking-tight tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-3 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <TrendChart
            name={c.name}
            monthly={c.monthlyCounts}
            byCustomer={s.findings.length >= SPLIT_MIN_FINDINGS ? clusterMonthlyByCustomer(id) : undefined}
          />
        </div>
        <Panel id="phr" scope="today" title="How technicians described it" className="lg:col-span-4" bodyClassName="space-y-4">
          <PhrasingList phrasings={c.phrasings} />
          <p className="text-sm text-muted-foreground">Same part, same failure, {c.phrasings.length} different ways of writing it.</p>
          <ExpertControls name={c.name} phrasings={c.phrasings.map((p) => p.text)} others={clusters.filter((o) => o.id !== id).map((o) => ({ id: o.id, name: o.name }))} />
        </Panel>
      </div>

      <RootCauseCard clusterId={id} rootCause={c.likelyRootCause} check={c.recommendedCheck} model={topModel(s.findings)} />
      <FixStepsCard steps={c.fixSteps} />
      <CustomerRiskTable rows={clusterCustomers(id)} clusterId={id} />
      <PartsBar usage={clusterPartUsage(id)} />
      <EvidenceList findings={s.findings} terms={c.phrasings.map((p) => p.text)} />
      <OpenActions clusterId={id} />
    </div>
  );
}

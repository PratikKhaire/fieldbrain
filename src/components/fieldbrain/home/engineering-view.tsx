"use client";

import Link from "next/link";
import { ActionDialog } from "@/components/shared/action-dialog";
import { clusters, componentCounts, partUsage } from "@/lib/data";
import type { Finding } from "@/types";
import { formatNumber } from "@/lib/format";
import { HBarChart } from "./bar-chart";
import { ComponentParetoSection, FixTypeSection, PlantTypeSection, RootCauseSection } from "./fleet-insights";
import { Section } from "./section";
import { spans } from "./selectors";

const TOP = 6;

export function EngineeringView({ list, focus, promo }: { list: Finding[]; focus: string | null; promo: boolean }) {
  const comps = componentCounts(list).slice(0, TOP);
  const parts = partUsage(list).slice(0, TOP);
  const partSummary = `Most-replaced parts: ${parts.map((p) => `${p.part.name} ${p.count} (${p.actions.replaced} replaced, ${p.actions.ordered} ordered, ${p.actions.adjusted} adjusted)`).join(", ")}.`;
  const sp = spans(promo);
  return (
    <>
      <ComponentParetoSection list={list} focus={focus} className={sp.wide}>
        <ul className="mt-3 divide-y border-t text-sm" aria-label="Top components">
          {comps.map((c) => {
            const cluster = clusters.find((x) => x.component === c.component && x.family === c.family);
            return (
              <li key={c.component} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="min-w-0">
                  {cluster ? <Link href={`/fieldbrain/clusters/${cluster.id}`} className="font-medium hover:underline">{c.component}</Link> : <span className="font-medium">{c.component}</span>}
                  {" "}<Link href={cluster ? `/fieldbrain/ask?cluster=${cluster.id}` : `/fieldbrain/ask?q=${encodeURIComponent(c.component)}`} className="tabular-nums text-muted-foreground hover:underline">{formatNumber(c.count)} findings</Link>
                </span>
                {cluster ? <ActionDialog kind="engineering_flag" clusterId={cluster.id} title="Flag for design review" className="rounded-full">Flag for design review</ActionDialog> : null}
              </li>
            );
          })}
        </ul>
      </ComponentParetoSection>
      <Section id="parts" className={sp.main} title="Most-replaced parts" subtitle="Units by action: replaced, ordered, adjusted, installed" focusKeys={["reports"]} focus={focus} expandHref="/fieldbrain/ask" expandLabel="Open Ask FieldBrain">
        <HBarChart
          data={parts.map((p) => ({ name: p.part.name, ...p.actions }))}
          series={[
            { key: "replaced", label: "Replaced", color: "var(--chart-1)" },
            { key: "ordered", label: "Ordered", color: "var(--chart-2)" },
            { key: "adjusted", label: "Adjusted", color: "var(--chart-3)" },
            { key: "installed", label: "Installed", color: "var(--chart-4)" },
          ]}
          summary={partSummary}
        />
        <ul className="mt-2 divide-y text-sm">
          {parts.map((p) => {
            const cluster = clusters.find((c) => c.partIds.includes(p.part.id));
            return (
              <li key={p.part.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="min-w-0"><span className="font-medium">{p.part.name}</span> <span className="tabular-nums text-muted-foreground">{formatNumber(p.count)} units</span></span>
                {cluster ? <ActionDialog kind="engineering_flag" clusterId={cluster.id} title="Flag for design review" className="rounded-full">Flag for design review</ActionDialog> : null}
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}

/** Engineering rows below the bento: root cause next to plant type and fix type. */
export function EngineeringInsights({ list, focus }: { list: Finding[]; focus: string | null }) {
  return (
    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
      <RootCauseSection list={list} focus={focus} className="md:col-span-2" />
      <PlantTypeSection list={list} focus={focus} />
      <FixTypeSection list={list} focus={focus} />
    </div>
  );
}

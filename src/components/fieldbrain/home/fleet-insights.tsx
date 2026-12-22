"use client";

import type { ReactNode } from "react";
import { ProgressLine } from "@/components/shared/panel";
import {
  customerFactorShares, fixTypeShares, machineTypeShares, partShares, responsibilityShares, rootCauseShares,
  type Filters, type Share,
} from "@/lib/data";
import { formatNumber } from "@/lib/format";
import type { Finding, PartAction } from "@/types";
import { cn } from "@/lib/utils";
import { ParetoChart } from "./pareto-chart";
import { Section } from "./section";
import { paretoBars } from "./selectors";

const ACTION_LABEL: Record<PartAction, string> = { replaced: "Replaced", ordered: "Ordered", adjusted: "Adjusted", installed: "Installed" };
const pct = (n: number) => `${Math.round(n)}%`;
const ASK = "/fieldbrain/ask";

type SectionProps = { list: Finding[]; focus: string | null; className?: string };

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>;
}

/** Label + count/share + thin bar; the first row gets the yellow accent. */
function ShareRows({ items, noun, dot }: { items: Share[]; noun: string; dot?: string }) {
  return (
    <ul className="space-y-3">
      {items.map((s, i) => (
        <li key={s.key}>
          <div className="flex items-baseline justify-between gap-2 text-[13px]">
            <span className="flex min-w-0 items-center gap-1.5">
              {dot ? <span aria-hidden className={cn("size-2 shrink-0 rounded-full", dot)} /> : null}
              <span className="truncate font-medium">{s.label}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatNumber(s.count)} · {pct(s.pct)}</span>
          </div>
          <div className="mt-1.5"><ProgressLine value={s.pct / 100} tone={i === 0 ? "highlight" : "ink"} label={`${s.label}: ${s.count} ${noun}, ${pct(s.pct)}`} /></div>
        </li>
      ))}
    </ul>
  );
}

export function ComponentParetoSection({ list, focus, className, children }: SectionProps & { children?: ReactNode }) {
  const bars = paretoBars(list);
  const high = list.filter((f) => f.severity === "high" || f.severity === "critical").length;
  const top3 = bars.filter((b) => !b.other).slice(0, 3);
  const top3Pct = top3.at(-1)?.cumulativePct ?? 0;
  const summary = `Findings per component: ${bars.map((b) => `${b.name} ${b.count} (${b.high} high severity)`).join(", ")}. Top 3 components account for ${top3Pct}% of findings.`;
  return (
    <Section id="pareto" scope="today" className={className} title="Most problematic components" subtitle="Findings per component, top 8" focusKeys={["findings", "clusters"]} focus={focus} expandHref={ASK} expandLabel="Open Ask FieldBrain">
      {bars.length === 0 ? <Empty>No findings for these filters.</Empty> : (
        <>
          <p className="mb-3 text-sm">
            <span className="font-medium tabular-nums">{top3Pct}%</span> <span className="text-muted-foreground">of findings come from the top 3 components ·</span>{" "}
            <span className="font-medium tabular-nums">{formatNumber(high)}</span> <span className="text-muted-foreground">high severity</span>
          </p>
          <ParetoChart data={bars} summary={summary} />
          <ul className="mt-3 flex flex-wrap gap-2 text-xs">
            <li className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1"><span aria-hidden className="size-2 rounded-full bg-cat-high" />High severity</li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1"><span aria-hidden className="size-2 rounded-full bg-foreground" />Other severities</li>
            <li className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1"><span aria-hidden className="size-2 rounded-full bg-highlight" />Top component</li>
          </ul>
          {children}
        </>
      )}
    </Section>
  );
}

export function RootCauseSection({ list, focus, className }: SectionProps) {
  const causes = rootCauseShares(list);
  const resp = responsibilityShares(list);
  return (
    <Section id="root-cause" scope="today" className={className} title="Root cause & responsibility" subtitle="Share of findings" focusKeys={["findings"]} focus={focus} expandHref={ASK} expandLabel="Open Ask FieldBrain">
      {causes.length === 0 ? <Empty>No findings for these filters.</Empty> : (
        <>
          <ShareRows items={causes} noun="findings" />
          <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Responsibility: </span>
            {resp.map((r) => `${r.label} ${pct(r.pct)}`).join(" · ")}
          </p>
        </>
      )}
    </Section>
  );
}

export function CustomerFactorsSection({ filters, focus, className }: { filters: Filters; focus: string | null; className?: string }) {
  const factors = customerFactorShares(filters);
  const total = factors.reduce((a, f) => a + f.count, 0);
  return (
    <Section id="customer-factors" scope="today" className={className} title="Customer factors" subtitle={`${formatNumber(total)} noted in reports`} focusKeys={["risk"]} focus={focus} expandHref={ASK} expandLabel="Open Ask FieldBrain">
      {factors.length === 0 ? <Empty>No customer factors for these filters.</Empty> : <ShareRows items={factors} noun="customer factors" dot="bg-cat-customer" />}
    </Section>
  );
}

export function PlantTypeSection({ list, focus, className }: SectionProps) {
  const types = machineTypeShares(list);
  return (
    <Section id="plant-type" scope="today" className={className} title="Issues by plant type" subtitle="Findings per compressor type" focusKeys={["findings"]} focus={focus} expandHref={ASK} expandLabel="Open Ask FieldBrain">
      {types.length === 0 ? <Empty>No findings for these filters.</Empty> : <ShareRows items={types} noun="findings" />}
    </Section>
  );
}

const FIX_COLOR: Record<string, string> = { repaired: "bg-foreground", replaced: "bg-highlight", escalated: "bg-muted-foreground/50" };

export function FixTypeSection({ list, focus, className }: SectionProps) {
  const fixes = fixTypeShares(list);
  return (
    <Section id="fix-type" scope="today" className={className} title="Fix type distribution" subtitle="How findings were resolved" focusKeys={["reports"]} focus={focus} expandHref={ASK} expandLabel="Open Ask FieldBrain">
      {fixes.length === 0 ? <Empty>No findings for these filters.</Empty> : (
        <>
          <div role="img" aria-label={`Fix types: ${fixes.map((f) => `${f.label} ${pct(f.pct)}`).join(", ")}`} className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-surface">
            {fixes.map((f) => <div key={f.key} className={cn("h-full first:rounded-l-full last:rounded-r-full", FIX_COLOR[f.key])} style={{ width: `${f.pct}%` }} />)}
          </div>
          <ul className="mt-4 space-y-2 text-[13px]">
            {fixes.map((f) => (
              <li key={f.key} className="flex items-center gap-2">
                <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", FIX_COLOR[f.key])} />
                <span className="font-medium">{f.label}</span>
                <span className="ml-auto text-xs text-muted-foreground tabular-nums">{formatNumber(f.count)} · {pct(f.pct)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}

export function PartsUsedSection({ list, focus, className }: SectionProps) {
  const parts = partShares(list).slice(0, 6);
  return (
    <Section id="parts-used" scope="today" className={className} title="Parts used" subtitle="Share of part uses in these reports" focusKeys={["reports"]} focus={focus} expandHref={ASK} expandLabel="Open Ask FieldBrain">
      {parts.length === 0 ? <Empty>No parts used in these reports.</Empty> : (
        <ul className="space-y-3">
          {parts.map((p, i) => (
            <li key={p.part.id}>
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="min-w-0 truncate"><span className="font-medium">{p.part.name}</span> <span className="text-xs text-muted-foreground">{p.part.sku}</span></span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatNumber(p.uses)} · {pct(p.pct)}</span>
              </div>
              <div className="mt-1.5"><ProgressLine value={p.pct / 100} tone={i === 0 ? "highlight" : "ink"} label={`${p.part.name}: ${pct(p.pct)} of part uses`} /></div>
              <p className="mt-1 text-[11px] text-muted-foreground">{ACTION_LABEL[p.topAction]} in {p.topActionPct}%</p>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/** Leader view: Pareto, parts and the four fleet overview panels. */
export function FleetInsights({ list, filters, focus }: { list: Finding[]; filters: Filters; focus: string | null }) {
  return (
    <section aria-labelledby="fleet-insights-title" className="space-y-3">
      <h2 id="fleet-insights-title" className="px-1 text-[17px] font-medium tracking-tight">Fleet insights</h2>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <ComponentParetoSection list={list} focus={focus} className="md:col-span-2" />
        <PartsUsedSection list={list} focus={focus} className="md:col-span-2" />
        <RootCauseSection list={list} focus={focus} />
        <CustomerFactorsSection filters={filters} focus={focus} />
        <PlantTypeSection list={list} focus={focus} />
        <FixTypeSection list={list} focus={focus} />
      </div>
    </section>
  );
}

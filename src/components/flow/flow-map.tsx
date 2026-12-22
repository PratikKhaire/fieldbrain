"use client";
import { ScopeTag } from "@/components/shared/panel";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PrismArt } from "@/components/shared/prism-art";
import { GAPS, STEPS, type FlowGap } from "./flow-data";

type Selection = { kind: "step"; index: number } | { kind: "gap"; id: string };

const pad = (n: number) => String(n).padStart(2, "0");
const between = (g: FlowGap) => {
  const [a, b] = g.id.split("-").map((x) => STEPS[Number(x) - 1].title);
  return `${a} → ${b}`;
};
const focusRing = "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none";

function GapMarker({ gap, selected, onSelect, className }: { gap: FlowGap; selected: boolean; onSelect: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title={`Gap ${gap.n}: ${between(gap)}`}
      className={cn(
        "z-10 inline-flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-md border px-1.5 font-mono text-[11px] font-semibold tabular-nums transition-colors duration-200",
        selected ? "border-risk-high bg-risk-high text-white dark:text-background" : "border-risk-high/40 bg-card text-risk-high hover:border-risk-high",
        focusRing,
        className,
      )}
    >
      <span className="sr-only">Gap </span>G{gap.n}
      <span className="sr-only">, {between(gap)}</span>
    </button>
  );
}

function Detail({ sel }: { sel: Selection }) {
  if (sel.kind === "step") {
    const s = STEPS[sel.index];
    return (
      <>
        <p className="font-mono text-xs text-muted-foreground">Step {pad(sel.index + 1)} · {s.who}</p>
        <h3 className="mt-1 text-lg font-medium tracking-tight">{s.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{s.what}</p>
        <ul className="mt-4 space-y-2.5 border-t pt-4 text-sm leading-relaxed">
          {s.bullets.map((b) => (
            <li key={b} className="flex gap-2.5"><span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-foreground" />{b}</li>
          ))}
        </ul>
      </>
    );
  }
  const g = GAPS.find((x) => x.id === sel.id)!;
  return (
    <>
      <p className="font-mono text-xs text-risk-high">Gap {g.n} · steps {g.label}</p>
      <h3 className="mt-1 text-lg font-medium tracking-tight">{between(g)}</h3>
      <dl className="mt-4 divide-y border-t text-sm leading-relaxed">
        <div className="py-3"><dt className="text-xs text-muted-foreground">What breaks today</dt><dd className="mt-1">{g.breaks}</dd></div>
        <div className="py-3"><dt className="text-xs text-muted-foreground">Proposed fix</dt><dd className="mt-1">{g.fix}</dd></div>
        <div className="py-3"><dt className="text-xs text-muted-foreground">In this prototype</dt><dd className="mt-1">{g.where}</dd></div>
      </dl>
      <Button className="mt-2 w-full" render={<Link href={g.href} />}>See it in the prototype <ArrowRight aria-hidden /></Button>
    </>
  );
}

export function FlowMap() {
  const [sel, setSel] = useState<Selection>({ kind: "gap", id: "6-1" });
  const gapAfter = (i: number) => GAPS.find((g) => g.id === `${i + 1}-${i + 2}`);
  const loop = GAPS.find((g) => g.id === "6-1")!;
  const isGap = (id: string) => sel.kind === "gap" && sel.id === id;

  return (
    <div className="space-y-3">
      <section aria-labelledby="flow-title" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h2 id="flow-title" className="text-base font-medium">Service flow · 6 steps</h2>
          <ul className="flex items-center gap-4 text-xs text-muted-foreground" aria-label="Legend">
            <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-[3px] border border-risk-high/60" />Knowledge gap</li>
            <li className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-[3px] bg-highlight" />FieldBrain</li>
          </ul>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {STEPS.map((s, i) => {
            const prevGap = i > 0 ? gapAfter(i - 1) : undefined;
            const active = sel.kind === "step" && sel.index === i;
            return (
              <li key={s.id} className="relative">
                {prevGap ? (
                  <GapMarker gap={prevGap} selected={isGap(prevGap.id)} onSelect={() => setSel({ kind: "gap", id: prevGap.id })}
                    className="absolute -top-1.5 left-5 -translate-y-1/2 lg:top-[22px] lg:-left-1.5 lg:-translate-x-1/2 lg:translate-y-0" />
                ) : null}
                <button
                  type="button"
                  onClick={() => setSel({ kind: "step", index: i })}
                  aria-pressed={active}
                  className={cn(
                    "group/step relative isolate flex h-full min-h-[208px] w-full cursor-pointer flex-col items-start gap-1 overflow-hidden rounded-[22px] bg-card p-5 text-left transition-shadow duration-300",
                    "hover:shadow-[0_8px_24px_-12px_rgb(16_16_16/0.18)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none",
                    active && "ring-1 ring-foreground/80",
                  )}
                >
                  <span aria-hidden className={cn(
                    "absolute inset-0 -z-10 bg-[linear-gradient(180deg,#DCEBFF_0%,#F4F1EC_45%,#FCE3A6_100%)] transition-opacity duration-300 ease-out dark:bg-[linear-gradient(180deg,#2A2F3A_0%,#26262A_45%,#3A3220_100%)] motion-reduce:transition-none",
                    active ? "opacity-100" : "opacity-0 group-hover/step:opacity-100 group-focus-visible/step:opacity-100",
                  )} />
                  <PrismArt className={cn(
                    "pointer-events-none absolute -right-5 -bottom-6 -z-10 size-20 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
                    active ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0 group-hover/step:translate-y-0 group-hover/step:opacity-100",
                  )} />
                  <span className="flex w-full items-center justify-between">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">Step {pad(i + 1)}</span>
                    <span className={cn("grid size-7 place-items-center rounded-full", s.highlight ? "bg-highlight text-highlight-foreground" : "bg-surface text-muted-foreground group-hover/step:bg-card/70", active && !s.highlight && "bg-card/70")}>
                      <s.icon aria-hidden className="size-4" />
                    </span>
                  </span>
                  <span className="mt-3 text-[20px] leading-tight font-medium tracking-tight">{s.title}</span>
                  <span className="text-xs text-muted-foreground">{s.who}</span>
                  <span className="mt-2 max-w-[22ch] text-sm leading-relaxed text-muted-foreground">{s.what}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[22px] bg-card px-5 py-3.5 text-sm">
          <RotateCcw aria-hidden className="size-4 text-muted-foreground" />
          <span><span className="font-medium">Learn</span> should feed back into <span className="font-medium">Schedule</span>, closing the loop</span>
          <GapMarker gap={loop} selected={isGap(loop.id)} onSelect={() => setSel({ kind: "gap", id: loop.id })} />
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="gaps-title" className="rounded-[22px] bg-card p-5">
          <h2 id="gaps-title" className="text-base font-medium">Where knowledge gets lost<ScopeTag scope="proposed" className="ml-2 -translate-y-px" /></h2>
          <p className="mt-0.5 text-xs text-muted-foreground">Select a gap to see the fix.</p>
          <div aria-hidden className="mt-4 hidden grid-cols-[40px_150px_minmax(0,1fr)_minmax(0,1fr)] gap-4 border-b px-2 pb-2 text-xs text-muted-foreground md:grid">
            <span>Gap</span><span>Between</span><span>What breaks</span><span>Proposed fix</span>
          </div>
          <ul className="mt-1 divide-y">
            {GAPS.map((g) => {
              const on = isGap(g.id);
              return (
                <li key={g.id} className="py-1">
                  <button
                    type="button"
                    onClick={() => setSel({ kind: "gap", id: g.id })}
                    aria-pressed={on}
                    className={cn(
                      "grid w-full cursor-pointer gap-x-4 gap-y-1 rounded-xl px-2 py-2.5 text-left text-sm transition-colors duration-200 md:grid-cols-[40px_150px_minmax(0,1fr)_minmax(0,1fr)]",
                      on ? "bg-surface" : "hover:bg-surface/60",
                      focusRing,
                    )}
                  >
                    <span className="font-mono text-xs font-semibold text-risk-high md:pt-0.5"><span className="sr-only">Gap </span>G{g.n}</span>
                    <span className="font-medium">{between(g)}</span>
                    <span className="text-muted-foreground"><span className="sr-only">What breaks: </span>{g.breaks}</span>
                    <span><span className="sr-only">Proposed fix: </span>{g.fix}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <aside aria-live="polite" aria-label="Details" className="rounded-[22px] bg-card p-5 lg:sticky lg:top-6 lg:self-start">
          <Detail sel={sel} />
        </aside>
      </div>
    </div>
  );
}

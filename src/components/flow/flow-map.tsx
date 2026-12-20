"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { IconCircle, Panel } from "@/components/shared/panel";
import { GAPS, STEPS, type FlowGap } from "./flow-data";

type Selection = { kind: "step"; index: number } | { kind: "gap"; id: string };

function GapButton({ gap, selected, onSelect, className, tag = true }: { gap: FlowGap; selected: boolean; onSelect: () => void; className?: string; tag?: boolean }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      title={gap.label}
      className={cn(
        "group/gap relative grid size-9 shrink-0 place-items-center rounded-full bg-risk-high text-sm font-semibold text-white outline-none transition-shadow hover:ring-4 hover:ring-risk-high/25 focus-visible:ring-4 focus-visible:ring-risk-high/40 aria-pressed:ring-4 aria-pressed:ring-risk-high/35 dark:text-background",
        className,
      )}
    >
      <span className="sr-only">Gap </span><span>{gap.n}</span>
      {tag && <span className="pointer-events-none absolute top-full mt-1 hidden rounded bg-foreground px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-background group-hover/gap:block group-focus-visible/gap:block xl:block xl:bg-transparent xl:text-risk-high xl:group-hover/gap:bg-foreground xl:group-hover/gap:text-background">{gap.label}</span>}
      <span className="sr-only">{tag ? "" : `, ${gap.label}`}: {gap.breaks}</span>
    </button>
  );
}

export function FlowMap() {
  const [sel, setSel] = useState<Selection>({ kind: "gap", id: "6-1" });
  const gapOf = (id: string) => GAPS.find((g) => g.id === id)!;
  const loop = gapOf("6-1");
  const between = ["1-2", "2-3", "3-4", "4-5"];
  const loopSelected = sel.kind === "gap" && sel.id === "6-1";
  const selectLoop = () => setSel({ kind: "gap", id: "6-1" });

  return (
    <div>
      <div className="flex flex-col items-stretch xl:flex-row">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const selected = sel.kind === "step" && sel.index === i;
          return (
            <Fragment key={step.id}>
              <button
                type="button"
                onClick={() => setSel({ kind: "step", index: i })}
                aria-pressed={selected}
                className={cn(
                  "flex min-w-0 flex-col gap-2 rounded-xl border bg-card p-4 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring xl:flex-1",
                  step.highlight && "border-brand",
                  selected && "ring-2 ring-foreground",
                )}
              >
                <span className="flex items-center gap-2">
                  <IconCircle className={step.highlight ? "border-brand bg-brand text-brand-foreground" : undefined}><Icon /></IconCircle>
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">Step {i + 1}</span>
                </span>
                <span className="text-base leading-tight font-semibold">{step.title}</span>
                <span className="text-xs font-medium">{step.who}</span>
                <span className="text-xs leading-snug text-muted-foreground">{step.what}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div className="flex items-center justify-center py-3 xl:w-14 xl:shrink-0 xl:py-0">
                  <div className="relative flex items-center justify-center xl:w-full">
                    <span aria-hidden className="absolute hidden h-px w-full bg-border xl:block" />
                    <ArrowDown aria-hidden className="size-4 text-muted-foreground xl:hidden" />
                    {i < between.length ? (
                      <GapButton gap={gapOf(between[i])} selected={sel.kind === "gap" && sel.id === between[i]} onSelect={() => setSel({ kind: "gap", id: between[i] })} className="ml-2 xl:ml-0" />
                    ) : (
                      <ArrowRight aria-hidden className="relative hidden size-4 rounded-full bg-background text-muted-foreground xl:block" />
                    )}
                  </div>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      <div className="mt-2 flex flex-col items-center xl:hidden">
        <div aria-hidden className="h-6 border-l border-dashed border-muted-foreground/60" />
        <GapButton gap={loop} selected={loopSelected} onSelect={selectLoop} />
        <p className="mt-6 text-xs text-muted-foreground">Learn → Schedule · closes the loop</p>
      </div>
      <div className="relative mt-1 hidden h-16 xl:block" style={{ marginInline: "calc((100% - 280px) / 12)" }}>
        <div aria-hidden className="absolute inset-x-0 top-0 bottom-4 rounded-b-2xl border-x border-b border-dashed border-muted-foreground/60" />
        <ArrowUp aria-hidden className="absolute -top-1 -left-[9px] size-4 text-muted-foreground" />
        <div className="absolute inset-x-0 bottom-0 flex translate-y-1/3 items-center justify-center gap-3">
          <GapButton gap={loop} selected={loopSelected} onSelect={selectLoop} tag={false} />
          <span className="rounded bg-background px-1 text-xs text-muted-foreground">closes the loop</span>
        </div>
      </div>

      <Panel headingLevel={2} className="mt-8 min-h-56" id="flow-detail">
        <div aria-live="polite">
          {sel.kind === "step" ? (
            <>
              <h2 className="text-base font-semibold">Step {sel.index + 1} · {STEPS[sel.index].title} <span className="font-normal text-muted-foreground">({STEPS[sel.index].who})</span></h2>
              <p className="mt-1 text-sm text-muted-foreground">{STEPS[sel.index].what}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
                {STEPS[sel.index].bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </>
          ) : (
            (() => {
              const g = gapOf(sel.id);
              return (
                <>
                  <h2 className="text-base font-semibold">Gap {g.n} · steps {g.label}</h2>
                  <div className="mt-4 grid gap-6 text-sm md:grid-cols-3">
                    <div className="border-l-2 border-risk-high pl-4">
                      <h3 className="text-xs font-semibold tracking-wide text-risk-high uppercase">What breaks</h3>
                      <p className="mt-2 text-base">{g.breaks}</p>
                    </div>
                    <div className="border-l-2 border-ok pl-4">
                      <h3 className="text-xs font-semibold tracking-wide text-ok uppercase">Proposed fix</h3>
                      <p className="mt-2 text-base">{g.fix}</p>
                    </div>
                    <div className="border-l-2 border-brand pl-4">
                      <h3 className="text-xs font-semibold tracking-wide text-brand uppercase">See it in the prototype</h3>
                      <p className="mt-2 text-base">{g.where}</p>
                      <Link href={g.href} className={cn(buttonVariants(), "mt-4")}>
                        Open <ArrowRight aria-hidden />
                      </Link>
                    </div>
                  </div>
                </>
              );
            })()
          )}
        </div>
      </Panel>
    </div>
  );
}

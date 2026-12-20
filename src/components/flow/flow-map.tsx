"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { AlertTriangle, ArrowDown, ArrowRight, ArrowUp } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { HighlightPill, IconCircle, Panel } from "@/components/shared/panel";
import { GAPS, STEPS, type FlowGap } from "./flow-data";

type Selection = { kind: "step"; index: number } | { kind: "gap"; id: string };

function GapButton({ gap, selected, onSelect, className }: { gap: FlowGap; selected: boolean; onSelect: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`Gap ${gap.label}: ${gap.breaks}`}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-1 rounded-full bg-risk-high/10 px-3 py-1 text-xs font-semibold text-risk-high outline-none transition-colors hover:bg-risk-high/20 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-risk-high aria-pressed:text-background",
        "xl:size-11 xl:min-h-0 xl:flex-col xl:gap-0 xl:rounded-full xl:px-0 xl:text-[10px]",
        className,
      )}
    >
      <AlertTriangle aria-hidden className="size-3.5 shrink-0" />
      <span aria-hidden className="whitespace-nowrap"><span className="xl:hidden">Gap </span>{gap.label}</span>
    </button>
  );
}

export function FlowMap() {
  const [sel, setSel] = useState<Selection>({ kind: "step", index: 5 });
  const gapOf = (id: string) => GAPS.find((g) => g.id === id)!;
  const loop = gapOf("6-1");
  const between = ["1-2", "2-3", "3-4", "4-5"];

  return (
    <div>
      <div className="flex flex-col items-stretch xl:flex-row xl:items-stretch">
        {STEPS.map((step, i) => {
          const Icon = step.icon;
          const selected = sel.kind === "step" && sel.index === i;
          const select = () => setSel({ kind: "step", index: i });
          return (
            <Fragment key={step.id}>
              <motion.button
                type="button"
                onClick={select}
                onMouseEnter={select}
                onFocus={select}
                aria-pressed={selected}
                aria-current={selected ? "step" : undefined}
                whileHover={{ y: -2 }}
                className={cn(
                  "flex min-w-0 flex-col gap-2 rounded-[22px] bg-card p-4 text-left outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring xl:flex-1",
                  step.highlight && "ring-2 ring-highlight",
                  selected && "ring-2 ring-foreground",
                )}
              >
                <span className="flex items-center gap-2">
                  <IconCircle className={cn("border-0", step.highlight ? "bg-highlight text-highlight-foreground" : "bg-surface")}>
                    <Icon />
                  </IconCircle>
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">Step {i + 1}</span>
                </span>
                <span className="text-[17px] leading-tight font-medium tracking-tight">{step.title}</span>
                <span className="text-xs font-medium text-foreground">{step.who}</span>
                <span className="text-xs leading-snug text-muted-foreground">{step.what}</span>
              </motion.button>
              {i < STEPS.length - 1 && (
                <div className="flex items-center justify-center py-1 xl:w-11 xl:shrink-0 xl:flex-col xl:gap-1 xl:py-0">
                  {i < between.length ? (
                    <div className="flex items-center gap-2 xl:flex-col xl:gap-1">
                      <ArrowDown aria-hidden className="size-4 text-muted-foreground/60 xl:hidden" />
                      <GapButton gap={gapOf(between[i])} selected={sel.kind === "gap" && sel.id === between[i]} onSelect={() => setSel({ kind: "gap", id: between[i] })} />
                      <ArrowRight aria-hidden className="hidden size-4 text-muted-foreground/60 xl:block" />
                    </div>
                  ) : (
                    <>
                      <ArrowDown aria-hidden className="size-4 text-muted-foreground/60 xl:hidden" />
                      <ArrowRight aria-hidden className="hidden size-4 text-muted-foreground/60 xl:block" />
                    </>
                  )}
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      {/* Loop from Learn back to Schedule */}
      <div className="mt-2 flex flex-col items-center xl:hidden">
        <div aria-hidden className="h-6 border-l border-dashed border-muted-foreground/50" />
        <GapButton gap={loop} selected={sel.kind === "gap" && sel.id === "6-1"} onSelect={() => setSel({ kind: "gap", id: "6-1" })} />
        <HighlightPill className="mt-1">Learn → Schedule · closes the loop</HighlightPill>
      </div>
      <div className="relative mt-1 hidden h-14 xl:block" style={{ marginInline: "calc((100% - 220px) / 12)" }}>
        <div aria-hidden className="absolute inset-x-0 top-0 bottom-3 rounded-b-2xl border-x border-b border-dashed border-muted-foreground/50" />
        <ArrowUp aria-hidden className="absolute -top-1 -left-[9px] size-4 text-muted-foreground" />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3">
          <HighlightPill>closes the loop</HighlightPill>
          <GapButton gap={loop} selected={sel.kind === "gap" && sel.id === "6-1"} onSelect={() => setSel({ kind: "gap", id: "6-1" })} className="bg-background hover:bg-background aria-pressed:bg-risk-high" />
        </div>
      </div>

      <Panel headingLevel={2} className="mt-6 min-h-44" bodyClassName="" id="flow-detail">
        <motion.div aria-live="polite" key={sel.kind === "step" ? `s${sel.index}` : `g${sel.id}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
          {sel.kind === "step" ? (
            <>
              <h2 className="text-[17px] font-medium tracking-tight">Step {sel.index + 1} · {STEPS[sel.index].title} <span className="text-sm font-normal text-muted-foreground">({STEPS[sel.index].who})</span></h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">
                {STEPS[sel.index].bullets.map((b) => <li key={b}>{b}</li>)}
              </ul>
            </>
          ) : (
            (() => {
              const g = gapOf(sel.id);
              return (
                <>
                  <h2 className="text-[17px] font-medium tracking-tight">Gap {g.label}</h2>
                  <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
                    <div><dt className="font-semibold text-risk-high">What breaks</dt><dd className="mt-1">{g.breaks}</dd></div>
                    <div><dt className="font-semibold text-ok">Proposed fix</dt><dd className="mt-1">{g.fix}</dd></div>
                  </dl>
                  <Link href={g.href} className="mt-4 inline-flex min-h-10 items-center gap-1 rounded-full bg-foreground px-5 text-sm font-medium text-background outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                    See it in the prototype <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </>
              );
            })()
          )}
        </motion.div>
      </Panel>
    </div>
  );
}

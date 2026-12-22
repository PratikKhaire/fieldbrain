"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { RISK_HIGH, RISK_THRESHOLD, type RiskBreakdown } from "@/lib/data";
import { cn } from "@/lib/utils";

// Score = problems + 2 × high-severity problems + customer factors. Red 75+, amber 60–74.
export function RiskScorePill({ score, breakdown, className }: { score: number; breakdown: RiskBreakdown; className?: string }) {
  const tone = score >= RISK_HIGH ? "bg-risk-high/15 text-risk-high border-risk-high/30" : score >= RISK_THRESHOLD ? "bg-risk-med/15 text-risk-med border-risk-med/30" : "bg-muted text-muted-foreground border-border";
  const level = score >= RISK_HIGH ? "high risk" : score >= RISK_THRESHOLD ? "at risk" : "low risk";
  const high = breakdown.highSeverity + breakdown.safetyFloor;
  const rows = [
    ["Problems", `${breakdown.problems + breakdown.safetyFloor}`, breakdown.problems + breakdown.safetyFloor],
    ["2 × high-severity problems", `${high}${breakdown.safetyFloor ? ` (incl. ${breakdown.safetyFloor} safety floor)` : ""}`, 2 * high],
    ["Customer factors", `${breakdown.customerFactors}`, breakdown.customerFactors],
  ] as const;
  return (
    <Tooltip>
      <TooltipTrigger
        render={<button type="button" />}
        className={cn("inline-flex h-6 min-w-10 items-center justify-center rounded-full border px-2 text-xs font-semibold tabular-nums focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", tone, className)}
        aria-label={`Risk score ${score}, ${level}. Show breakdown`}
      >
        {score}
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        <p className="mb-1 font-semibold">Risk score {score}</p>
        <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 text-xs">
          {rows.map(([label, pts, raw]) => (
            <div key={label} className="contents">
              <dt>{label} <span className="opacity-70">· {raw}</span></dt>
              <dd className="text-right tabular-nums">{pts}</dd>
            </div>
          ))}
        </dl>
      </TooltipContent>
    </Tooltip>
  );
}

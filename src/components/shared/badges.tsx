import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPct, SEVERITY_LABEL } from "@/lib/format";
import { SEVERITIES } from "@/lib/data";
import type { Severity } from "@/types";

/** Trend with arrow + sign + colour (colour is never the only signal). Rising = risk red, falling = ok green. */
export function TrendBadge({ pct, className, suffix }: { pct: number; className?: string; suffix?: string }) {
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : ArrowRight;
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-medium tabular-nums", pct > 0 ? "text-risk-high" : pct < 0 ? "text-ok" : "text-muted-foreground", className)}>
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {formatPct(pct)}
      {suffix ? <span className="ml-1">{suffix}</span> : null}
      <span className="sr-only">{pct > 0 ? " rising" : pct < 0 ? " falling" : " flat"}</span>
    </span>
  );
}

const SEV_CLASS: Record<Severity, string> = {
  critical: "border-risk-high/40 bg-risk-high/15 text-risk-high",
  high: "border-risk-high/30 bg-risk-high/10 text-risk-high",
  medium: "border-risk-med/30 bg-risk-med/10 text-risk-med",
  low: "border-border bg-muted text-muted-foreground",
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span className={cn("inline-flex h-5 items-center rounded-full border px-2 text-xs font-medium whitespace-nowrap", SEV_CLASS[severity], className)}>
      {SEVERITY_LABEL[severity]}
    </span>
  );
}

const SEV_BAR: Record<Severity, string> = { critical: "bg-risk-high", high: "bg-risk-high/60", medium: "bg-risk-med", low: "bg-muted-foreground/40" };

/** Stacked mini bar of severity counts, with a text summary for screen readers and a title on hover. */
export function SeverityMixBar({ counts, className }: { counts: Record<Severity, number>; className?: string }) {
  const total = SEVERITIES.reduce((a, s) => a + counts[s], 0);
  const label = [...SEVERITIES].reverse().filter((s) => counts[s]).map((s) => `${counts[s]} ${SEVERITY_LABEL[s].toLowerCase()}`).join(", ");
  return (
    <div className={cn("flex h-2 w-24 overflow-hidden rounded-full bg-muted", className)} role="img" aria-label={`Severity: ${label}`} title={label}>
      {[...SEVERITIES].reverse().map((s) => (total && counts[s] ? <span key={s} className={SEV_BAR[s]} style={{ width: `${(counts[s] / total) * 100}%` }} /> : null))}
    </div>
  );
}

import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatNumber, formatSigned } from "@/lib/format";

/** KPI number card. With href it is a link; with onClick a button; `active` shows it is filtering. */
export function KpiCard({ label, value, unit, delta, deltaLabel = "vs previous period", href, onClick, active, invertDelta, display }: {
  label: string; value: number; unit?: string; delta?: number | null; deltaLabel?: string; href?: string; onClick?: () => void; active?: boolean; invertDelta?: boolean; display?: string;
}) {
  const good = delta === null || delta === undefined ? null : invertDelta ? delta > 0 : delta < 0;
  const body = (
    <>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-[32px] leading-tight font-medium tracking-tight tabular-nums">{display ?? formatNumber(value)}{unit ? <span className="ml-1.5 text-sm font-normal tracking-normal text-muted-foreground">{unit}</span> : null}</span>
      {delta === null || delta === undefined ? (
        <span className="text-xs text-muted-foreground">Last 12 months</span>
      ) : (
        <span className="text-xs text-muted-foreground">
          <span className={cn("font-medium tabular-nums", delta === 0 ? "" : good ? "text-ok" : "text-risk-high")}>{formatSigned(delta)}</span> {deltaLabel}
        </span>
      )}
    </>
  );
  const cls = cn(
    "flex flex-col gap-1 rounded-[22px] bg-card p-5 text-left transition-shadow hover:shadow-[0_0_0_1px_var(--border)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
    active && "ring-2 ring-highlight",
  );
  if (href) return <Link href={href} className={cls}>{body}</Link>;
  if (onClick) return <button type="button" onClick={onClick} aria-pressed={active} className={cls}>{body}</button>;
  return <div className={cls}>{body}</div>;
}

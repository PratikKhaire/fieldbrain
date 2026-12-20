import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatNumber, formatPct } from "@/lib/format";

export function KpiCard({ label, value, unit, deltaPct, deltaLabel, href, onClick, active, invertDelta, display }: {
  label: string; value: number; unit?: string; deltaPct?: number | null; deltaLabel?: string | null; href?: string; onClick?: () => void;
  active?: boolean; invertDelta?: boolean; display?: string;
}) {
  const hasDelta = deltaPct !== null && deltaPct !== undefined && deltaLabel;
  const good = hasDelta ? (invertDelta ? deltaPct! > 0 : deltaPct! < 0) : null;
  const body = (
    <>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="flex items-baseline gap-1.5">
        <span className="text-[32px] leading-tight font-semibold tracking-tight tabular-nums">{display ?? formatNumber(value)}</span>
        {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      </span>
      {hasDelta ? (
        <span className="text-xs text-muted-foreground">
          <span className={cn("font-medium tabular-nums", deltaPct === 0 ? "" : good ? "text-ok" : "text-risk-high")}>{formatPct(deltaPct!)}</span> {deltaLabel}
        </span>
      ) : null}
    </>
  );
  const cls = cn(
    "flex flex-col gap-1 rounded-xl border bg-card p-4 text-left transition-colors hover:border-brand/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:p-5",
    active && "border-brand ring-1 ring-brand",
  );
  if (href) return <Link href={href} className={cls}>{body}</Link>;
  if (onClick) return <button type="button" onClick={onClick} aria-pressed={active} className={cls}>{body}</button>;
  return <div className={cls}>{body}</div>;
}

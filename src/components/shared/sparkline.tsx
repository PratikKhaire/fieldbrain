import { cn } from "@/lib/utils";

/** Tiny SVG trend line (fixed size, so no layout shift). */
export function Sparkline({ data, className, label, rising }: { data: { count: number }[]; className?: string; label?: string; rising?: boolean }) {
  const w = 96, h = 28, pad = 2;
  const max = Math.max(1, ...data.map((d) => d.count));
  const pts = data.map((d, i) => [pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1), h - pad - (d.count / max) * (h - pad * 2)] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className={cn("shrink-0", rising ? "text-risk-high" : "text-ok", className)} role="img" aria-label={label ?? "Trend"}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
      {pts.length ? <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={2.25} fill="currentColor" /> : null}
    </svg>
  );
}

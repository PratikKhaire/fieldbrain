import { formatEur } from "@/lib/format";
import type { PartUsage } from "@/lib/data";

const SPLIT = [
  ["replaced", "bg-brand"], ["ordered", "bg-risk-med"], ["adjusted", "bg-ok"], ["installed", "bg-muted-foreground/50"],
] as const;

/** Parts most used for this fault: bar per part, split by action, with total value. */
export function PartsBar({ usage }: { usage: PartUsage[] }) {
  const max = Math.max(1, ...usage.map((u) => u.count));
  const total = usage.reduce((a, u) => a + u.valueEur, 0);
  return (
    <section aria-labelledby="parts-h" className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="parts-h" className="text-lg font-semibold">Parts most used for this fault</h2>
        <p className="text-sm text-muted-foreground">Total value <span className="font-semibold text-foreground tabular-nums">{formatEur(total)}</span></p>
      </div>
      {usage.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No parts were recorded for this fault.</p> : (
        <ul className="mt-3 space-y-3">
          {usage.map((u) => {
            const detail = SPLIT.filter(([k]) => u.actions[k]).map(([k]) => `${u.actions[k]} ${k}`).join(", ");
            return (
              <li key={u.part.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span><span className="font-medium">{u.part.name}</span> <span className="font-mono text-xs text-muted-foreground">{u.part.sku}</span></span>
                  <span className="tabular-nums">{u.count} × · {formatEur(u.valueEur)}</span>
                </div>
                <div className="flex h-2 overflow-hidden rounded-full bg-muted" role="img" aria-label={`${u.part.name}: ${detail}`} style={{ width: `${(u.count / max) * 100}%` }}>
                  {SPLIT.map(([k, cls]) => (u.actions[k] ? <span key={k} className={cls} style={{ width: `${(u.actions[k] / u.count) * 100}%` }} /> : null))}
                </div>
                <p className="text-xs text-muted-foreground">{detail}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

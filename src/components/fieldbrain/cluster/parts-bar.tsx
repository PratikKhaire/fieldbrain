import { Panel } from "@/components/shared/panel";
import { formatEur } from "@/lib/format";
import type { PartUsage } from "@/lib/data";

const SPLIT = [
  ["replaced", "bg-brand"], ["ordered", "bg-chart-2"], ["adjusted", "bg-chart-3"], ["installed", "bg-chart-4"],
] as const;

export function PartsBar({ usage }: { usage: PartUsage[] }) {
  const max = Math.max(1, ...usage.map((u) => u.count));
  const total = usage.reduce((a, u) => a + u.valueEur, 0);
  return (
    <Panel id="parts" title="Parts most used for this fault" actions={<p className="text-sm text-muted-foreground">Total value <span className="font-medium text-foreground tabular-nums">{formatEur(total)}</span></p>}>
      {usage.length > 0 ? (
        <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Legend">
          {SPLIT.map(([k, cls]) => <li key={k} className="flex items-center gap-1.5"><span aria-hidden className={`size-2.5 rounded-sm ${cls}`} />{k[0].toUpperCase() + k.slice(1)}</li>)}
        </ul>
      ) : null}
      {usage.length === 0 ? <p className="text-sm text-muted-foreground">No parts were recorded for this fault.</p> : (
        <ul className="space-y-4">
          {usage.map((u) => {
            const detail = SPLIT.filter(([k]) => u.actions[k]).map(([k]) => `${u.actions[k]} ${k}`).join(", ");
            return (
              <li key={u.part.id} className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                  <span><span className="text-[13px] font-medium">{u.part.name}</span> <span className="font-mono text-xs text-muted-foreground">{u.part.sku}</span></span>
                  <span className="text-[13px] tabular-nums">{u.count} × · {formatEur(u.valueEur)}</span>
                </div>
                <div className="flex h-2.5 overflow-hidden rounded-sm bg-muted" role="img" aria-label={`${u.part.name}: ${detail}`} style={{ width: `${(u.count / max) * 100}%` }}>
                  {SPLIT.map(([k, cls]) => (u.actions[k] ? <span key={k} className={cls} style={{ width: `${(u.actions[k] / u.count) * 100}%` }} /> : null))}
                </div>
                <p className="text-xs text-muted-foreground">{detail}</p>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

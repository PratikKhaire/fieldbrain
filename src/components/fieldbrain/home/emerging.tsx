import Link from "next/link";
import { TrendBadge } from "@/components/shared/badges";
import { Panel } from "@/components/shared/panel";
import { Sparkline } from "@/components/shared/sparkline";
import { emergingClusters } from "@/lib/data";

export function Emerging() {
  const list = emergingClusters(3);
  return (
    <Panel id="emerging" scope="proposed" title="Emerging issues" subtitle="Fastest-growing clusters" expandHref={list[0] ? `/fieldbrain/clusters/${list[0].id}` : undefined} expandLabel="Open fastest-growing cluster">
      <ul className="grid gap-3 md:grid-cols-3">
        {list.map((c) => (
          <li key={c.id} className="flex flex-col gap-2 rounded-2xl bg-surface/60 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 text-sm font-medium">{c.name}</p>
              <TrendBadge pct={c.trendPct} className="text-sm" />
            </div>
            <div className="flex items-center justify-between gap-2">
              <Sparkline data={c.monthlyCounts} rising={c.trendPct > 0} label={`${c.name}: monthly findings, ${c.trendPct > 0 ? "rising" : "falling"}`} />
              <Link href={`/fieldbrain/clusters/${c.id}`} className="rounded-full bg-card px-3 py-1 text-xs font-medium hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                View cluster<span className="sr-only">: {c.name}</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

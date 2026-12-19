import Link from "next/link";
import { TrendBadge } from "@/components/shared/badges";
import { Sparkline } from "@/components/shared/sparkline";
import { emergingClusters } from "@/lib/data";

export function Emerging() {
  const list = emergingClusters(3);
  return (
    <section aria-labelledby="emerging-title" className="rounded-xl border bg-card p-4">
      <h2 id="emerging-title" className="text-lg font-semibold">Emerging issues</h2>
      <p className="mb-2 text-sm text-muted-foreground">Fastest-growing clusters</p>
      <ul className="divide-y">
        {list.map((c) => (
          <li key={c.id} className="py-3">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 text-sm font-medium">{c.name}</p>
              <TrendBadge pct={c.trendPct} className="text-sm" />
            </div>
            <div className="mt-1 flex items-center justify-between gap-2">
              <Sparkline data={c.monthlyCounts} rising={c.trendPct > 0} label={`${c.name}: monthly findings, ${c.trendPct > 0 ? "rising" : "falling"}`} />
              <Link href={`/fieldbrain/clusters/${c.id}`} className="text-sm text-brand hover:underline">View cluster<span className="sr-only">: {c.name}</span></Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

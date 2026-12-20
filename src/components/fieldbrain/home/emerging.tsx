import Link from "next/link";
import { TrendBadge } from "@/components/shared/badges";
import { ActionDialog } from "@/components/shared/action-dialog";
import { Panel } from "@/components/shared/panel";
import { Sparkline } from "@/components/shared/sparkline";
import { emergingClusters } from "@/lib/data";
import { formatNumber } from "@/lib/format";
import type { Finding, Role } from "@/types";

export function Emerging({ list, role }: { list: Finding[]; role: Role }) {
  const top = emergingClusters(3);
  return (
    <Panel id="emerging" title="Emerging issues" subtitle="Fastest-growing clusters, last 3 months vs the 3 before">
      <ul className="grid gap-3 md:grid-cols-3">
        {top.map((c) => {
          const count = list.filter((f) => f.clusterId === c.id).length;
          return (
            <li key={c.id} className="flex flex-col gap-3 rounded-lg border bg-background p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 text-sm font-medium">{c.name}</p>
                <TrendBadge pct={c.trendPct} className="text-sm" />
              </div>
              <div className="flex items-end justify-between gap-2">
                <p className="text-sm text-muted-foreground"><span className="text-xl font-semibold text-foreground tabular-nums">{formatNumber(count)}</span> findings</p>
                <Sparkline data={c.monthlyCounts} rising={c.trendPct > 0} label={`${c.name}: monthly findings, ${c.trendPct > 0 ? "rising" : "falling"}`} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/fieldbrain/clusters/${c.id}`} className="text-sm font-medium text-brand hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  View cluster<span className="sr-only">: {c.name}</span>
                </Link>
                {role === "technician" ? null : role === "engineering" ? (
                  <ActionDialog kind="engineering_flag" clusterId={c.id} title="Flag for design review" className="ml-auto">Flag for design review</ActionDialog>
                ) : (
                  <ActionDialog kind="sales_task" clusterId={c.id} className="ml-auto">Create sales task</ActionDialog>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

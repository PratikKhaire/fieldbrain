import { Wrench } from "lucide-react";
import { IconCircle, Panel } from "@/components/shared/panel";
import { FixStepsList } from "@/components/fieldbrain/cluster/fix-steps";
import { findingsOfCluster, getCluster, getPart, partShares } from "@/lib/data";

export function FixCard({ clusterId }: { clusterId: string }) {
  const c = getCluster(clusterId);
  if (!c || !c.fixSteps.length) return null;
  const clusterFindings = findingsOfCluster(c.id);
  const shares = new Map(partShares(clusterFindings).map((p) => [p.part.id, p]));
  return (
    <Panel
      scope="today"
      id="fix"
      title={<span className="flex items-center gap-2.5"><IconCircle className="size-8"><Wrench /></IconCircle>How to fix it: {c.name}</span>}
      subtitle="From the top matching problem. For technicians preparing a visit."
      expandHref={`/fieldbrain/clusters/${c.id}`}
      expandLabel={`Open cluster ${c.name}`}
      bodyClassName="grid gap-5 md:grid-cols-[3fr_2fr]"
    >
      <FixStepsList steps={c.fixSteps} />
      {c.partIds.length ? (
        <div className="rounded-2xl bg-surface p-4">
          <h3 className="text-[15px] font-medium tracking-tight">Parts usually needed</h3>
          <ul className="mt-2 space-y-2.5 text-sm">
            {c.partIds.map((id) => {
              const part = getPart(id);
              if (!part) return null;
              const s = shares.get(id);
              return (
                <li key={id} className="min-w-0">
                  <p className="font-medium">{part.name}</p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-mono">{part.sku}</span>
                    {" · "}
                    {s ? `used ${s.uses} ${s.uses === 1 ? "time" : "times"} in these reports · ${s.pct}% of parts used` : "not used yet in these reports"}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </Panel>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Panel } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { SourceSentence } from "@/components/shared/source-sentence";
import { UNCLASSIFIED, type ResultGroup } from "@/lib/search";

const PREVIEW = 5;

function Group({ group, highlight }: { group: ResultGroup; highlight: string[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? group.results : group.results.slice(0, PREVIEW);
  return (
    <Panel id={`grp-${group.clusterId}`} title={<>{group.name} <span className="text-sm font-normal text-muted-foreground tabular-nums">({group.results.length} findings)</span></>}
      actions={group.clusterId !== UNCLASSIFIED ? (
        <Link href={`/fieldbrain/clusters/${group.clusterId}`} className="text-sm font-medium text-brand underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          Open cluster<span className="sr-only"> {group.name}</span>
        </Link>
      ) : undefined}>
      <ul>
        {shown.map((r) => (
          <SourceSentence key={r.finding.id} finding={r.finding} highlight={highlight.length ? highlight : r.terms} />
        ))}
      </ul>
      {group.results.length > PREVIEW ? (
        <Button variant="ghost" size="sm" className="mt-1" onClick={() => setAll((v) => !v)} aria-expanded={all}>
          {all ? "Show fewer" : `Show all ${group.results.length}`}
        </Button>
      ) : null}
    </Panel>
  );
}

export function ResultGroups({ groups, highlight }: { groups: ResultGroup[]; highlight: string[] }) {
  return (
    <div className="space-y-3">
      {groups.map((g) => (
        <Group key={g.clusterId} group={g} highlight={highlight} />
      ))}
    </div>
  );
}

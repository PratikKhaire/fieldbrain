"use client";

import { useState } from "react";
import { Panel } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { SourceSentence } from "@/components/shared/source-sentence";
import { UNCLASSIFIED, type ResultGroup } from "@/lib/search";

const PREVIEW = 5;

function Group({ group, highlight, showMatch }: { group: ResultGroup; highlight: string[]; showMatch: boolean }) {
  const [all, setAll] = useState(false);
  const shown = all ? group.results : group.results.slice(0, PREVIEW);
  return (
    <Panel id={`grp-${group.clusterId}`} title={<>{group.name} <span className="text-sm font-normal text-muted-foreground">({group.results.length})</span></>}
      expandHref={group.clusterId !== UNCLASSIFIED ? `/fieldbrain/clusters/${group.clusterId}` : undefined} expandLabel={`Open cluster ${group.name}`}>
      <ul>
        {shown.map((r) => (
          <SourceSentence key={r.finding.id} finding={r.finding} highlight={highlight.length ? highlight : r.terms} match={showMatch ? r.match : undefined} />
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

export function ResultGroups({ groups, highlight, showMatch = false }: { groups: ResultGroup[]; highlight: string[]; showMatch?: boolean }) {
  return (
    <div className="space-y-3">
      {groups.map((g) => (
        <Group key={g.clusterId} group={g} highlight={highlight} showMatch={showMatch} />
      ))}
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SourceSentence } from "@/components/shared/source-sentence";
import { UNCLASSIFIED, type ResultGroup } from "@/lib/search";

const PREVIEW = 5;

function Group({ group, highlight }: { group: ResultGroup; highlight: string[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? group.results : group.results.slice(0, PREVIEW);
  return (
    <section aria-labelledby={`grp-${group.clusterId}`} className="rounded-xl border bg-card p-4">
      <header className="flex items-center justify-between gap-2">
        <h2 id={`grp-${group.clusterId}`} className="text-lg font-semibold">
          {group.name} <span className="text-sm font-normal text-muted-foreground">({group.results.length})</span>
        </h2>
        {group.clusterId !== UNCLASSIFIED ? (
          <Link href={`/fieldbrain/clusters/${group.clusterId}`} className="text-sm text-brand underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            Open cluster →
          </Link>
        ) : null}
      </header>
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
    </section>
  );
}

export function ResultGroups({ groups, highlight }: { groups: ResultGroup[]; highlight: string[] }) {
  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <Group key={g.clusterId} group={g} highlight={highlight} />
      ))}
    </div>
  );
}

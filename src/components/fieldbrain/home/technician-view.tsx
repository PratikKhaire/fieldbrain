"use client";

import Link from "next/link";
import { TrendBadge } from "@/components/shared/badges";
import { SourceSentence } from "@/components/shared/source-sentence";
import { Button } from "@/components/ui/button";
import { clustersForUpcomingModels, seniorFindings } from "@/lib/data";
import { Section } from "./section";
import { spans } from "./selectors";

/** Technician view is about the technician's own jobs, so it ignores the findings filters. */
export function TechnicianView({ focus, promo }: { focus: string | null; promo: boolean }) {
  const issues = clustersForUpcomingModels();
  const seniors = seniorFindings(5);
  const sp = spans(promo);
  return (
    <>
      <Section id="upcoming" scope="proposed" className={sp.wide} title="Issues to expect this week" subtitle="Problem clusters on the models of your next jobs" focusKeys={["clusters"]} focus={focus} expandHref="/jobs/job-1" expandLabel="Open next job">
        <ul className="divide-y text-sm">
          {issues.map((i) => (
            <li key={i.cluster.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div className="min-w-0">
                <Link href={`/fieldbrain/clusters/${i.cluster.id}`} className="font-medium hover:underline">{i.cluster.name}</Link>
                <p className="text-xs text-muted-foreground">
                  <Link href={`/fieldbrain/ask?cluster=${i.cluster.id}`} className="tabular-nums hover:underline">{i.count} findings</Link> on {i.models.join(", ")} · <TrendBadge pct={i.cluster.trendPct} />
                </p>
              </div>
              <Button size="sm" variant="outline" className="rounded-full" render={<Link href="/jobs/job-1" />}>Open next job</Button>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="seniors" scope="proposed" className={sp.main} title="Learn from seniors" subtitle="Five well-written recent findings from senior technicians" focusKeys={["findings", "reports"]} focus={focus}>
        <ul>
          {seniors.map((s) => <SourceSentence key={s.finding.id} finding={s.finding} highlight={[]} />)}
        </ul>
      </Section>
    </>
  );
}

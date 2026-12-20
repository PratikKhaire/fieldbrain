import Link from "next/link";
import { TrendBadge } from "@/components/shared/badges";
import { SourceSentence } from "@/components/shared/source-sentence";
import { Button } from "@/components/ui/button";
import { clusters, findingsOfCluster, getAsset, getJob, seniorFindings, upcomingJobs } from "@/lib/data";
import { Section } from "./section";

export function TechnicianView({ focus }: { focus: string | null }) {
  const job = getJob("job-1") ?? upcomingJobs()[0];
  const model = (job && getAsset(job.assetId)?.model) ?? "NA-350";
  const issues = clusters
    .map((cluster) => ({ cluster, count: findingsOfCluster(cluster.id).filter((f) => getAsset(f.assetId)?.model === model).length }))
    .filter((x) => x.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  const seniors = seniorFindings(5);
  return (
    <>
      <Section id="upcoming" title="Issues to expect this week" subtitle={`Top problem clusters on ${model}, the model of your next job`} focusKeys={["clusters", "findings"]} focus={focus}>
        <ul className="divide-y text-sm">
          {issues.map((i) => (
            <li key={i.cluster.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <Link href={`/fieldbrain/clusters/${i.cluster.id}`} className="font-medium hover:underline">{i.cluster.name}</Link>
              <span className="flex items-center gap-3 text-muted-foreground">
                <span className="tabular-nums">{i.count} findings on {model}</span>
                <TrendBadge pct={i.cluster.trendPct} />
              </span>
            </li>
          ))}
        </ul>
        {job ? <Button className="mt-4" render={<Link href={`/jobs/${job.id}`} />}>Open next job</Button> : null}
      </Section>
      <Section id="seniors" title="Learn from seniors" subtitle="Five well-written recent findings from senior technicians" focusKeys={["reports"]} focus={focus}>
        <ul>
          {seniors.map((s) => <SourceSentence key={s.finding.id} finding={s.finding} highlight={[]} />)}
        </ul>
      </Section>
    </>
  );
}

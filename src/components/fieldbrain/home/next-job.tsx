import { Panel } from "@/components/shared/panel";
import type { NextJob } from "./selectors";

/** Date and time as plain text: ops tools don't tick seconds. */
export function NextJobPanel({ job }: { job: NextJob }) {
  return (
    <Panel id="next-job" title="Next job" expandHref={job.href} expandLabel="Open next job card">
      <p className="text-[32px] leading-none font-medium tracking-tight tabular-nums">Tomorrow {job.hhmm}</p>
      <p className="mt-3 text-xs text-muted-foreground">{job.line}</p>
    </Panel>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Panel } from "@/components/shared/panel";
import type { NextJob } from "./selectors";

const pad = (n: number) => String(n).padStart(2, "0");

/** Seconds until tomorrow at the job's time-of-day, from the real clock. */
function secondsLeft(h: number, m: number) {
  const now = new Date();
  const t = new Date(now);
  t.setDate(t.getDate() + 1);
  t.setHours(h, m, 0, 0);
  return Math.max(0, Math.floor((t.getTime() - now.getTime()) / 1000));
}

/** Live HH:MM:SS countdown. Rendered as dashes until mounted (no hydration mismatch); paused while the tab is hidden. */
export function NextJobCountdown({ job }: { job: NextJob }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const tick = () => setLeft(secondsLeft(job.hour, job.minute));
    const start = () => { tick(); timer = setInterval(tick, 1000); };
    const stop = () => { if (timer) clearInterval(timer); timer = undefined; };
    const onVis = () => { stop(); if (document.visibilityState === "visible") start(); };
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => { stop(); document.removeEventListener("visibilitychange", onVis); };
  }, [job.hour, job.minute]);

  const text = left === null ? "--:--:--" : `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
  return (
    <Panel id="next-job" title="Next job in" expandHref={job.href} expandLabel="Open next job card">
      <p aria-hidden className="text-[44px] leading-none font-medium tracking-tight tabular-nums">{text}</p>
      <p className="sr-only">Next job starts tomorrow at {job.hhmm}.</p>
      <p className="mt-3 text-xs text-muted-foreground">{job.line}</p>
      <p className="mt-0.5 text-xs text-muted-foreground">Tomorrow {job.hhmm}</p>
    </Panel>
  );
}

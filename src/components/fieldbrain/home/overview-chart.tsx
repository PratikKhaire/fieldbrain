"use client";

import { Area, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { HighlightPill } from "@/components/shared/panel";
import { formatMonthLong } from "@/lib/format";
import type { OverviewPoint } from "./selectors";

function PeakLabel({ viewBox, text }: { viewBox?: { x?: number; y?: number }; text: string }) {
  const x = viewBox?.x ?? 0;
  const w = text.length * 7 + 20;
  return (
    <g>
      <rect x={x - w / 2} y={0} width={w} height={24} rx={8} fill="var(--highlight)" />
      <text x={x} y={16} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--highlight-foreground)">{text}</text>
    </g>
  );
}

/** Black smooth line (findings) over a grey mountain (reports); the peak month gets a dashed guide and a yellow pill. */
export function OverviewChart({ data, peak, summary }: { data: OverviewPoint[]; peak: OverviewPoint | null; summary: string }) {
  return (
    <div role="img" aria-label={summary} className="h-[200px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 32, right: 12, left: 12, bottom: 0 }}>
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} minTickGap={6} />
          <Tooltip
            cursor={false}
            content={({ active, payload }) => {
              const p = active ? (payload?.[0]?.payload as OverviewPoint | undefined) : undefined;
              return p ? <HighlightPill>{formatMonthLong(p.month)}: {p.findings} findings · {p.reports} reports</HighlightPill> : null;
            }}
          />
          <Area type="monotone" dataKey="reports" name="Reports" stroke="none" fill="var(--chart-area)" isAnimationActive={false} activeDot={false} />
          {peak ? <ReferenceLine x={peak.label} stroke="var(--foreground)" strokeDasharray="4 4" strokeOpacity={0.5} label={<PeakLabel text={String(peak.findings)} />} /> : null}
          <Line type="monotone" dataKey="findings" name="Findings" stroke="var(--foreground)" strokeWidth={1.5} dot={{ r: 3.5, fill: "var(--foreground)", stroke: "none" }} activeDot={{ r: 5 }} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

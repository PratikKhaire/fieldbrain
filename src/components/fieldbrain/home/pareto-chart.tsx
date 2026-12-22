"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ParetoBar } from "./selectors";

const ROW = 30;

/** Horizontal Pareto bars: high-severity part in red, the rest black (top component yellow), label = total · high. */
export function ParetoChart({ data, summary }: { data: ParetoBar[]; summary: string }) {
  const rows = data.map((d) => ({ ...d, label: d.high ? `${d.count} · ${d.high} high` : `${d.count}` }));
  return (
    <div role="img" aria-label={summary} style={{ height: Math.max(120, rows.length * ROW + 8) }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 76, top: 0, bottom: 0 }} barCategoryGap={7}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={104} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} interval={0} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: "var(--surface)" }}
            contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }}
            labelFormatter={(label, payload) => {
              const p = payload?.[0]?.payload as ParetoBar | undefined;
              return p && !p.other ? `${label} · cumulative ${p.cumulativePct}%` : String(label);
            }}
          />
          <Bar dataKey="high" name="High severity" stackId="a" fill="var(--cat-high)" isAnimationActive={false} />
          <Bar dataKey="rest" name="Other severities" stackId="a" isAnimationActive={false} radius={[0, 6, 6, 0]}>
            {rows.map((d, i) => <Cell key={d.name} fill={d.other ? "var(--muted-foreground)" : i === 0 ? "var(--highlight)" : "var(--foreground)"} />)}
            <LabelList dataKey="label" position="right" style={{ fontSize: 11, fill: "var(--foreground)", fontVariantNumeric: "tabular-nums" }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";

import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface BarSeries { key: string; label: string; color: string }

/** Horizontal bar chart (no grid, rounded bars) with a fixed height and a text summary for assistive tech. */
export function HBarChart({ data, series, summary, rowHeight = 32 }: {
  data: Record<string, string | number>[]; series: BarSeries[]; summary: string; rowHeight?: number;
}) {
  const height = Math.max(120, data.length * rowHeight + (series.length > 1 ? 48 : 16));
  return (
    <div role="img" aria-label={summary} style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 8, top: 0, bottom: 0 }} barCategoryGap={8}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} interval={0} axisLine={false} tickLine={false} />
          <Tooltip cursor={{ fill: "var(--surface)" }} contentStyle={{ borderRadius: 12, border: "none", fontSize: 12 }} />
          {series.length > 1 ? <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} /> : null}
          {series.map((s, i) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} stackId="a" fill={s.color} isAnimationActive={false} radius={series.length === 1 || i === series.length - 1 ? [0, 6, 6, 0] : 0} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

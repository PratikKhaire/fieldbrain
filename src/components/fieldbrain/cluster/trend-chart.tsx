"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { formatMonth, formatMonthLong } from "@/lib/format";
import { emergingSince } from "./helpers";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/** Monthly findings line chart with the last 3 months shaded; optional stacked-by-customer view. */
export function TrendChart({ name, monthly, byCustomer }: {
  name: string;
  monthly: { month: string; count: number }[];
  byCustomer?: { rows: Record<string, string | number>[]; keys: string[] };
}) {
  const [split, setSplit] = useState(false);
  const first = monthly[0];
  const last = monthly[monthly.length - 1];
  const since = emergingSince(monthly);
  const shadeFrom = monthly[monthly.length - 3].month;
  const label = `${name} findings ${last.count >= first.count ? "rose" : "fell"} from ${first.count} in ${formatMonthLong(first.month)} to ${last.count} in ${formatMonthLong(last.month)}${split ? ", shown stacked by customer" : ""}`;
  const axis = { stroke: "var(--muted-foreground)", fontSize: 12 };
  const common = { margin: { top: 16, right: 16, left: -16, bottom: 0 } };
  const parts = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
      <XAxis dataKey="month" tickFormatter={formatMonth} tick={axis} tickLine={false} />
      <YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
      <ReferenceArea x1={shadeFrom} x2={last.month} fill="var(--risk-high)" fillOpacity={0.08} ifOverflow="visible" />
      {since ? <ReferenceLine x={since} stroke="var(--risk-high)" strokeDasharray="4 4" label={{ value: `Emerging since ${formatMonth(since)}`, position: "insideTopLeft", fill: "var(--risk-high)", fontSize: 12 }} /> : null}
    </>
  );
  const tip = <Tooltip labelFormatter={(m) => formatMonthLong(String(m))} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />;

  return (
    <section aria-labelledby="trend-h" className="rounded-xl border bg-card p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 id="trend-h" className="text-lg font-semibold">Findings per month</h2>
        {byCustomer ? (
          <div role="group" aria-label="Chart view" className="flex gap-1">
            <Button size="sm" variant={split ? "outline" : "default"} aria-pressed={!split} onClick={() => setSplit(false)}>All customers</Button>
            <Button size="sm" variant={split ? "default" : "outline"} aria-pressed={split} onClick={() => setSplit(true)}>Split by customer</Button>
          </div>
        ) : null}
      </div>
      {since ? <p className="mb-1 text-sm text-muted-foreground">Emerging since {formatMonth(since)}. Shaded band: last 3 months.</p> : <p className="mb-1 text-sm text-muted-foreground">Shaded band: last 3 months.</p>}
      <div role="img" aria-label={label} className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {split && byCustomer ? (
            <BarChart data={byCustomer.rows} {...common}>
              {parts}{tip}
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {byCustomer.keys.map((k, i) => <Bar key={k} dataKey={k} stackId="c" fill={COLORS[i % COLORS.length]} isAnimationActive={false} />)}
            </BarChart>
          ) : (
            <LineChart data={monthly} {...common}>
              {parts}{tip}
              <Line type="monotone" dataKey="count" name="Findings" stroke="var(--brand)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

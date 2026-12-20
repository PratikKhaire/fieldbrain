"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ComposedChart, Legend, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Panel } from "@/components/shared/panel";
import { formatMonth, formatMonthLong } from "@/lib/format";
import { cn } from "@/lib/utils";
import { emergingSince } from "./helpers";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--muted-foreground)"];

function Seg({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("h-7 rounded-md px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", on ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:text-foreground")}>
      {children}
    </button>
  );
}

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
  const axis = { fill: "var(--muted-foreground)", fontSize: 12 };
  const common = { margin: { top: 24, right: 12, left: 0, bottom: 0 } };
  const parts = (
    <>
      <XAxis dataKey="month" tickFormatter={formatMonth} tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" />
      <YAxis width={32} tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
      <CartesianGrid vertical={false} stroke="var(--border)" />
      <ReferenceArea x1={shadeFrom} x2={last.month} fill="var(--brand)" fillOpacity={0.08} ifOverflow="visible" />
      {since ? (
        <ReferenceLine x={since} stroke="var(--muted-foreground)" strokeDasharray="4 4" ifOverflow="visible"
          label={{ value: `Emerging since ${formatMonth(since)}`, position: "insideTopRight", fill: "var(--muted-foreground)", fontSize: 12 }} />
      ) : null}
    </>
  );
  const tip = <Tooltip labelFormatter={(m) => formatMonthLong(String(m))} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "4 4" }}
    contentStyle={{ background: "var(--card)", color: "var(--foreground)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />;

  return (
    <Panel id="trend" title="Findings per month"
      subtitle="Findings per month. Tinted band: last 3 months."
      actions={byCustomer ? (
        <div role="group" aria-label="Chart view" className="flex gap-1 rounded-lg border p-0.5">
          <Seg on={!split} onClick={() => setSplit(false)}>All customers</Seg>
          <Seg on={split} onClick={() => setSplit(true)}>Split by customer</Seg>
        </div>
      ) : null}>
      <div role="img" aria-label={label} className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {split && byCustomer ? (
            <BarChart data={byCustomer.rows} {...common}>
              {parts}{tip}
              <Legend wrapperStyle={{ fontSize: 12 }} iconType="square" iconSize={8} />
              {byCustomer.keys.map((k, i) => <Bar key={k} dataKey={k} stackId="c" fill={COLORS[i % COLORS.length]} isAnimationActive={false} />)}
            </BarChart>
          ) : (
            <ComposedChart data={monthly} {...common}>
              {parts}{tip}
              <Line type="monotone" dataKey="count" name="Findings" stroke="var(--brand)" strokeWidth={2} dot={{ r: 3, fill: "var(--brand)", stroke: "var(--brand)" }} activeDot={{ r: 5 }} isAnimationActive={false} />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

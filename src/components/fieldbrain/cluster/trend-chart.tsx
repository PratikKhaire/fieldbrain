"use client";

import { useState } from "react";
import { Area, Bar, BarChart, ComposedChart, Legend, Line, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { HighlightPill, Panel } from "@/components/shared/panel";
import { formatMonth, formatMonthLong } from "@/lib/format";
import { cn } from "@/lib/utils";
import { emergingSince } from "./helpers";

const COLORS = ["var(--foreground)", "var(--chart-1)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function Seg({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("h-8 rounded-full px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", on ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>
      {children}
    </button>
  );
}

/** Monthly findings: black line + dots over a grey area, last 3 months banded; optional stacked-by-customer bars. */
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
  const common = { margin: { top: 36, right: 16, left: 16, bottom: 0 } };
  const parts = (
    <>
      <XAxis dataKey="month" tickFormatter={formatMonth} tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" />
      <ReferenceArea x1={shadeFrom} x2={last.month} fill="var(--highlight)" fillOpacity={0.18} ifOverflow="visible" />
      {since ? (
        <ReferenceLine x={since} stroke="var(--foreground)" strokeDasharray="4 4" ifOverflow="visible"
          label={({ viewBox }: { viewBox?: { x?: number; y?: number } }) => (
            <foreignObject x={(viewBox?.x ?? 0) - 70} y={(viewBox?.y ?? 0) - 32} width={140} height={28}>
              <div style={{ display: "flex", justifyContent: "center" }}><HighlightPill className="whitespace-nowrap">Emerging since {formatMonth(since)}</HighlightPill></div>
            </foreignObject>
          )} />
      ) : null}
    </>
  );
  const tip = <Tooltip labelFormatter={(m) => formatMonthLong(String(m))} cursor={{ stroke: "var(--foreground)", strokeDasharray: "4 4" }}
    contentStyle={{ background: "var(--highlight)", color: "var(--highlight-foreground)", border: 0, borderRadius: 8, fontSize: 12, fontWeight: 600 }} />;

  return (
    <Panel id="trend" title="Findings per month"
      subtitle={since ? `Emerging since ${formatMonth(since)}. Tinted band: last 3 months.` : "Tinted band: last 3 months."}
      actions={byCustomer ? (
        <div role="group" aria-label="Chart view" className="flex gap-1 rounded-full bg-surface p-1">
          <Seg on={!split} onClick={() => setSplit(false)}>All customers</Seg>
          <Seg on={split} onClick={() => setSplit(true)}>Split by customer</Seg>
        </div>
      ) : null}>
      <div role="img" aria-label={label} className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {split && byCustomer ? (
            <BarChart data={byCustomer.rows} {...common}>
              {parts}{tip}
              <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
              {byCustomer.keys.map((k, i) => <Bar key={k} dataKey={k} stackId="c" fill={COLORS[i % COLORS.length]} isAnimationActive={false} />)}
            </BarChart>
          ) : (
            <ComposedChart data={monthly} {...common}>
              {parts}{tip}
              <Area type="monotone" dataKey="count" name="Findings" tooltipType="none" fill="var(--chart-area)" stroke="none" isAnimationActive={false} />
              <Line type="monotone" dataKey="count" name="Findings" stroke="var(--foreground)" strokeWidth={1.5} dot={{ r: 3.5, fill: "var(--foreground)", stroke: "var(--foreground)" }} activeDot={{ r: 5, fill: "var(--highlight)", stroke: "var(--foreground)" }} isAnimationActive={false} />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}

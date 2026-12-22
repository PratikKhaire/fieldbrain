"use client";

import Link from "next/link";
import { ActionDialog } from "@/components/shared/action-dialog";
import { RiskScorePill } from "@/components/shared/risk-score-pill";
import { customerRiskRows } from "@/lib/data";
import type { Finding } from "@/types";
import { cn } from "@/lib/utils";
import { RBody, RHead, RRow, RTable, RTd, RTh } from "./responsive-table";
import { Section } from "./section";

const linkCls = "font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** All customers ranked by Industrility's risk score; top cluster follows the active filters. */
export function RiskLeaderboard({ list, focus, className }: { list: Finding[]; focus: string | null; className?: string }) {
  const rows = customerRiskRows(list);
  return (
    <Section id="risk-table" scope="today" title="Customer risk leaderboard" subtitle="Risk score = problems + 2 × high-severity problems + customer factors" focusKeys={["risk"]} focus={focus} className={cn("md:col-span-2 lg:col-span-4", className)}>
      <RTable caption={`All ${rows.length} customers ranked by risk score`}>
        <RHead>
          <RTh>Rank</RTh><RTh>Customer</RTh><RTh>Problems</RTh><RTh>High severity</RTh><RTh>Customer factors</RTh><RTh>Risk score</RTh><RTh>Top cluster</RTh><RTh><span className="sr-only">Action</span></RTh>
        </RHead>
        <RBody>
          {rows.map((r, i) => {
            const b = r.breakdown;
            return (
              <RRow key={r.customer.id}>
                <RTd label="Rank">
                  <span className={cn("inline-grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums", i === 0 ? "bg-highlight text-highlight-foreground" : "bg-surface")}>{i + 1}</span>
                </RTd>
                <RTd label="Customer"><span className="font-medium">{r.customer.name}</span> <span className="text-xs text-muted-foreground">{r.customer.city}</span></RTd>
                <RTd label="Problems"><span className="tabular-nums">{b.problems + b.safetyFloor}</span></RTd>
                <RTd label="High severity">
                  <span className="tabular-nums">{b.highSeverity + b.safetyFloor}</span>
                  {b.safetyFloor ? <span className="ml-1 text-xs text-muted-foreground">(incl. {b.safetyFloor} safety floor)</span> : null}
                </RTd>
                <RTd label="Customer factors">
                  <span className="inline-flex items-center gap-1.5 tabular-nums"><span aria-hidden className="size-2 rounded-full bg-cat-customer" />{b.customerFactors}</span>
                </RTd>
                <RTd label="Risk score"><RiskScorePill score={r.score} breakdown={b} /></RTd>
                <RTd label="Top cluster">{r.topCluster ? <Link href={`/fieldbrain/clusters/${r.topCluster.id}`} className={linkCls}>{r.topCluster.name}</Link> : "—"}</RTd>
                <RTd label="Action">
                  {r.topCluster ? <ActionDialog kind="sales_task" clusterId={r.topCluster.id} customerId={r.customer.id} title="Assign owner" className="rounded-full">Assign owner</ActionDialog> : "—"}
                </RTd>
              </RRow>
            );
          })}
        </RBody>
      </RTable>
    </Section>
  );
}

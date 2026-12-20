"use client";

import Link from "next/link";
import { ArrowDown, ArrowUp } from "lucide-react";
import { SeverityMixBar, TrendBadge } from "@/components/shared/badges";
import { RiskScorePill } from "@/components/shared/risk-score-pill";
import { ActionDialog } from "@/components/shared/action-dialog";
import { clusters, clusterSummaries, RISK_THRESHOLD } from "@/lib/data";
import type { Finding } from "@/types";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { CreditTable } from "./credit-table";
import { RBody, RHead, RRow, RTable, RTd, RTh } from "./responsive-table";
import { Section } from "./section";
import { atRiskRows } from "./selectors";

export type SortKey = "trend" | "findings";
export type SortDir = "asc" | "desc";

function SortHeader({ label, k, sort, dir, onSort }: { label: string; k: SortKey; sort: SortKey; dir: SortDir; onSort: (k: SortKey) => void }) {
  const active = sort === k;
  const Icon = dir === "desc" ? ArrowDown : ArrowUp;
  return (
    <RTh sort={active ? (dir === "desc" ? "descending" : "ascending") : "none"}>
      <button type="button" onClick={() => onSort(k)} className={cn("inline-flex items-center gap-1 rounded font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", active && "text-foreground")} aria-label={`Sort by ${label.toLowerCase()}${active ? `, currently ${dir === "desc" ? "descending" : "ascending"}` : ""}`}>
        {label}
        {active ? <Icon aria-hidden className="size-3" /> : null}
      </button>
    </RTh>
  );
}

const linkCls = "font-medium hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function LeaderView({ list, focus, sort, dir, onSort }: { list: Finding[]; focus: string | null; sort: SortKey; dir: SortDir; onSort: (k: SortKey) => void }) {
  const rows = clusterSummaries(list).sort((a, b) => {
    const d = sort === "trend" ? a.trendPct - b.trendPct : a.findings.length - b.findings.length;
    return dir === "desc" ? -d : d;
  });
  const risk = atRiskRows(list);
  return (
    <>
      <Section id="clusters-table" title="Problem clusters" subtitle={`Recurring issues found across service reports (${clusters.length} clusters)`} focusKeys={["findings", "clusters"]} focus={focus}>
        <RTable caption="Problem clusters">
          <RHead>
            <RTh>Cluster</RTh><RTh>Family</RTh>
            <SortHeader label="Findings" k="findings" sort={sort} dir={dir} onSort={onSort} />
            <RTh>Customers affected</RTh>
            <SortHeader label="Trend" k="trend" sort={sort} dir={dir} onSort={onSort} />
            <RTh>Severity</RTh><RTh><span className="sr-only">Action</span></RTh>
          </RHead>
          <RBody>
            {rows.map((s) => (
              <RRow key={s.cluster.id}>
                <RTd label="Cluster"><Link href={`/fieldbrain/clusters/${s.cluster.id}`} className={linkCls}>{s.cluster.name}</Link></RTd>
                <RTd label="Family" className="capitalize">{s.cluster.family}</RTd>
                <RTd label="Findings"><Link href={`/fieldbrain/ask?cluster=${s.cluster.id}`} className="tabular-nums hover:underline">{formatNumber(s.findings.length)}</Link></RTd>
                <RTd label="Customers affected"><span className="tabular-nums">{s.customersAffected}</span></RTd>
                <RTd label="Trend"><TrendBadge pct={s.trendPct} /></RTd>
                <RTd label="Severity"><SeverityMixBar counts={s.severity} /></RTd>
                <RTd label="Action"><ActionDialog kind="engineering_flag" clusterId={s.cluster.id} title="Assign owner">Assign owner</ActionDialog></RTd>
              </RRow>
            ))}
          </RBody>
        </RTable>
      </Section>
      <Section id="risk-table" title="Customers at risk" subtitle={`Risk score ${RISK_THRESHOLD} or higher`} focusKeys={["risk"]} focus={focus}>
        {risk.length === 0 ? <p className="text-sm text-muted-foreground">No customers at risk for these filters.</p> : (
          <RTable caption="Customers at risk">
            <RHead>
              <RTh>Customer</RTh><RTh>City</RTh><RTh>Risk</RTh><RTh>Top cluster</RTh><RTh>Assets affected</RTh><RTh>Owner</RTh><RTh><span className="sr-only">Action</span></RTh>
            </RHead>
            <RBody>
              {risk.map((r) => (
                <RRow key={r.customer.id}>
                  <RTd label="Customer"><span className="font-medium">{r.customer.name}</span></RTd>
                  <RTd label="City">{r.customer.city}</RTd>
                  <RTd label="Risk"><RiskScorePill score={r.score} breakdown={r.breakdown} /></RTd>
                  <RTd label="Top cluster">{r.topCluster ? <Link href={`/fieldbrain/clusters/${r.topCluster.id}`} className={linkCls}>{r.topCluster.name}</Link> : "—"}</RTd>
                  <RTd label="Assets affected">{r.topCluster ? <Link href={`/fieldbrain/ask?cluster=${r.topCluster.id}`} className="tabular-nums hover:underline">{r.assetsAffected}</Link> : <span className="tabular-nums">{r.assetsAffected}</span>}</RTd>
                  <RTd label="Owner">{r.customer.accountOwner}</RTd>
                  <RTd label="Action">
                    {r.topCluster ? <ActionDialog kind="sales_task" clusterId={r.topCluster.id} customerId={r.customer.id} title="Assign owner">Assign owner</ActionDialog> : "—"}
                  </RTd>
                </RRow>
              ))}
            </RBody>
          </RTable>
        )}
      </Section>
      <CreditTable list={list} focus={focus} />
    </>
  );
}

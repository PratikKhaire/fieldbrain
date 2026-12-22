"use client";

import Link from "next/link";
import { ActionDialog } from "@/components/shared/action-dialog";
import { RiskScorePill } from "@/components/shared/risk-score-pill";
import { customerRisk, getCluster, getCustomer, salesOpportunities } from "@/lib/data";
import type { Finding } from "@/types";
import { formatDate, formatEur } from "@/lib/format";
import { useStore } from "@/lib/store";
import { RBody, RHead, RRow, RTable, RTd, RTh } from "./responsive-table";
import { Section } from "./section";
import { spans } from "./selectors";

export function SalesView({ list, focus, promo }: { list: Finding[]; focus: string | null; promo: boolean }) {
  const { state, hydrated } = useStore();
  const opps = salesOpportunities(list).filter((o) => o.assetsAffected > 0);
  const total = opps.reduce((a, o) => a + o.valueEur, 0);
  const tasks = hydrated ? state.actions.filter((a) => a.kind === "sales_task" && a.status === "open") : [];
  const sp = spans(promo);
  return (
    <>
      <Section id="sales-risk" className={sp.wide} title="Customers at risk: likely parts" subtitle={`Estimated value ${formatEur(total)} (quantity × unit price)`} focusKeys={["risk", "findings"]} focus={focus} expandHref="/fieldbrain/ask" expandLabel="Open Ask FieldBrain">
        {opps.length === 0 ? <p className="text-sm text-muted-foreground">No opportunities for these filters.</p> : (
          <RTable caption="Customers at risk with likely parts and estimated value">
            <RHead>
              <RTh>Customer</RTh><RTh>City</RTh><RTh>Risk</RTh><RTh>Top cluster</RTh><RTh>Likely parts</RTh><RTh>Est. value</RTh><RTh><span className="sr-only">Action</span></RTh>
            </RHead>
            <RBody>
              {opps.map((o) => (
                <RRow key={o.customer.id}>
                  <RTd label="Customer"><span className="font-medium">{o.customer.name}</span></RTd>
                  <RTd label="City">{o.customer.city}</RTd>
                  <RTd label="Risk"><RiskScorePill score={o.risk} breakdown={customerRisk(o.customer.id).breakdown} /></RTd>
                  <RTd label="Top cluster"><Link href={`/fieldbrain/clusters/${o.cluster.id}`} className="font-medium hover:underline">{o.cluster.name}</Link></RTd>
                  <RTd label="Likely parts">{o.parts.map((p) => `${p.qty} × ${p.part.name}`).join(", ")}</RTd>
                  <RTd label="Est. value"><span className="font-medium tabular-nums">{formatEur(o.valueEur)}</span></RTd>
                  <RTd label="Action"><ActionDialog kind="sales_task" clusterId={o.cluster.id} customerId={o.customer.id} className="rounded-full">Create sales task</ActionDialog></RTd>
                </RRow>
              ))}
            </RBody>
          </RTable>
        )}
      </Section>
      <Section id="opps" scope="proposed" className={sp.main} title="Open opportunities" subtitle="Sales tasks created from clusters" focusKeys={["clusters"]} focus={focus}>
        {tasks.length === 0 ? <p className="text-sm text-muted-foreground">No open sales tasks yet. Use “Create sales task” above.</p> : (
          <ul className="divide-y text-sm">
            {tasks.map((t) => (
              <li key={t.id} className="py-2">
                <span className="font-medium">{t.customerId ? getCustomer(t.customerId)?.name : "Account"}</span>
                <span className="text-muted-foreground"> · <Link href={`/fieldbrain/clusters/${t.clusterId}`} className="hover:underline">{getCluster(t.clusterId)?.name}</Link> · {t.owner}{t.dueDate ? ` · due ${formatDate(t.dueDate)}` : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

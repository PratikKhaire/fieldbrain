import { technicianCredit } from "@/lib/data";
import { formatEur, formatNumber } from "@/lib/format";
import type { Finding } from "@/types";
import { RBody, RHead, RRow, RTable, RTd, RTh } from "./responsive-table";
import { Section } from "./section";

export function CreditTable({ list, focus }: { list: Finding[]; focus: string | null }) {
  const rows = technicianCredit(list);
  return (
    <Section id="credit" scope="proposed" title="Findings that became orders" subtitle="Per technician: findings whose visit ordered or replaced the cluster’s parts" focusKeys={["reports"]} focus={focus} className="md:col-span-2 lg:col-span-4">
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">No findings for these filters.</p> : (
        <RTable caption="Findings that became orders, per technician">
          <RHead>
            <RTh>Technician</RTh><RTh className="sm:text-right">Findings</RTh><RTh className="sm:text-right">Orders</RTh><RTh className="sm:text-right">Order value</RTh>
          </RHead>
          <RBody>
            {rows.map((r) => (
              <RRow key={r.technician.id}>
                <RTd label="Technician"><span className="font-medium">{r.technician.name}</span></RTd>
                <RTd label="Findings" className="sm:text-right"><span className="tabular-nums">{formatNumber(r.findings)}</span></RTd>
                <RTd label="Orders" className="sm:text-right"><span className="tabular-nums">{formatNumber(r.orders)}</span></RTd>
                <RTd label="Order value" className="sm:text-right"><span className="font-medium tabular-nums">{formatEur(r.valueEur)}</span></RTd>
              </RRow>
            ))}
          </RBody>
        </RTable>
      )}
    </Section>
  );
}

import { Panel } from "@/components/shared/panel";
import { ActionDialog } from "@/components/shared/action-dialog";
import { SeverityBadge } from "@/components/shared/badges";
import { RiskScorePill } from "@/components/shared/risk-score-pill";
import { customerRisk, type ClusterCustomerRow } from "@/lib/data";
import { formatDate } from "@/lib/format";

const th = "px-3 py-2 text-left text-xs font-normal text-muted-foreground";
const td = "flex items-center justify-between gap-3 px-3 py-1.5 text-sm before:text-xs before:text-muted-foreground before:content-[attr(data-label)] sm:table-cell sm:py-2.5 sm:before:content-none";

export function CustomerRiskTable({ rows, clusterId }: { rows: ClusterCustomerRow[]; clusterId: string }) {
  return (
    <Panel id="cust" title="Affected customers">
      <table className="block w-full sm:table">
        <caption className="sr-only">Customers with findings in this cluster</caption>
        <thead className="hidden sm:table-header-group">
          <tr className="border-b border-border">
            <th scope="col" className={th}>Customer</th><th scope="col" className={th}>Assets</th><th scope="col" className={th}>Findings</th>
            <th scope="col" className={th}>Last seen</th><th scope="col" className={th}>Highest severity</th><th scope="col" className={th}>Risk score</th>
            <th scope="col" className={th}><span className="sr-only">Action</span></th>
          </tr>
        </thead>
        <tbody className="block sm:table-row-group">
          {rows.map((r) => {
            const risk = customerRisk(r.customer.id);
            return (
              <tr key={r.customer.id} className="mb-3 block rounded-lg border bg-muted/40 py-1 sm:mb-0 sm:table-row sm:rounded-none sm:border-x-0 sm:border-t-0 sm:bg-transparent sm:py-0">
                <th scope="row" className="block px-3 pt-1.5 text-left text-sm font-medium sm:table-cell sm:py-2.5">{r.customer.name}</th>
                <td data-label="Assets" className={`${td} tabular-nums`}>{r.assets}</td>
                <td data-label="Findings" className={`${td} tabular-nums`}>{r.findings}</td>
                <td data-label="Last seen" className={td}>{formatDate(r.lastSeen)}</td>
                <td data-label="Highest severity" className={td}><SeverityBadge severity={r.highestSeverity} /></td>
                <td data-label="Risk score" className={td}><RiskScorePill score={risk.score} breakdown={risk.breakdown} /></td>
                <td className={`${td} sm:text-right`}>
                  <ActionDialog kind="sales_task" clusterId={clusterId} customerId={r.customer.id}>Create task<span className="sr-only"> for {r.customer.name}</span></ActionDialog>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Panel>
  );
}

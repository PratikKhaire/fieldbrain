import { getAsset, getCustomer, getReport, getTechnician } from "@/lib/data";
import { formatDate } from "@/lib/format";
import type { Finding } from "@/types";
import { SeverityBadge } from "./badges";
import { Highlight } from "./highlight";
import { OpenReportButton } from "./report-sheet";

/** One evidence row: exact sentence with highlights, severity, asset, customer, technician, date, Open report. */
export function SourceSentence({ finding, highlight, showTechnician = true }: { finding: Finding; highlight: string[]; showTechnician?: boolean }) {
  const asset = getAsset(finding.assetId)!;
  const customer = getCustomer(finding.customerId)!;
  const tech = getTechnician(getReport(finding.reportId)!.technicianId)!;
  return (
    <li className="flex flex-col gap-2 border-b py-3 last:border-b-0 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="text-sm">
          “<Highlight text={finding.sentence} terms={highlight} />”
        </p>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <SeverityBadge severity={finding.severity} />
          <span className="font-mono">{asset.serial}</span>
          <span aria-hidden>·</span>
          <span>{customer.name}</span>
          {showTechnician ? (<><span aria-hidden>·</span><span>{tech.name}</span></>) : null}
          <span aria-hidden>·</span>
          <time dateTime={finding.date}>{formatDate(finding.date)}</time>
        </p>
      </div>
      <OpenReportButton reportId={finding.reportId} highlight={finding.sentence} className="shrink-0 self-start" />
    </li>
  );
}

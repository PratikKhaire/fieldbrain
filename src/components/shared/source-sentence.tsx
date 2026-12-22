import { CATEGORY_LABEL, findingCategory, getAsset, getCustomer, getReport, getTechnician } from "@/lib/data";
import { formatDate } from "@/lib/format";
import type { Finding } from "@/types";
import { SeverityBadge } from "./badges";
import { Highlight } from "./highlight";
import { OpenReportButton } from "./report-sheet";

import { cn } from "@/lib/utils";

export const CATEGORY_DOT = { high: "bg-cat-high", medium: "bg-cat-medium", safety: "bg-cat-safety", customer: "bg-cat-customer" } as const;

export function CategoryTag({ category, className }: { category: keyof typeof CATEGORY_DOT; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-foreground", className)}>
      <span aria-hidden className={cn("size-2 rounded-full", CATEGORY_DOT[category])} />
      {CATEGORY_LABEL[category]}
    </span>
  );
}

export function SourceSentence({ finding, highlight, showTechnician = true, match, showCategory = false }: {
  finding: Finding; highlight: string[]; showTechnician?: boolean; match?: number; showCategory?: boolean;
}) {
  const asset = getAsset(finding.assetId)!;
  const customer = getCustomer(finding.customerId)!;
  const tech = getTechnician(getReport(finding.reportId)!.technicianId)!;
  return (
    <li className="flex flex-col gap-2 border-b py-3 last:border-b-0 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1">
        {finding.originalSentence ? (
          <>
            <p className="text-sm" lang={getReport(finding.reportId)!.language}>“{finding.originalSentence}”</p>
            <p className="text-xs text-muted-foreground">
              <span className="mr-1 rounded border px-1 py-px text-[10px] font-medium tracking-wide uppercase">Translated</span>
              <Highlight text={finding.sentence} terms={highlight} />
            </p>
          </>
        ) : (
          <p className="text-sm">
            “<Highlight text={finding.sentence} terms={highlight} />”
          </p>
        )}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {match !== undefined ? (
            <span className="inline-flex h-5 items-center rounded-full bg-highlight px-2 text-xs font-medium text-highlight-foreground tabular-nums">{match}% match</span>
          ) : null}
          <SeverityBadge severity={finding.severity} />
          {showCategory ? <CategoryTag category={findingCategory(finding)} /> : null}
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

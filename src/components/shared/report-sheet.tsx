"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getAsset, getCustomer, getFinding, getPart, getReport, getTechnician } from "@/lib/data";
import { capitalize, formatDate, serviceTypeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SeverityBadge } from "./badges";
import { Highlight } from "./highlight";

function ReportBody({ reportId, highlight }: { reportId: string; highlight?: string }) {
  const report = getReport(reportId);
  if (!report) return <p className="p-4 text-sm text-muted-foreground">Report not found.</p>;
  const asset = getAsset(report.assetId)!;
  const customer = getCustomer(report.customerId)!;
  const tech = getTechnician(report.technicianId)!;
  return (
    <div className="flex flex-col gap-5 overflow-y-auto px-4 pb-6">
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div><dt className="text-xs text-muted-foreground">Customer</dt><dd>{customer.name}, {customer.city}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Asset</dt><dd>{asset.model} · <span className="font-mono">{asset.serial}</span></dd></div>
        <div><dt className="text-xs text-muted-foreground">Technician</dt><dd>{tech.name} <span className="text-muted-foreground">({tech.seniority})</span></dd></div>
        <div><dt className="text-xs text-muted-foreground">Visit</dt><dd>{serviceTypeLabel(report.type)} · {formatDate(report.date)}</dd></div>
      </dl>
      <section aria-labelledby={`notes-${report.id}`}>
        <h3 id={`notes-${report.id}`} className="mb-1 text-sm font-semibold">Technician notes</h3>
        <p className="rounded-lg border bg-muted/40 p-3 text-sm leading-relaxed" lang={report.language}>
          {report.notesEn ? report.notes : <Highlight text={report.notes} terms={highlight ? [highlight] : []} />}
        </p>
        {report.notesEn ? (
          <div className="mt-2 rounded-lg border p-3 text-sm leading-relaxed">
            <p className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Translated from {report.language === "da" ? "Danish" : "Italian"}</p>
            <Highlight text={report.notesEn} terms={highlight ? [highlight] : []} />
          </div>
        ) : null}
      </section>
      <section aria-labelledby={`findings-${report.id}`}>
        <h3 id={`findings-${report.id}`} className="mb-1 text-sm font-semibold">Findings ({report.findingIds.length})</h3>
        {report.findingIds.length ? (
          <ul className="space-y-2 text-sm">
            {report.findingIds.map((id) => {
              const f = getFinding(id)!;
              return (
                <li key={id} className="flex items-start justify-between gap-3">
                  <span>{f.sentence} <span className="text-muted-foreground">· {f.component}</span></span>
                  <SeverityBadge severity={f.severity} />
                </li>
              );
            })}
          </ul>
        ) : <p className="text-sm text-muted-foreground">No findings in this report.</p>}
      </section>
      <section aria-labelledby={`parts-${report.id}`}>
        <h3 id={`parts-${report.id}`} className="mb-1 text-sm font-semibold">Parts used</h3>
        {report.partsUsed.length ? (
          <ul className="space-y-1 text-sm">
            {report.partsUsed.map((p) => {
              const part = getPart(p.partId)!;
              return <li key={p.partId}>{p.qty} × {part.name} <span className="font-mono text-xs text-muted-foreground">{part.sku}</span> · {capitalize(p.action)}</li>;
            })}
          </ul>
        ) : <p className="text-sm text-muted-foreground">No parts used.</p>}
      </section>
    </div>
  );
}

function ReportHeader({ reportId }: { reportId: string }) {
  const report = getReport(reportId);
  return (
    <SheetHeader>
      <SheetTitle>Service report {report ? report.id.toUpperCase() : ""}</SheetTitle>
      <SheetDescription>{report?.summary ?? "Unknown report"}</SheetDescription>
    </SheetHeader>
  );
}

export function ReportSheet({ reportId, open, onClose, highlight }: { reportId: string | null; open: boolean; onClose: () => void; highlight?: string }) {
  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        {reportId ? (<><ReportHeader reportId={reportId} /><ReportBody reportId={reportId} highlight={highlight} /></>) : null}
      </SheetContent>
    </Sheet>
  );
}

// Each button owns its sheet so Esc returns focus to the button that opened it.
export function OpenReportButton({ reportId, highlight, className, label = "Open report" }: { reportId: string; highlight?: string; className?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="outline" size="sm" className={cn(className)} />}>
        <FileText aria-hidden /> {label}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-lg">
        {open ? (<><ReportHeader reportId={reportId} /><ReportBody reportId={reportId} highlight={highlight} /></>) : null}
      </SheetContent>
    </Sheet>
  );
}

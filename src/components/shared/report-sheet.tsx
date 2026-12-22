"use client";

import { ScopeTag } from "@/components/shared/panel";
import { useState, type ReactNode } from "react";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  CATEGORY_LABEL, CUSTOMER_FACTOR_LABEL, SAFETY_LABEL, findingCategory, getAsset, getCluster, getCustomer, getFinding, getPart, getReport, getTechnician,
  notesForReport, type FindingCategory,
} from "@/lib/data";
import { capitalize, formatDate, serviceTypeLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { SeverityBadge } from "./badges";
import { Highlight } from "./highlight";
import type { ServiceReport } from "@/types";

interface Mark { n: number; sentence: string; category: FindingCategory }

const MARK_CLASS: Record<FindingCategory, string> = {
  high: "border-cat-high bg-cat-high/15",
  medium: "border-cat-medium bg-cat-medium/20",
  safety: "border-cat-safety bg-cat-safety/15",
  customer: "border-cat-customer bg-cat-customer/15",
};

function reportMarks(report: ServiceReport): Mark[] {
  const { safety, factors } = notesForReport(report.id);
  const raw = [
    ...report.findingIds.map((id) => { const f = getFinding(id)!; return { sentence: f.sentence, category: findingCategory(f) }; }),
    ...safety.map((n) => ({ sentence: n.sentence, category: "safety" as const })),
    ...factors.map((n) => ({ sentence: n.sentence, category: "customer" as const })),
  ];
  return raw.map((m, i) => ({ ...m, n: i + 1 }));
}

// Splits the notes into plain runs and extracted sentences, in reading order; overlaps keep the first match.
function AnnotatedNotes({ text, marks, highlight }: { text: string; marks: Mark[]; highlight?: string }) {
  const placed = marks
    .map((m) => ({ ...m, start: text.indexOf(m.sentence) }))
    .filter((m) => m.start >= 0)
    .sort((a, b) => a.start - b.start);
  const out: ReactNode[] = [];
  let pos = 0;
  for (const m of placed) {
    if (m.start < pos) continue;
    if (m.start > pos) out.push(<Highlight key={`t${pos}`} text={text.slice(pos, m.start)} terms={highlight ? [highlight] : []} />);
    const selected = highlight === m.sentence;
    out.push(
      <span key={`m${m.n}`} className={cn("rounded-sm border-b-2 px-0.5 box-decoration-clone", MARK_CLASS[m.category], selected && "font-semibold")}>
        <span className="sr-only">{CATEGORY_LABEL[m.category]}{selected ? ", selected" : ""}: </span>
        {m.sentence}
        <sup className="ml-0.5 text-[10px] font-medium text-muted-foreground">{m.n}</sup>
      </span>,
    );
    pos = m.start + m.sentence.length;
  }
  if (pos < text.length) out.push(<Highlight key={`t${pos}`} text={text.slice(pos)} terms={highlight ? [highlight] : []} />);
  return <>{out}</>;
}

function Legend() {
  return (
    <ul aria-label="Highlight colours" className="mb-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {(Object.keys(MARK_CLASS) as FindingCategory[]).map((c) => (
        <li key={c} className="inline-flex items-center gap-1.5">
          <span aria-hidden className={cn("h-3 w-4 rounded-sm border-b-2", MARK_CLASS[c])} />
          {c === "high" ? "High / critical problem" : c === "medium" ? "Medium / low problem" : CATEGORY_LABEL[c]}
        </li>
      ))}
    </ul>
  );
}

function LinkNumber({ n, category }: { n: number; category: FindingCategory }) {
  return (
    <span aria-hidden className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-b-2 text-[10px] font-medium tabular-nums", MARK_CLASS[category])}>{n}</span>
  );
}

function LinkedTo({ report, marks }: { report: ServiceReport; marks: Mark[] }) {
  const { safety, factors } = notesForReport(report.id);
  const nFindings = report.findingIds.length;
  const group = "space-y-2 text-sm";
  const h4 = "mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase";
  return (
    <section aria-labelledby={`linked-${report.id}`} className="space-y-4">
      <h3 id={`linked-${report.id}`} className="text-sm font-semibold">Linked to</h3>
      <div>
        <h4 className={h4}>Problems ({nFindings})</h4>
        {nFindings ? (
          <ul className={group}>
            {report.findingIds.map((id, i) => {
              const f = getFinding(id)!;
              const cluster = f.clusterId ? getCluster(f.clusterId) : undefined;
              return (
                <li key={id} className="flex items-start gap-2.5">
                  <LinkNumber n={marks[i].n} category={marks[i].category} />
                  <div className="min-w-0 flex-1">
                    <p>{f.sentence}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                      <span>{cluster ? cluster.name : "Unclassified"}</span>
                      <span aria-hidden>·</span>
                      <span>{f.component}</span>
                      <SeverityBadge severity={f.severity} />
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <p className="text-sm text-muted-foreground">No problems in this report.</p>}
      </div>
      {safety.length ? (
        <div>
          <h4 className={h4}>Risk &amp; safety notes ({safety.length})</h4>
          <ul className={group}>
            {safety.map((n, i) => (
              <li key={n.id} className="flex items-start gap-2.5">
                <LinkNumber n={nFindings + i + 1} category="safety" />
                <div className="min-w-0 flex-1">
                  <p>{n.sentence}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span>{SAFETY_LABEL[n.kind]}</span>
                    {n.floor ? <span className="inline-flex h-5 items-center rounded-full border border-cat-safety/40 bg-cat-safety/15 px-2 font-medium text-foreground">Safety floor · highest severity</span> : null}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {factors.length ? (
        <div>
          <h4 className={h4}>Customer factors ({factors.length})</h4>
          <ul className={group}>
            {factors.map((n, i) => (
              <li key={n.id} className="flex items-start gap-2.5">
                <LinkNumber n={nFindings + safety.length + i + 1} category="customer" />
                <div className="min-w-0 flex-1">
                  <p>{n.sentence}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{CUSTOMER_FACTOR_LABEL[n.kind]}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function ReportBody({ reportId, highlight }: { reportId: string; highlight?: string }) {
  const report = getReport(reportId);
  if (!report) return <p className="p-4 text-sm text-muted-foreground">Report not found.</p>;
  const asset = getAsset(report.assetId)!;
  const customer = getCustomer(report.customerId)!;
  const tech = getTechnician(report.technicianId)!;
  const marks = reportMarks(report);
  return (
    <div className="flex flex-col gap-5 overflow-y-auto px-4 pb-6">
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div><dt className="text-xs text-muted-foreground">Customer</dt><dd>{customer.name}, {customer.city}</dd></div>
        <div><dt className="text-xs text-muted-foreground">Asset</dt><dd>{asset.model} · <span className="font-mono">{asset.serial}</span></dd></div>
        <div><dt className="text-xs text-muted-foreground">Technician</dt><dd>{tech.name} <span className="text-muted-foreground">({tech.seniority})</span></dd></div>
        <div><dt className="text-xs text-muted-foreground">Visit</dt><dd>{serviceTypeLabel(report.type)} · {formatDate(report.date)}</dd></div>
      </dl>
      <section aria-labelledby={`notes-${report.id}`}>
        <h3 id={`notes-${report.id}`} className="mb-1 text-sm font-semibold">Technician notes<ScopeTag scope="today" className="ml-2" /></h3>
        <Legend />
        {report.notesEn ? (
          <>
            <p className="rounded-lg border bg-muted/40 p-3 text-sm leading-relaxed" lang={report.language}>{report.notes}</p>
            <div className="mt-2 rounded-lg border p-3 text-sm leading-loose">
              <p className="mb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Translated from {report.language === "da" ? "Danish" : "Italian"}</p>
              <AnnotatedNotes text={report.notesEn} marks={marks} highlight={highlight} />
            </div>
          </>
        ) : (
          <p className="rounded-lg border bg-muted/40 p-3 text-sm leading-loose" lang={report.language}>
            <AnnotatedNotes text={report.notes} marks={marks} highlight={highlight} />
          </p>
        )}
      </section>
      <LinkedTo report={report} marks={marks} />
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

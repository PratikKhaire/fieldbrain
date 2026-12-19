"use client";

import { useId, useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { SourceSentence } from "@/components/shared/source-sentence";
import { Button } from "@/components/ui/button";
import { getCustomer, SEVERITIES } from "@/lib/data";
import { SEVERITY_LABEL } from "@/lib/format";
import type { Finding, Severity } from "@/types";

const PAGE = 10;
const sel = "h-9 rounded-lg border border-input bg-background px-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** Evidence list: exact source sentences, filter by customer and severity, 10 per page. */
export function EvidenceList({ findings, terms }: { findings: Finding[]; terms: string[] }) {
  const id = useId();
  const [customer, setCustomer] = useState("all");
  const [severity, setSeverity] = useState<"all" | Severity>("all");
  const [page, setPage] = useState(0);
  const customerIds = useMemo(() => [...new Set(findings.map((f) => f.customerId))], [findings]);
  const rows = useMemo(
    () => findings.filter((f) => (customer === "all" || f.customerId === customer) && (severity === "all" || f.severity === severity)).sort((a, b) => b.date.localeCompare(a.date)),
    [findings, customer, severity],
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const from = cur * PAGE;
  const shown = rows.slice(from, from + PAGE);

  return (
    <section aria-labelledby="ev-h" className="rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="ev-h" className="text-lg font-semibold">Source sentences</h2>
        <div className="flex flex-wrap gap-3">
          <div className="grid gap-1">
            <label htmlFor={`${id}-c`} className="text-xs text-muted-foreground">Customer</label>
            <select id={`${id}-c`} className={sel} value={customer} onChange={(e) => { setCustomer(e.target.value); setPage(0); }}>
              <option value="all">All customers</option>
              {customerIds.map((c) => <option key={c} value={c}>{getCustomer(c)?.name}</option>)}
            </select>
          </div>
          <div className="grid gap-1">
            <label htmlFor={`${id}-s`} className="text-xs text-muted-foreground">Severity</label>
            <select id={`${id}-s`} className={sel} value={severity} onChange={(e) => { setSeverity(e.target.value as "all" | Severity); setPage(0); }}>
              <option value="all">All severities</option>
              {SEVERITIES.map((s) => <option key={s} value={s}>{SEVERITY_LABEL[s]}</option>)}
            </select>
          </div>
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="mt-3"><EmptyState title="No findings match these filters" body="Try another customer or severity." /></div>
      ) : (
        <>
          <ul className="mt-2">{shown.map((f) => <SourceSentence key={f.id} finding={f} highlight={terms} />)}</ul>
          <nav aria-label="Evidence pages" className="mt-3 flex items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground" aria-live="polite">Showing {from + 1}–{from + shown.length} of {rows.length}</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</Button>
              <Button variant="outline" size="sm" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</Button>
            </div>
          </nav>
        </>
      )}
    </section>
  );
}

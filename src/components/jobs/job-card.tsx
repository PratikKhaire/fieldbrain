"use client";

import Link from "next/link";
import { useState } from "react";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { Bot, Check, ClipboardCheck, History, Mic, Play, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { AS_OF, getPart, type JobBrief } from "@/lib/data";
import { formatShortDate, serviceTypeLabel } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { HighlightPill, IconCircle } from "@/components/shared/panel";
import { SeverityBadge } from "@/components/shared/badges";

const VOICE_NOTE = "Coupling shows visible wear, insert cracked";

function whenLabel(iso: string): string {
  const days = differenceInCalendarDays(parseISO(iso), parseISO(AS_OF));
  const day = days === 0 ? "Today" : days === 1 ? "Tomorrow" : format(parseISO(iso), "EEE d MMM");
  return `${day} ${format(parseISO(iso), "HH:mm")}`;
}

/** "Customer reports intermittent vibration." -> "intermittent vibration" */
function noteKeyword(note: string): string {
  return note.replace(/^customer reports\s+/i, "").split(",")[0].replace(/\.$/, "").trim().toLowerCase();
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-[13px] font-medium">{title}</h3>
      {children}
    </section>
  );
}

function AskSheet({ brief, open, onOpenChange }: { brief: JobBrief; open: boolean; onOpenChange: (o: boolean) => void }) {
  const keyword = noteKeyword(brief.job.supervisorNote);
  const model = brief.asset.model;
  const sources = brief.similar;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[85vh] max-w-md overflow-y-auto rounded-t-[28px] bg-card p-4">
        <SheetHeader className="p-0">
          <SheetTitle className="flex items-center gap-2"><Bot aria-hidden className="size-4 text-foreground" /> Ask TwinAgent</SheetTitle>
          <SheetDescription>Pre-filled from the supervisor’s note.</SheetDescription>
        </SheetHeader>
        <p className="rounded-2xl bg-surface p-3 text-sm font-medium">What should I check for {keyword} on {model}?</p>
        <div className="space-y-2 rounded-2xl bg-background p-3 text-sm">
          <p className="text-xs font-medium text-muted-foreground">Sample answer</p>
          {sources.length === 0 ? (
            <p>No similar issues on {model} yet. Start with a general inspection of the unit.</p>
          ) : (
            <>
              <p>On {model}, {keyword} most often traces back to {sources.map((s) => `${s.cluster.name.toLowerCase()} (${s.count} findings)`).join(" and ")}.</p>
              <ul className="list-disc space-y-1 pl-5">
                {sources.map((s) => <li key={s.cluster.id}>{s.cluster.recommendedCheck}</li>)}
              </ul>
              <p className="pt-1 text-xs text-muted-foreground">Sources</p>
              <ul className="space-y-1">
                {sources.map((s) => (
                  <li key={s.cluster.id}>
                    <Link href={`/fieldbrain/clusters/${s.cluster.id}`} className="inline-flex min-h-10 items-center font-medium underline underline-offset-4">{s.cluster.name} · {s.count} findings</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function InspectionStep({ brief }: { brief: JobBrief }) {
  const { state, hydrated, confirmFinding } = useStore();
  const part = getPart("part-coupling-insert");
  const saved = hydrated && !!state.confirmedFindings[brief.job.id];
  const customer = brief.customer.name;
  return (
    <section aria-label="Inspection" className="space-y-3 rounded-[22px] bg-card p-4">
      <h3 className="text-[17px] font-medium tracking-tight">Inspection · voice note</h3>
      <p className="flex items-start gap-2 rounded-2xl bg-surface p-3 text-sm italic">
        <Mic aria-hidden className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> “{VOICE_NOTE}”
      </p>
      <div className="space-y-2 rounded-2xl bg-highlight/35 p-3">
        <p className="flex items-center gap-1 text-xs font-medium"><Sparkles aria-hidden className="size-3.5" /> Confirm finding</p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="text-muted-foreground">Finding</dt><dd>Coupling wear</dd>
          <dt className="text-muted-foreground">Part</dt><dd>{part ? `${part.name} · ${part.sku}` : "Coupling insert"}</dd>
          <dt className="text-muted-foreground">Urgency</dt><dd>Within 4 weeks</dd>
        </dl>
        {saved ? (
          <p role="status" className="flex min-h-10 items-center gap-2 text-sm font-medium text-ok"><Check aria-hidden className="size-4" /> Saved · sales opportunity created for {customer}</p>
        ) : (
          <Button
            className="h-10 w-full rounded-full"
            onClick={() => { confirmFinding(brief.job.id); toast.success(`Finding saved · sales opportunity created for ${customer}`); }}
          >
            <Check aria-hidden /> Confirm
          </Button>
        )}
      </div>
    </section>
  );
}

export function JobCard({ brief }: { brief: JobBrief }) {
  const { state, hydrated, setJobStatus, togglePart } = useStore();
  const [askOpen, setAskOpen] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const { job, asset, customer } = brief;
  const decision = hydrated ? state.acceptedJobs[job.id] : undefined;
  const ticked = hydrated ? (state.tickedParts[job.id] ?? []) : [];
  const decide = (s: "accepted" | "declined") => {
    setJobStatus(job.id, s);
    toast.success(s === "accepted" ? "Job accepted. The supervisor has been notified." : "Job declined. The supervisor has been notified.");
  };
  const pill = decision === "accepted" ? { text: "Accepted", cls: "bg-highlight text-highlight-foreground" } : decision === "declined" ? { text: "Declined", cls: "bg-risk-high/10 text-risk-high" } : { text: "Assigned", cls: "bg-surface text-foreground" };

  return (
    <div className="space-y-3 bg-background p-3">
      <header className="space-y-2 rounded-[22px] bg-card p-5">
        <h1 className="text-[22px] leading-tight font-medium tracking-tight">{serviceTypeLabel(job.type)} · {whenLabel(job.date)}</h1>
        <p className="text-sm">{customer.name}, {customer.city}</p>
        <p className="text-sm text-muted-foreground">Asset {asset.model} · serial {asset.serial}</p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className={cn("inline-flex h-7 items-center rounded-full px-3 text-xs font-semibold", pill.cls)}>{pill.text}</span>
          {!decision && (
            <>
              <Button className="h-10 rounded-full px-5" onClick={() => decide("accepted")}><Check aria-hidden /> Accept</Button>
              <Button variant="outline" className="h-10 rounded-full px-5" onClick={() => decide("declined")}><X aria-hidden /> Decline</Button>
            </>
          )}
        </div>
      </header>

      <section className="rounded-[22px] bg-card p-5">
        <h2 className="text-xs text-muted-foreground">Supervisor note</h2>
        <p className="mt-1 text-sm">{job.supervisorNote}</p>
      </section>

      <section aria-labelledby="brief-title" className="space-y-4 rounded-[22px] bg-card p-5">
        <h2 id="brief-title" className="flex items-center gap-3 text-[17px] font-medium tracking-tight"><IconCircle className="border-0 bg-highlight text-highlight-foreground"><Sparkles /></IconCircle> FieldBrain brief</h2>

        <Section title={`Similar issues on this model (${asset.model})`}>
          {brief.similar.length === 0 ? (
            <p className="text-sm text-muted-foreground">No similar issues found on this model.</p>
          ) : (
            <ul className="space-y-3">
              {brief.similar.map((s) => (
                <li key={s.cluster.id} className="text-sm">
                  <Link href={`/fieldbrain/clusters/${s.cluster.id}`} className="inline-flex min-h-10 items-center gap-2 font-medium underline-offset-4 hover:underline">
                    {s.cluster.name} <HighlightPill>{s.count} findings</HighlightPill>
                  </Link>
                  <p className="text-muted-foreground">{s.whatOthersFound}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="This asset’s history">
          {brief.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No findings on this serial yet.</p>
          ) : (
            <ul className="space-y-2">
              {brief.history.map((f) => (
                <li key={f.id} className="flex items-start gap-3 text-sm">
                  <IconCircle className="border-0 bg-surface"><History /></IconCircle>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-muted-foreground tabular-nums">{formatShortDate(f.date)}</span>
                      <SeverityBadge severity={f.severity} />
                    </span>
                    <span className="mt-0.5 block text-[13px] font-medium">{f.sentence}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Likely parts to carry">
          {brief.partsToCarry.length === 0 ? (
            <p className="text-sm text-muted-foreground">No parts suggested.</p>
          ) : (
            <ul className="space-y-1">
              {brief.partsToCarry.map((p) => {
                const id = `part-${job.id}-${p.id}`;
                return (
                  <li key={p.id}>
                    <label htmlFor={id} className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
                      <Checkbox id={id} className="size-5 rounded-full border-foreground/30 data-checked:border-foreground data-checked:bg-foreground data-checked:text-background" checked={ticked.includes(p.id)} onCheckedChange={() => togglePart(job.id, p.id)} />
                      <span>{p.name} <span className="text-muted-foreground">· {p.sku}</span></span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section title="Recommended checks">
          {brief.checks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No specific checks recommended.</p>
          ) : (
            <ul className="space-y-2">
              {brief.checks.map((c) => (
                <li key={c.clusterName} className="flex gap-2 text-sm">
                  <ClipboardCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <span><span className="font-medium">{c.clusterName}:</span> {c.text}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </section>

      <div className="flex flex-col gap-2">
        <Button variant="outline" className="h-11 w-full rounded-full" onClick={() => setAskOpen(true)}><Bot aria-hidden /> Ask TwinAgent</Button>
        {!inspecting && <Button className="h-11 w-full rounded-full" onClick={() => setInspecting(true)}><Play aria-hidden /> Start inspection</Button>}
      </div>

      {inspecting && <InspectionStep brief={brief} />}
      <AskSheet brief={brief} open={askOpen} onOpenChange={setAskOpen} />
    </div>
  );
}

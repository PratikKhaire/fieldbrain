import Link from "next/link";
import type { ReactNode } from "react";
import { Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** Design-system card: white, 22px radius, no border, title row with optional round expand link. */
export type Scope = "today" | "proposed";

// Marks what FieldBrain does today vs. what this concept proposes.
export function ScopeTag({ scope, className }: { scope: Scope; className?: string }) {
  return (
    <span className={cn(
      "inline-flex h-5 shrink-0 items-center rounded-full px-2 align-middle text-[11px] font-medium tracking-normal whitespace-nowrap",
      scope === "today" ? "border border-border bg-surface text-muted-foreground" : "bg-highlight text-highlight-foreground",
      className,
    )}>
      {scope === "today" ? "In FieldBrain today" : "Proposed"}
    </span>
  );
}

export function Panel({ title, subtitle, expandHref, expandLabel, actions, children, className, id, headingLevel = 2, bodyClassName, scope }: {
  title?: ReactNode; subtitle?: ReactNode; expandHref?: string; expandLabel?: string; actions?: ReactNode; scope?: Scope;
  children: ReactNode; className?: string; id?: string; headingLevel?: 2 | 3; bodyClassName?: string;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={cn("flex min-w-0 flex-col rounded-[22px] bg-card p-5 text-card-foreground", className)}>
      {title || actions || expandHref ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title ? <H id={headingId} className={cn("text-[17px] leading-tight font-medium tracking-tight", scope && "flex flex-wrap items-center gap-x-2 gap-y-1")}>{title}{scope ? <ScopeTag scope={scope} /> : null}</H> : null}
            {subtitle ? <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p> : null}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {actions}
            {expandHref ? <ExpandLink href={expandHref} label={expandLabel ?? `Open ${typeof title === "string" ? title : "details"}`} /> : null}
          </div>
        </div>
      ) : null}
      <div className={cn("min-w-0 flex-1", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Round grey "expand" button from the design (top-right of every card). */
export function ExpandLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} title={label}
      className="grid size-8 place-items-center rounded-full bg-surface text-muted-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <Maximize2 aria-hidden className="size-3.5" />
    </Link>
  );
}

/** Round grey icon tile (list rows in the design's "Active projects"). */
export function IconCircle({ children, className }: { children: ReactNode; className?: string }) {
  return <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground [&_svg]:size-4", className)}>{children}</span>;
}

/** Thin progress line (design's project progress) — value 0..1. */
export function ProgressLine({ value, tone = "highlight", label }: { value: number; tone?: "highlight" | "ok" | "risk" | "ink"; label: string }) {
  const color = { highlight: "bg-highlight", ok: "bg-ok", risk: "bg-risk-high", ink: "bg-foreground" }[tone];
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} className="h-1 w-full overflow-hidden rounded-full bg-surface">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

/** Initials avatar (we have no real photos), optional yellow ring for the highlighted one. */
export function InitialsAvatar({ name, highlighted, className }: { name: string; highlighted?: boolean; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return (
    <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-full border-2 border-card bg-surface text-xs font-semibold text-foreground", highlighted && "bg-highlight ring-2 ring-highlight ring-offset-2 ring-offset-card", className)}>
      {initials}
    </span>
  );
}

/** Yellow pill tooltip/label used on charts and avatars. */
export function HighlightPill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-lg bg-highlight px-2.5 py-1 text-xs font-semibold text-highlight-foreground tabular-nums shadow-sm", className)}>{children}</span>;
}

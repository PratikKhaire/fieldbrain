import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Panel({ title, subtitle, expandHref, expandLabel, actions, children, className, id, headingLevel = 2, bodyClassName }: {
  title?: ReactNode; subtitle?: ReactNode; expandHref?: string; expandLabel?: string; actions?: ReactNode;
  children: ReactNode; className?: string; id?: string; headingLevel?: 2 | 3; bodyClassName?: string;
}) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={cn("flex min-w-0 flex-col rounded-xl border bg-card p-4 text-card-foreground sm:p-5", className)}>
      {title || actions || expandHref ? (
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-[12rem] flex-1">
            {title ? <H id={headingId} className="text-base font-semibold tracking-tight">{title}</H> : null}
            {subtitle ? <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p> : null}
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

export function ExpandLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} aria-label={label} title={label}
      className="grid size-8 place-items-center rounded-lg border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <ArrowUpRight aria-hidden className="size-4" />
    </Link>
  );
}

export function IconCircle({ children, className }: { children: ReactNode; className?: string }) {
  return <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-lg border bg-muted text-foreground [&_svg]:size-4", className)}>{children}</span>;
}

export function ProgressLine({ value, tone = "brand", label }: { value: number; tone?: "brand" | "ok" | "risk" | "med"; label: string }) {
  const color = { brand: "bg-brand", ok: "bg-ok", risk: "bg-risk-high", med: "bg-risk-med" }[tone];
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
      <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  );
}

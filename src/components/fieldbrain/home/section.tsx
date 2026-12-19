import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Card section; `focusKeys` ties it to the KPI cards (a clicked KPI highlights its sections). */
export function Section({ id, title, subtitle, focusKeys, focus, children }: {
  id: string; title: string; subtitle?: string; focusKeys: string[]; focus: string | null; children: ReactNode;
}) {
  const active = focus !== null && focusKeys.includes(focus);
  return (
    <section aria-labelledby={id} data-focus={focusKeys.join(" ")} className={cn("scroll-mt-20 rounded-xl border bg-card p-4 transition-shadow", active && "border-brand ring-1 ring-brand")}>
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      {subtitle ? <p className="mb-2 text-sm text-muted-foreground">{subtitle}</p> : <div className="mb-2" />}
      {children}
    </section>
  );
}

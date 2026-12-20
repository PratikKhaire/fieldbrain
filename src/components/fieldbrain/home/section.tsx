import type { ReactNode } from "react";
import { Panel } from "@/components/shared/panel";
import { cn } from "@/lib/utils";

// focusKeys ties a section to the KPI cards: a clicked KPI outlines its sections.
export function Section({ id, title, subtitle, focusKeys, focus, children }: {
  id: string; title: string; subtitle?: string; focusKeys: string[]; focus: string | null; children: ReactNode;
}) {
  const active = focus !== null && focusKeys.includes(focus);
  return (
    <div data-focus={focusKeys.join(" ")} className="min-w-0 scroll-mt-20">
      <Panel id={id} title={title} subtitle={subtitle} className={cn(active && "ring-2 ring-brand")}>
        {children}
      </Panel>
    </div>
  );
}

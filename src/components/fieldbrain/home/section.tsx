import type { ReactNode } from "react";
import { Panel, type Scope } from "@/components/shared/panel";
import { cn } from "@/lib/utils";

/** Card section; `focusKeys` ties it to the KPI cards (a clicked KPI highlights its sections). */
export function Section({ id, title, subtitle, focusKeys, focus, children, className, expandHref, expandLabel, actions, scope }: {
  id: string; title: string; subtitle?: string; focusKeys: string[]; focus: string | null; children: ReactNode;
  className?: string; expandHref?: string; expandLabel?: string; actions?: ReactNode; scope?: Scope;
}) {
  const active = focus !== null && focusKeys.includes(focus);
  return (
    <div data-focus={focusKeys.join(" ")} className={cn("flex min-w-0 scroll-mt-20 flex-col", className)}>
      <Panel id={id} title={title} subtitle={subtitle} expandHref={expandHref} expandLabel={expandLabel} actions={actions} scope={scope}
        className={cn("h-full transition-shadow", active && "ring-2 ring-highlight")}>
        {children}
      </Panel>
    </div>
  );
}

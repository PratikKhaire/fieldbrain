"use client";

import { Bell, ChevronDown, ClipboardCheck, Flag, ListTodo } from "lucide-react";
import type { ReactNode } from "react";
import { ActionDialog } from "@/components/shared/action-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ACTION_VERB } from "@/lib/actions";
import type { ActionItem } from "@/types";

const KINDS: ActionItem["kind"][] = ["sales_task", "engineering_flag", "template_check", "notify_customer"];

const ICON: Record<ActionItem["kind"], ReactNode> = {
  sales_task: <ListTodo aria-hidden />, engineering_flag: <Flag aria-hidden />, template_check: <ClipboardCheck aria-hidden />, notify_customer: <Bell aria-hidden />,
};

/** Sticky action bar. Below 768px it collapses into one "Actions" menu whose items open the same dialogs. */
export function ActionBar({ clusterId }: { clusterId: string }) {
  const open = (kind: string) => {
    // Let the menu close first, then press the matching (always mounted) dialog trigger.
    window.setTimeout(() => document.querySelector<HTMLButtonElement>(`[data-action-kind="${kind}"] button`)?.click(), 0);
  };
  return (
    <div id="actions" className="sticky top-14 z-20 -mx-1 scroll-mt-16 rounded-[22px] bg-card/95 p-2.5 backdrop-blur" role="region" aria-label="Actions">
      <div className="flex flex-wrap items-center gap-2">
        {KINDS.map((k) => (
          <span key={k} data-action-kind={k} className="hidden md:contents">
            <ActionDialog kind={k} clusterId={clusterId} variant={k === "sales_task" ? "default" : "outline"} className="h-9 px-4">{ICON[k]}{ACTION_VERB[k]}</ActionDialog>
          </span>
        ))}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="default" size="default" aria-label="Actions menu" />}>
              Actions <ChevronDown aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {KINDS.map((k) => <DropdownMenuItem key={k} onClick={() => open(k)}>{ICON[k]}{ACTION_VERB[k]}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

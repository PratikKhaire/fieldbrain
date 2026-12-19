"use client";

import { ChevronDown } from "lucide-react";
import { ActionDialog } from "@/components/shared/action-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ACTION_VERB } from "@/lib/actions";
import type { ActionItem } from "@/types";

const KINDS: ActionItem["kind"][] = ["sales_task", "engineering_flag", "template_check", "notify_customer"];

/** Sticky action bar. Below 768px it collapses into one "Actions" menu whose items open the same dialogs. */
export function ActionBar({ clusterId }: { clusterId: string }) {
  const open = (kind: string) => {
    // Let the menu close first, then press the matching (always mounted) dialog trigger.
    window.setTimeout(() => document.querySelector<HTMLButtonElement>(`[data-action-kind="${kind}"] button`)?.click(), 0);
  };
  return (
    <div id="actions" className="sticky top-14 z-20 -mx-1 scroll-mt-16 rounded-xl border bg-background/95 p-2 backdrop-blur" role="region" aria-label="Actions">
      <div className="flex flex-wrap items-center gap-2">
        {KINDS.map((k) => (
          <span key={k} data-action-kind={k} className="hidden md:contents">
            <ActionDialog kind={k} clusterId={clusterId} variant={k === "sales_task" ? "default" : "outline"}>{ACTION_VERB[k]}</ActionDialog>
          </span>
        ))}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="default" size="sm" aria-label="Actions menu" />}>
              Actions <ChevronDown aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {KINDS.map((k) => <DropdownMenuItem key={k} onClick={() => open(k)}>{ACTION_VERB[k]}</DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

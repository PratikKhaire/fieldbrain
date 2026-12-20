"use client";

import { Bell, ChevronDown, ClipboardCheck, Flag, ListTodo } from "lucide-react";
import type { ReactNode } from "react";
import { ActionDialog } from "@/components/shared/action-dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ACTION_VERB } from "@/lib/actions";
import type { ActionItem } from "@/types";

type Kind = ActionItem["kind"];

const MORE: { kind: Kind; icon: ReactNode }[] = [
  { kind: "engineering_flag", icon: <Flag aria-hidden /> },
  { kind: "template_check", icon: <ClipboardCheck aria-hidden /> },
  { kind: "notify_customer", icon: <Bell aria-hidden /> },
];

export function ActionBar({ clusterId }: { clusterId: string }) {
  // The menu closes first, then the matching always-mounted dialog trigger is pressed.
  const open = (kind: Kind) => {
    window.setTimeout(() => document.querySelector<HTMLButtonElement>(`[data-action-kind="${kind}"] button`)?.click(), 0);
  };
  return (
    <div id="actions" className="sticky top-14 z-20 flex flex-nowrap items-center gap-2 rounded-xl border bg-card/95 p-2 backdrop-blur" role="region" aria-label="Actions">
      <ActionDialog kind="sales_task" clusterId={clusterId} variant="default" size="default"><ListTodo aria-hidden />{ACTION_VERB.sales_task}</ActionDialog>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>More <ChevronDown aria-hidden /></DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {MORE.map((m) => <DropdownMenuItem key={m.kind} onClick={() => open(m.kind)}>{m.icon}{ACTION_VERB[m.kind]}</DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>
      {MORE.map((m) => (
        <span key={m.kind} data-action-kind={m.kind} className="hidden">
          <ActionDialog kind={m.kind} clusterId={clusterId}>{ACTION_VERB[m.kind]}</ActionDialog>
        </span>
      ))}
    </div>
  );
}

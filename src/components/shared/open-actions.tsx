"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACTION_LABEL } from "@/lib/actions";
import { getCluster, getCustomer } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";

export function OpenActions({ clusterId }: { clusterId?: string }) {
  const { state, hydrated, toggleActionDone } = useStore();
  const list = state.actions.filter((a) => !clusterId || a.clusterId === clusterId);
  const open = list.filter((a) => a.status === "open").length;
  if (!hydrated || list.length === 0) return null;
  return (
    <section aria-labelledby="open-actions" className="rounded-xl border bg-card p-4 sm:p-5">
      <h2 id="open-actions" className="text-base font-semibold tracking-tight">Open actions ({open})</h2>
      {(
        <ul className="mt-3 divide-y">
          {list.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <div className="min-w-0">
                <span className={a.status === "done" ? "text-muted-foreground line-through" : "font-medium"}>{ACTION_LABEL[a.kind]}</span>
                <span className="text-muted-foreground"> · {getCluster(a.clusterId)?.name}{a.customerId ? ` · ${getCustomer(a.customerId)?.name}` : ""} · {a.owner}{a.dueDate ? ` · due ${formatDate(a.dueDate)}` : ""}</span>
                {a.note ? <p className="text-xs text-muted-foreground">{a.note}</p> : null}
              </div>
              <Button variant="ghost" size="sm" onClick={() => toggleActionDone(a.id)} aria-label={a.status === "open" ? "Mark done" : "Reopen"}>
                {a.status === "open" ? <Circle aria-hidden /> : <CheckCircle2 aria-hidden className="text-ok" />}
                {a.status === "open" ? "Mark done" : "Done"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";

import { toast } from "sonner";
import { Panel } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

/** Likely root cause + recommended check, with a one-click "add to template" that records a template_check action. */
export function RootCauseCard({ clusterId, rootCause, check, model }: { clusterId: string; rootCause: string; check: string; model: string | null }) {
  const { addAction } = useStore();
  const add = () => {
    addAction({ kind: "template_check", clusterId, owner: "Thomas Weber (Service lead)", note: model ? `Add to ${model} inspection template: ${check}` : check });
    toast.success("Check added to the NA-350 inspection template");
  };
  return (
    <Panel id="cause" title="Likely root cause" bodyClassName="grid gap-4 md:grid-cols-2">
      <p className="text-sm">{rootCause}</p>
      <div className="rounded-2xl bg-highlight/35 p-4">
        <h3 className="text-[15px] font-medium tracking-tight">Recommended check</h3>
        <p className="mt-1 text-sm">{check}</p>
        <Button className="mt-3" onClick={add}>Add to {model ?? "the"} inspection template</Button>
      </div>
    </Panel>
  );
}

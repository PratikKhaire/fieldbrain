"use client";

import { toast } from "sonner";
import { Panel } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

export function RootCauseCard({ clusterId, rootCause, check, model }: { clusterId: string; rootCause: string; check: string; model: string | null }) {
  const { addAction } = useStore();
  const add = () => {
    addAction({ kind: "template_check", clusterId, owner: "Thomas Weber (Service lead)", note: model ? `Add to ${model} inspection template: ${check}` : check });
    toast.success(`Check added to the ${model ?? ""} inspection template`.replace("  ", " "));
  };
  return (
    <Panel id="cause" title="Root cause and check" bodyClassName="grid gap-4 md:grid-cols-2">
      <div>
        <h3 className="text-xs text-muted-foreground">Likely root cause</h3>
        <p className="mt-1 text-sm">{rootCause}</p>
      </div>
      <div>
        <h3 className="text-xs text-muted-foreground">Recommended check</h3>
        <p className="mt-1 text-sm">{check}</p>
        <Button variant="outline" className="mt-3" onClick={add}>Add to {model ?? "the"} inspection template</Button>
      </div>
    </Panel>
  );
}

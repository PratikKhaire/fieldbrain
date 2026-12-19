"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

/** Likely root cause + recommended check, with a one-click "add to template" that records a template_check action. */
export function RootCauseCard({ clusterId, rootCause, check, model }: { clusterId: string; rootCause: string; check: string; model: string | null }) {
  const { addAction } = useStore();
  const add = () => {
    addAction({ kind: "template_check", clusterId, owner: "Thomas Weber (Service lead)", note: model ? `Add to ${model} inspection template: ${check}` : check });
    toast.success("Check added to template v4");
  };
  return (
    <section aria-labelledby="cause-h" className="grid gap-4 rounded-xl border bg-card p-4 md:grid-cols-2">
      <div>
        <h2 id="cause-h" className="text-lg font-semibold">Likely root cause</h2>
        <p className="mt-1 text-sm">{rootCause}</p>
      </div>
      <div>
        <h3 className="text-lg font-semibold">Recommended check</h3>
        <p className="mt-1 text-sm">{check}</p>
        <Button className="mt-3" onClick={add}>Add to {model ?? "the"} inspection template</Button>
      </div>
    </section>
  );
}

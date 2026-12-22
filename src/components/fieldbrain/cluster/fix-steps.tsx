import { Wrench } from "lucide-react";
import { IconCircle, Panel } from "@/components/shared/panel";

export function FixStepsList({ steps }: { steps: string[] }) {
  return (
    <ol className="space-y-2.5">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3 text-sm">
          <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-medium text-background tabular-nums">{i + 1}</span>
          <span className="pt-0.5">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function FixStepsCard({ steps }: { steps: string[] }) {
  if (!steps.length) return null;
  return (
    <Panel
      scope="today"
      id="fix"
      title={<span className="flex items-center gap-2.5"><IconCircle className="size-8"><Wrench /></IconCircle>How to fix it</span>}
      subtitle="Steps that resolved this problem in past reports. For technicians preparing a visit."
    >
      <FixStepsList steps={steps} />
    </Panel>
  );
}

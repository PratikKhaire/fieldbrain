import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { FlowMap } from "@/components/flow/flow-map";

export const metadata = { title: "Flow map · FieldBrain" };

export default function Page() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Every visit should make the next one smarter"
        subtitle="Industrility’s service flow today, and the 5 places where knowledge gets lost."
        actions={<Button render={<Link href="/fieldbrain" />}>Open FieldBrain →</Button>}
      />
      <blockquote className="border-l-2 border-foreground pl-4 text-sm">
        <p>“Your service technicians are the best salespeople you’re not listening to.”</p>
        <footer className="mt-1 text-xs text-muted-foreground">From the Industrility webinar</footer>
      </blockquote>
      <FlowMap />
    </div>
  );
}

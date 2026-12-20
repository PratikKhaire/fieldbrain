import Link from "next/link";
import { notFound } from "next/navigation";
import { jobBrief, jobs } from "@/lib/data";
import { JobCard } from "@/components/jobs/job-card";

export const generateStaticParams = () => jobs.map((j) => ({ id: j.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const brief = jobBrief(id);
  if (!brief) notFound();
  return (
    <div className="flex items-start justify-center gap-10 lg:py-4">
      <div className="w-full max-w-md min-w-0 lg:box-border lg:h-[800px] lg:w-[390px] lg:max-w-none lg:shrink-0 lg:overflow-y-auto lg:rounded-[36px] lg:border-8 lg:border-neutral-800 lg:bg-background">
        <JobCard brief={brief} />
      </div>
      <aside className="hidden max-w-xs space-y-3 pt-16 lg:block">
        <p className="text-base font-semibold">Gap 6 → 1: what the company learned now reaches the next visit.</p>
        <p className="text-sm text-muted-foreground">The brief uses the same findings and counts as the cluster pages and Ask FieldBrain.</p>
        <Link href="/flow" className="inline-flex min-h-10 items-center text-sm font-medium underline underline-offset-4">Back to the flow map</Link>
      </aside>
    </div>
  );
}

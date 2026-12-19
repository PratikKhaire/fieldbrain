import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { jobBrief, jobs } from "@/lib/data";
import { JobCard } from "@/components/jobs/job-card";

export const generateStaticParams = () => jobs.map((j) => ({ id: j.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const brief = jobBrief(id);
  if (!brief) notFound();
  return (
    <div className="flex items-start justify-center gap-10 lg:py-4">
      <div className="w-full max-w-md min-w-0 lg:box-border lg:h-[800px] lg:w-[390px] lg:max-w-none lg:shrink-0 lg:overflow-y-auto lg:rounded-[40px] lg:border-8 lg:border-foreground/80 lg:bg-background lg:shadow-xl">
        <JobCard brief={brief} />
      </div>
      <aside className="hidden max-w-xs space-y-3 pt-24 lg:block">
        <h2 className="text-xl font-semibold">Gap 6 → 1 fixed: what the company learned now reaches the next visit.</h2>
        <p className="text-sm text-muted-foreground">The brief on this job card uses the same findings and counts as the cluster pages and Ask FieldBrain.</p>
        <Link href="/flow" className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-brand underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="size-4" /> Back to the flow map</Link>
      </aside>
    </div>
  );
}

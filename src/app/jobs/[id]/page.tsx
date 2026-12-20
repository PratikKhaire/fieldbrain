import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { jobBrief, jobs } from "@/lib/data";
import { PrismArt } from "@/components/shared/prism-art";
import { JobCard } from "@/components/jobs/job-card";

export const generateStaticParams = () => jobs.map((j) => ({ id: j.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const brief = jobBrief(id);
  if (!brief) notFound();
  return (
    <div className="flex items-start justify-center gap-10 lg:py-4">
      <div className="w-full max-w-md min-w-0 lg:box-border lg:h-[800px] lg:w-[390px] lg:max-w-none lg:shrink-0 lg:overflow-y-auto lg:rounded-[40px] lg:border-[10px] lg:border-[#101010] lg:bg-background">
        <JobCard brief={brief} />
      </div>
      <aside className="hidden max-w-xs space-y-4 pt-16 lg:block">
        <h2 className="text-[34px] leading-[1.1] font-medium tracking-tight">What the company learned now reaches the next visit.</h2>
        <p className="text-sm text-muted-foreground">The brief on this job card uses the same findings and counts as the cluster pages and Ask FieldBrain.</p>
        <div className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(180deg,#DCEBFF_0%,#F4F1EC_45%,#FCE3A6_100%)] p-5 dark:bg-[linear-gradient(180deg,#2A2F3A_0%,#26262A_45%,#3A3220_100%)]">
          <PrismArt className="absolute -right-3 -bottom-3 size-28" />
          <p className="text-xs text-foreground/70">Flow map</p>
          <p className="mt-1 text-[22px] leading-tight font-medium tracking-tight">Gap 6 → 1 fixed</p>
          <p className="mt-1 max-w-[9rem] text-xs text-foreground/70">Insights feed the next job’s brief.</p>
        </div>
        <Link href="/flow" className="inline-flex min-h-10 items-center gap-1 rounded-full bg-surface px-5 text-sm font-medium outline-none transition-colors hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeft aria-hidden className="size-4" /> Back to the flow map</Link>
      </aside>
    </div>
  );
}

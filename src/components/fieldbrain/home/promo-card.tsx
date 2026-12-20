"use client";

import Link from "next/link";
import { CalendarClock, CircleHelp, X } from "lucide-react";
import { PrismArt } from "@/components/shared/prism-art";
import { Button } from "@/components/ui/button";
import type { NextJob } from "./selectors";

/** Tall promo card (left column): closes for the session via the parent's state. */
export function PromoCard({ job, onClose }: { job: NextJob | null; onClose: () => void }) {
  return (
    <section aria-labelledby="promo-title" className="relative flex min-w-0 flex-col gap-4 rounded-[22px] bg-[linear-gradient(180deg,#DCEBFF_0%,#F4F1EC_45%,#FCE3A6_100%)] p-5 text-[#101010] md:col-span-2 lg:col-span-1 lg:row-span-2 dark:bg-[linear-gradient(180deg,#2B3342_0%,#262626_45%,#4A3B1B_100%)] dark:text-foreground">
      <button type="button" onClick={onClose} aria-label="Hide this card"
        className="absolute top-4 right-4 grid size-8 place-items-center rounded-full bg-white/80 text-[#101010] hover:bg-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:bg-card dark:text-foreground">
        <X aria-hidden className="size-4" />
      </button>
      <div className="pr-10">
        <h2 id="promo-title" className="text-[22px] leading-tight font-medium tracking-tight">Close the loop</h2>
        <p className="mt-1 text-sm opacity-75">Insights now reach the next technician&rsquo;s brief.</p>
      </div>
      <PrismArt className="mx-auto h-40 w-40 shrink-0 lg:h-44 lg:w-44" />
      <div className="mt-auto flex flex-col gap-3 rounded-2xl bg-highlight/35 p-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-medium">Next visit</h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-1 text-xs font-semibold text-highlight-foreground">
            <CalendarClock aria-hidden className="size-3.5" />Tomorrow
          </span>
        </div>
        <div className="flex items-center gap-3 rounded-xl bg-card/50 px-3 py-2.5 dark:bg-card/60">
          <CircleHelp aria-hidden className="size-8 shrink-0 rounded-full bg-card p-1.5" />
          <div className="min-w-0">
            <p className="text-sm font-medium">Need the brief?</p>
            <p className="text-xs opacity-75">Similar issues · parts to carry</p>
          </div>
        </div>
        <Button size="lg" className="h-10 w-full rounded-full" render={<Link href={job?.href ?? "/jobs/job-1"} />}>Open job card →</Button>
      </div>
    </section>
  );
}

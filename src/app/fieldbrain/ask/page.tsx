import { Suspense } from "react";
import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/skeleton";
import { AskView } from "@/components/fieldbrain/ask/ask-view";

export const metadata: Metadata = { title: "Ask FieldBrain" };

export default function Page() {
  return (
    <Suspense fallback={<div className="space-y-4" aria-busy="true"><Skeleton className="h-8 w-60" /><Skeleton className="h-12 w-full" /><Skeleton className="h-64 w-full" /></div>}>
      <AskView />
    </Suspense>
  );
}

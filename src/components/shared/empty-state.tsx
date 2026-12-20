import type { ReactNode } from "react";
import { SearchX } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({ title, body, action, icon, className }: { title: string; body?: ReactNode; action?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 rounded-[22px] border border-dashed bg-card px-6 py-12 text-center", className)} role="status">
      <div className="text-muted-foreground" aria-hidden>{icon ?? <SearchX className="size-8" />}</div>
      <p className="text-base font-semibold">{title}</p>
      {body ? <div className="max-w-md text-sm text-muted-foreground">{body}</div> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

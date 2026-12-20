import Link from "next/link";
import { Brain } from "lucide-react";

export function Brand() {
  return (
    <Link href="/flow" className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand text-brand-foreground">
        <Brain className="size-[18px]" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-semibold tracking-tight">FieldBrain</span>
        <span className="text-[11px] text-muted-foreground">by Industrility · concept</span>
      </span>
    </Link>
  );
}

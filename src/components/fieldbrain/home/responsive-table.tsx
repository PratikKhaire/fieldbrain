import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Table that becomes stacked cards below 640px (each cell shows its label via data-label). */
export function RTable({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="max-w-full overflow-x-auto">
      <table className="w-full text-sm max-sm:block">
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export function RHead({ children }: { children: ReactNode }) {
  return <thead className="max-sm:sr-only"><tr className="border-b text-left text-xs text-muted-foreground">{children}</tr></thead>;
}

export function RTh({ children, className, sort }: { children: ReactNode; className?: string; sort?: "ascending" | "descending" | "none" }) {
  return <th scope="col" aria-sort={sort} className={cn("px-2 py-2 font-medium whitespace-nowrap", className)}>{children}</th>;
}

export function RBody({ children }: { children: ReactNode }) {
  return <tbody className="max-sm:block max-sm:space-y-2">{children}</tbody>;
}

export function RRow({ children }: { children: ReactNode }) {
  return <tr className="border-b last:border-b-0 max-sm:block max-sm:rounded-lg max-sm:border max-sm:p-3">{children}</tr>;
}

export function RTd({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <td
      data-label={label}
      className={cn("px-2 py-2.5 align-middle max-sm:flex max-sm:items-center max-sm:justify-between max-sm:gap-3 max-sm:px-0 max-sm:py-1 max-sm:before:text-xs max-sm:before:text-muted-foreground max-sm:before:content-[attr(data-label)]", className)}
    >
      <span className="max-sm:text-right">{children}</span>
    </td>
  );
}

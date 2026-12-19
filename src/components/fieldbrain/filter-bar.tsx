"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import type { Filters } from "@/lib/data";
import { useUrlState } from "@/lib/use-url-state";

type Key = keyof Filters;
const GROUPS: { key: Key; label: string; options: { value: string; label: string }[] }[] = [
  { key: "family", label: "Equipment family", options: [{ value: "all", label: "All" }, { value: "compressor", label: "Compressor" }, { value: "pump", label: "Pump" }] },
  { key: "period", label: "Period", options: [{ value: "3m", label: "3M" }, { value: "6m", label: "6M" }, { value: "12m", label: "12M" }] },
  { key: "severity", label: "Severity", options: [{ value: "all", label: "All" }, { value: "high", label: "High+" }] },
];

/** Equipment family, period and severity filters (grey pill segmented controls), stored in the URL (`family`, `period`, `severity`). */
export function FilterBar({ filters }: { filters: Filters }) {
  const { set } = useUrlState();
  const id = useId();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label="Filters">
      {GROUPS.map((g) => (
        <div key={g.key} className="flex items-center gap-2">
          <span id={`${id}-${g.key}`} className="text-xs text-muted-foreground">{g.label}</span>
          <div role="radiogroup" aria-labelledby={`${id}-${g.key}`} className="inline-flex rounded-full bg-surface p-1">
            {g.options.map((o) => {
              const active = filters[g.key] === o.value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => set({ [g.key]: o.value === "all" || (g.key === "period" && o.value === "12m") ? null : o.value })}
                  className={cn(
                    "h-7 rounded-full px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

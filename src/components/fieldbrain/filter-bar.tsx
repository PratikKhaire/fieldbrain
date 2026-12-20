"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { PILOT_MODEL, type Filters } from "@/lib/data";
import { useUrlState } from "@/lib/use-url-state";

type Key = "family" | "period" | "severity";
const GROUPS: { key: Key; label: string; options: { value: string; label: string }[] }[] = [
  { key: "family", label: "Family", options: [{ value: "all", label: "All" }, { value: "compressor", label: "Compressor" }, { value: "pump", label: "Pump" }] },
  { key: "period", label: "Period", options: [{ value: "3m", label: "3M" }, { value: "6m", label: "6M" }, { value: "12m", label: "12M" }] },
  { key: "severity", label: "Severity", options: [{ value: "all", label: "All" }, { value: "high", label: "High+" }] },
];

export function FilterBar({ filters }: { filters: Filters }) {
  const { set } = useUrlState();
  const id = useId();
  const pilot = filters.model === PILOT_MODEL;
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
      <div className="inline-flex rounded-full bg-surface p-1">
        <button
          type="button"
          aria-pressed={pilot}
          onClick={() => set({ model: pilot ? null : PILOT_MODEL })}
          className={cn(
            "h-7 rounded-full px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            pilot ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
          )}
        >
          Pilot: {PILOT_MODEL} compressors
        </button>
      </div>
    </div>
  );
}

"use client";

import { cn } from "@/lib/utils";
import type { FacetOption, Facets, SearchFilters } from "@/lib/search";

export const FILTER_LABELS: { key: keyof SearchFilters; title: string }[] = [
  { key: "family", title: "Family" },
  { key: "cluster", title: "Cluster" },
  { key: "customer", title: "Customer" },
  { key: "severity", title: "Severity" },
  { key: "year", title: "Year" },
];

function Group({ title, options, selected, onToggle }: { title: string; options: FacetOption[]; selected?: string; onToggle: (v: string) => void }) {
  return (
    <fieldset className="space-y-1">
      <legend className="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</legend>
      <ul className="flex flex-col gap-0.5">
        {options.map((o) => {
          const on = selected === o.value;
          return (
            <li key={o.value}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onToggle(o.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  on && "bg-muted font-medium",
                )}
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden className={cn("flex size-3.5 items-center justify-center rounded-full border", on && "border-brand")}>
                    {on ? <span className="size-2 rounded-full bg-brand" /> : null}
                  </span>
                  {o.label}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">{o.count}</span>
              </button>
            </li>
          );
        })}
        {!options.length ? <li className="px-2 text-xs text-muted-foreground">No options</li> : null}
      </ul>
    </fieldset>
  );
}

export function FilterPanel({ facets, filters, onChange, onClear }: { facets: Facets; filters: SearchFilters; onChange: (key: keyof SearchFilters, value: string | null) => void; onClear: () => void }) {
  const active = Object.values(filters).some(Boolean);
  return (
    <div className="space-y-5">
      {FILTER_LABELS.map(({ key, title }) => (
        <Group key={key} title={title} options={facets[key]} selected={filters[key]} onToggle={(v) => onChange(key, filters[key] === v ? null : v)} />
      ))}
      {active ? (
        <button type="button" onClick={onClear} className="text-sm text-brand underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          Clear filters
        </button>
      ) : null}
    </div>
  );
}

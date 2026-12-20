"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Brain, Briefcase, Map, Search, Layers } from "lucide-react";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { clusters, jobs, getAsset, getCustomer } from "@/lib/data";

export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  const go = (href: string) => { onOpenChange(false); setQuery(""); router.push(href); };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Command menu" description="Go to a screen or cluster">
      <Command>
        <CommandInput placeholder="Go to a screen or cluster…" value={query} onValueChange={setQuery} />
        <CommandList>
          <CommandEmpty>
            <button type="button" className="text-sm underline" onClick={() => go(`/fieldbrain/ask?q=${encodeURIComponent(query)}`)}>Ask FieldBrain “{query}”</button>
          </CommandEmpty>
          {query.trim() ? (
            <CommandGroup heading="Ask">
              <CommandItem value={`ask ${query}`} onSelect={() => go(`/fieldbrain/ask?q=${encodeURIComponent(query)}`)}><Search aria-hidden /> Ask FieldBrain “{query}”</CommandItem>
            </CommandGroup>
          ) : null}
          <CommandGroup heading="Screens">
            <CommandItem onSelect={() => go("/flow")}><Map aria-hidden /> Flow map</CommandItem>
            <CommandItem onSelect={() => go("/fieldbrain")}><Brain aria-hidden /> FieldBrain home</CommandItem>
            <CommandItem onSelect={() => go("/fieldbrain/ask")}><Search aria-hidden /> Ask FieldBrain</CommandItem>
            {jobs.map((j) => (
              <CommandItem key={j.id} onSelect={() => go(`/jobs/${j.id}`)}><Briefcase aria-hidden /> Job card · {getCustomer(getAsset(j.assetId)!.customerId)!.name}</CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Clusters">
            {clusters.map((c) => (
              <CommandItem key={c.id} onSelect={() => go(`/fieldbrain/clusters/${c.id}`)}><Layers aria-hidden /> {c.name}</CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Brain, Briefcase, Map, Moon, Search, UserRound, Layers } from "lucide-react";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { clusters, jobs, getAsset, getCustomer } from "@/lib/data";
import { ROLES } from "@/lib/roles";

/** ⌘K / Ctrl+K: go to any screen or cluster, switch role, toggle theme, or ask a question. */
export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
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
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Command menu" description="Go to a screen or cluster, switch role or toggle theme">
      <Command>
        <CommandInput placeholder="Type a screen, cluster, role or question…" value={query} onValueChange={setQuery} />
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
          <CommandSeparator />
          <CommandGroup heading="Switch role">
            {ROLES.map((r) => (
              <CommandItem key={r.id} value={`role ${r.label}`} onSelect={() => go(`/fieldbrain?role=${r.id}`)}><UserRound aria-hidden /> View as {r.label}</CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Theme">
            <CommandItem onSelect={() => { setTheme(resolvedTheme === "dark" ? "light" : "dark"); onOpenChange(false); }}><Moon aria-hidden /> Toggle light / dark theme</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

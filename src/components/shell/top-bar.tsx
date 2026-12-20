"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Command as CommandIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandMenu } from "./command-menu";
import { Brand } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function TopBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-4 lg:px-6">
        <div className="lg:hidden"><Brand /></div>
        <form role="search" className="relative hidden max-w-md flex-1 md:block"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/fieldbrain/ask?q=${encodeURIComponent(q.trim())}`); }}>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="global-search" className="sr-only">Search all service reports</label>
          <input id="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reports, e.g. bearing noise"
            className="h-9 w-full min-w-0 rounded-lg border border-input bg-card pr-12 pl-9 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" />
          <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border bg-muted px-1.5 text-[10px] text-muted-foreground">⌘K</kbd>
        </form>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Open command menu (Ctrl or Command + K)" onClick={() => setMenuOpen(true)}>
            <CommandIcon aria-hidden />
          </Button>
          <ThemeToggle />
        </div>
      </div>
      <CommandMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </header>
  );
}

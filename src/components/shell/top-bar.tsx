"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { Command as CommandIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandMenu } from "./command-menu";
import { RoleSwitcher } from "./role-switcher";
import { Brand } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

export function TopBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-4 lg:px-6">
        <div className="lg:hidden"><Brand /></div>
        <form role="search" className="relative ml-auto hidden max-w-sm flex-1 md:block lg:ml-0"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/fieldbrain/ask?q=${encodeURIComponent(q.trim())}`); }}>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="global-search" className="sr-only">Search all service reports</label>
          <input id="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reports…"
            className="h-9 w-full rounded-lg border border-input bg-card pr-14 pl-8 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" />
          <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border bg-muted px-1.5 text-[10px] text-muted-foreground">⌘K</kbd>
        </form>
        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <Suspense fallback={<div className="hidden h-9 w-[282px] sm:block" aria-hidden />}><RoleSwitcher className="hidden sm:inline-flex" /></Suspense>
          <Button variant="ghost" size="icon" aria-label="Open command menu (Ctrl or Command + K)" onClick={() => setMenuOpen(true)}>
            <CommandIcon aria-hidden />
          </Button>
          <ThemeToggle />
        </div>
      </div>
      <div className="flex justify-center border-t px-4 py-1.5 sm:hidden"><Suspense fallback={<div className="h-9 w-[282px]" aria-hidden />}><RoleSwitcher /></Suspense></div>
      <CommandMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </header>
  );
}

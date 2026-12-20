"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import { Command as CommandIcon, Search } from "lucide-react";
import { CommandMenu } from "./command-menu";
import { Brand, LogoMark } from "./logo";
import { RoleSwitcher } from "./role-switcher";
import { ThemeToggle } from "./theme-toggle";

const roundBtn = "grid size-10 place-items-center rounded-full bg-card text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&_svg]:size-[18px]";

export function TopBar() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur">
      <div className="flex h-[72px] items-center gap-3 px-4 lg:pr-8 lg:pl-0">
        <div className="hidden w-[88px] shrink-0 justify-center lg:-ml-[88px] lg:flex"><LogoMark className="size-9 text-foreground" /></div>
        <div className="lg:hidden"><Brand /></div>
        <form role="search" className="relative hidden max-w-[440px] flex-1 md:block"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/fieldbrain/ask?q=${encodeURIComponent(q.trim())}`); }}>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="global-search" className="sr-only">Search all service reports</label>
          <input id="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search reports, e.g. bearing noise"
            className="h-11 w-full rounded-full bg-surface pr-14 pl-11 text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" />
          <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-card px-2 py-0.5 text-[10px] text-muted-foreground">⌘K</kbd>
        </form>
        <div className="ml-auto flex items-center gap-2">
          <Suspense fallback={<div className="hidden h-10 w-[300px] sm:block" aria-hidden />}><RoleSwitcher className="hidden sm:inline-flex" /></Suspense>
          <button type="button" className={roundBtn} aria-label="Open command menu (Ctrl or Command + K)" onClick={() => setMenuOpen(true)}>
            <CommandIcon aria-hidden />
          </button>
          <ThemeToggle />
        </div>
      </div>
      <div className="flex justify-center px-4 pb-2 sm:hidden"><Suspense fallback={<div className="h-10 w-[300px]" aria-hidden />}><RoleSwitcher /></Suspense></div>
      <CommandMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </header>
  );
}

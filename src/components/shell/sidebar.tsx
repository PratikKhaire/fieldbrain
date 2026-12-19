"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark } from "lucide-react";
import { TrendBadge } from "@/components/shared/badges";
import { clusters } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { NAV } from "./nav";

export function Brand() {
  return (
    <Link href="/flow" className="flex flex-col rounded-md leading-tight focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <span className="text-base font-semibold tracking-tight">FieldBrain</span>
      <span className="text-[11px] text-muted-foreground">by Industrility · concept</span>
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { state, hydrated } = useStore();
  const linkCls = (active: boolean) =>
    cn("flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
      active ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground");
  const [flow, home, ask, job] = NAV;
  const Item = ({ n }: { n: typeof flow }) => (
    <Link href={n.href} className={linkCls(n.match(pathname))} aria-current={n.match(pathname) ? "page" : undefined}>
      <n.icon aria-hidden className="size-4" /> {n.label}
    </Link>
  );
  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r bg-sidebar px-3 py-5 lg:flex" aria-label="Main">
      <div className="px-2"><Brand /></div>
      <nav className="flex flex-col gap-1" aria-label="Screens">
        <Item n={flow} />
        <Item n={home} />
        <Item n={ask} />
        {hydrated && state.savedSearches.length ? (
          <ul className="ml-6 flex flex-col gap-0.5 border-l pl-2" aria-label="Saved searches">
            {state.savedSearches.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Link href={`/fieldbrain/ask?${s.params}`} className="flex items-center gap-1.5 truncate rounded px-1.5 py-1 text-xs text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  <Bookmark aria-hidden className="size-3 shrink-0" /> <span className="truncate">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </nav>
      <div>
        <p className="mb-1 px-2.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">Clusters</p>
        <ul className="flex flex-col gap-0.5">
          {clusters.map((c) => {
            const href = `/fieldbrain/clusters/${c.id}`;
            return (
              <li key={c.id}>
                <Link href={href} className={cn(linkCls(pathname === href), "justify-between")} aria-current={pathname === href ? "page" : undefined}>
                  <span className="truncate">{c.name}</span>
                  <TrendBadge pct={c.trendPct} className="text-xs" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <nav aria-label="Jobs"><Item n={job} /></nav>
    </aside>
  );
}

export function BottomTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Screens" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {NAV.map((n) => {
        const active = n.match(pathname);
        return (
          <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
            className={cn("flex flex-col items-center gap-0.5 py-2 text-[11px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset", active ? "text-brand" : "text-muted-foreground")}>
            <n.icon aria-hidden className="size-5" /> {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

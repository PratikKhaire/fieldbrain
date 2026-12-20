"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bookmark, Layers } from "lucide-react";
import { TrendBadge } from "@/components/shared/badges";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { clusters } from "@/lib/data";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { NAV } from "./nav";
import { ThemeToggle } from "./theme-toggle";

const railBtn = (active: boolean) =>
  cn("grid size-11 place-items-center rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none [&_svg]:size-[18px]",
    active ? "bg-foreground text-background" : "bg-surface text-foreground hover:bg-foreground/10");

function RailLink({ n, pathname }: { n: (typeof NAV)[number]; pathname: string }) {
  const active = n.match(pathname);
  return (
    <Tooltip>
      <TooltipTrigger render={<Link href={n.href} aria-label={n.label} aria-current={active ? "page" : undefined} className={railBtn(active)} />}>
        <n.icon aria-hidden />
      </TooltipTrigger>
      <TooltipContent side="right">{n.label}</TooltipContent>
    </Tooltip>
  );
}

/** Icon rail (design): round grey buttons, active one black. Clusters and saved searches open flyout menus. */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, hydrated } = useStore();
  const onCluster = pathname.startsWith("/fieldbrain/clusters");
  const [home, flow, ask, job] = NAV;
  return (
    <aside className="sticky top-0 hidden h-dvh w-[88px] shrink-0 flex-col items-center gap-3 py-6 lg:flex" aria-label="Main">
      <nav className="mt-[72px] flex flex-col items-center gap-3" aria-label="Screens">
        <RailLink n={home} pathname={pathname} />
        <RailLink n={flow} pathname={pathname} />
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Clusters" title="Clusters" className={railBtn(onCluster)}>
            <Layers aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" className="w-64 rounded-2xl p-1.5">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Clusters</DropdownMenuLabel>
              {clusters.map((c) => (
                <DropdownMenuItem key={c.id} onClick={() => router.push(`/fieldbrain/clusters/${c.id}`)} className="justify-between rounded-xl">
                  <span>{c.name}</span>
                  <TrendBadge pct={c.trendPct} className="text-xs" />
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <RailLink n={ask} pathname={pathname} />
        {hydrated && state.savedSearches.length ? (
          <DropdownMenu>
            <DropdownMenuTrigger aria-label="Saved searches" title="Saved searches" className={railBtn(false)}>
              <Bookmark aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start" className="w-64 rounded-2xl p-1.5">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Saved searches</DropdownMenuLabel>
                {state.savedSearches.slice(0, 8).map((s) => (
                  <DropdownMenuItem key={s.id} onClick={() => router.push(`/fieldbrain/ask?${s.params}`)} className="rounded-xl">{s.name}</DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
        <RailLink n={job} pathname={pathname} />
      </nav>
      <div className="mt-auto"><ThemeToggle className="size-11 bg-surface" /></div>
    </aside>
  );
}

export function BottomTabs() {
  const pathname = usePathname();
  return (
    <nav aria-label="Screens" className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-full bg-foreground p-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] text-background shadow-lg lg:hidden">
      {NAV.map((n) => {
        const active = n.match(pathname) || (n.href === "/fieldbrain" && pathname.startsWith("/fieldbrain/clusters"));
        return (
          <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
            className={cn("flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] focus-visible:ring-2 focus-visible:ring-highlight focus-visible:outline-none", active ? "bg-highlight text-highlight-foreground" : "text-background/80")}>
            <n.icon aria-hidden className="size-5" /> {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

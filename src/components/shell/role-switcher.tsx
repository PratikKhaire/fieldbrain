"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { parseRole, ROLES } from "@/lib/roles";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

/** Segmented control: writes ?role= to the URL. Outside FieldBrain home it opens home in that role. */
export function useSwitchRole() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (role: Role) => {
    if (pathname === "/fieldbrain") {
      const next = new URLSearchParams(params.toString());
      next.set("role", role);
      router.replace(`/fieldbrain?${next.toString()}`, { scroll: false });
    } else {
      router.push(`/fieldbrain?role=${role}`);
    }
  };
}

export function RoleSwitcher({ className }: { className?: string }) {
  const params = useSearchParams();
  const pathname = usePathname();
  const active = pathname.startsWith("/jobs") ? "technician" : parseRole(params.get("role"));
  const switchRole = useSwitchRole();
  return (
    <div role="radiogroup" aria-label="Role" className={cn("inline-flex items-center rounded-lg border bg-muted/50 p-0.5", className)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const i = ROLES.findIndex((r) => r.id === active);
        const next = ROLES[(i + (e.key === "ArrowRight" ? 1 : ROLES.length - 1)) % ROLES.length];
        switchRole(next.id);
        requestAnimationFrame(() => document.getElementById(`role-${next.id}`)?.focus());
      }}>
      {ROLES.map((r) => (
        <button key={r.id} id={`role-${r.id}`} type="button" role="radio" aria-checked={active === r.id} tabIndex={active === r.id ? 0 : -1}
          onClick={() => switchRole(r.id)}
          className={cn("h-7 rounded-md px-2.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            active === r.id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
          {r.label}
        </button>
      ))}
    </div>
  );
}

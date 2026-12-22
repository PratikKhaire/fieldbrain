import { Briefcase, Layers, LayoutGrid, Search, Workflow, type LucideIcon } from "lucide-react";

export interface NavItem { href: string; label: string; short: string; icon: LucideIcon; match: (path: string) => boolean }

// Demo order: dashboard → Valve seat wear → Ask FieldBrain → next job card → flow map.
export const NAV: NavItem[] = [
  { href: "/fieldbrain", label: "Dashboard", short: "Dashboard", icon: LayoutGrid, match: (p) => p === "/fieldbrain" },
  { href: "/fieldbrain/clusters/valve-seat-wear", label: "Valve seat wear", short: "Valve seat", icon: Layers, match: (p) => p.startsWith("/fieldbrain/clusters") },
  { href: "/fieldbrain/ask", label: "Ask FieldBrain", short: "Ask", icon: Search, match: (p) => p.startsWith("/fieldbrain/ask") },
  { href: "/jobs/job-1", label: "Next job card", short: "Next job", icon: Briefcase, match: (p) => p.startsWith("/jobs") },
  { href: "/flow", label: "Flow map", short: "Flow map", icon: Workflow, match: (p) => p.startsWith("/flow") },
];

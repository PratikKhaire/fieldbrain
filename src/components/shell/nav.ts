import { Briefcase, LayoutGrid, Search, Workflow, type LucideIcon } from "lucide-react";

export interface NavItem { href: string; label: string; icon: LucideIcon; match: (path: string) => boolean }

export const NAV: NavItem[] = [
  { href: "/fieldbrain", label: "FieldBrain", icon: LayoutGrid, match: (p) => p === "/fieldbrain" },
  { href: "/flow", label: "Service flow", icon: Workflow, match: (p) => p.startsWith("/flow") },
  { href: "/fieldbrain/ask", label: "Ask", icon: Search, match: (p) => p.startsWith("/fieldbrain/ask") },
  { href: "/jobs/job-1", label: "Next job", icon: Briefcase, match: (p) => p.startsWith("/jobs") },
];

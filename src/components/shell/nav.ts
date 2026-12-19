import { Brain, Briefcase, Map, Search, type LucideIcon } from "lucide-react";

export interface NavItem { href: string; label: string; icon: LucideIcon; match: (path: string) => boolean }

export const NAV: NavItem[] = [
  { href: "/flow", label: "Flow", icon: Map, match: (p) => p.startsWith("/flow") },
  { href: "/fieldbrain", label: "FieldBrain", icon: Brain, match: (p) => p === "/fieldbrain" || p.startsWith("/fieldbrain/clusters") },
  { href: "/fieldbrain/ask", label: "Ask", icon: Search, match: (p) => p.startsWith("/fieldbrain/ask") },
  { href: "/jobs/job-1", label: "Next job", icon: Briefcase, match: (p) => p.startsWith("/jobs") },
];

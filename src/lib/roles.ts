import type { Role } from "@/types";

export interface RoleConfig { id: Role; label: string; description: string; actionLabel: string }

export const ROLES: RoleConfig[] = [
  { id: "leader", label: "Leader", description: "What is failing across the fleet and who owns it", actionLabel: "Assign owner" },
  { id: "engineering", label: "Engineering", description: "Which components fail and which parts get replaced", actionLabel: "Flag for design review" },
  { id: "sales", label: "Sales", description: "Which customers need parts, and what it is worth", actionLabel: "Create sales task" },
  { id: "technician", label: "Technician", description: "What to expect on your next visits", actionLabel: "Open next job" },
];

export const parseRole = (v: string | null | undefined): Role =>
  v === "engineering" || v === "sales" || v === "technician" ? v : "leader";

export const roleConfig = (r: Role) => ROLES.find((x) => x.id === r)!;

"use client";

import { parseRole, ROLES } from "@/lib/roles";
import { useUrlState } from "@/lib/use-url-state";

export function RoleSelect() {
  const { params, set } = useUrlState();
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <span>View as</span>
      <select
        value={parseRole(params.get("role"))}
        onChange={(e) => set({ role: e.target.value })}
        className="h-9 rounded-lg border border-input bg-card px-2.5 text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
      </select>
    </label>
  );
}

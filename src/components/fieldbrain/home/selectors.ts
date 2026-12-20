import { customerRiskRows, RISK_THRESHOLD } from "@/lib/data";
import type { Finding } from "@/types";

export function atRiskRows(list: Finding[]) {
  return customerRiskRows(list).filter((r) => r.score >= RISK_THRESHOLD && r.findingCount > 0);
}

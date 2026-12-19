import { getAsset } from "@/lib/data";
import type { Finding } from "@/types";

type Monthly = { month: string; count: number }[];

/** First month of the current rise: the first of the last 6 months whose count is at least 1.5x the average of the first 6 months (a clear step up, not noise). */
export function emergingSince(monthly: Monthly): string | null {
  if (monthly.length < 12) return null;
  const baseline = monthly.slice(0, 6).reduce((a, m) => a + m.count, 0) / 6;
  return monthly.slice(-6).find((m) => m.count >= baseline * 1.5 && m.count > baseline + 1)?.month ?? null;
}

/** The model that appears most often in the findings' assets (ties: first seen). */
export function topModel(list: Finding[]): string | null {
  const counts = new Map<string, number>();
  for (const f of list) {
    const model = getAsset(f.assetId)?.model;
    if (model) counts.set(model, (counts.get(model) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

export const SPLIT_MIN_FINDINGS = 10;

/** Small synonym map that makes client-side search feel "semantic" (PRD section 9). */
export const SYNONYMS: Record<string, string[]> = {
  vibration: ["vibration", "play", "noise", "shaking", "misalignment"],
  leak: ["leak", "leaking", "weep", "drip"],
  hot: ["hot", "temperature", "temp", "thermal", "overheating"],
  wear: ["wear", "worn", "erosion", "pitting"],
  cracked: ["cracked", "crack", "damaged"],
  blocked: ["blocked", "restricted", "clogging", "clogged"],
};

const STOP = new Set(["and", "or", "the", "a", "an", "on", "of", "in", "at", "for", "with", "under", "to", "is", "are"]);

/** Map a word to its synonym group key, matching by prefix so "leaking" hits "leak". */
export function synonymKey(word: string): string | null {
  const w = word.toLowerCase();
  for (const [key, list] of Object.entries(SYNONYMS)) {
    if (w.startsWith(key) || list.some((s) => w === s || (s.length > 3 && w.startsWith(s)))) return key;
  }
  return null;
}

/** Split a query into meaningful words. */
export function queryWords(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w));
}

/** Expand each word to itself plus its synonyms. */
export function expandWord(word: string): string[] {
  const key = synonymKey(word);
  return key ? Array.from(new Set([word, ...SYNONYMS[key]])) : [word];
}

/** All terms to highlight for a query (words + synonyms). */
export function highlightTerms(query: string): string[] {
  return Array.from(new Set(queryWords(query).flatMap(expandWord)));
}

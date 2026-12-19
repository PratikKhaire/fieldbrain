/** "How technicians described it": horizontal bars, one per phrasing, with counts. */
export function PhrasingList({ phrasings }: { phrasings: { text: string; count: number }[] }) {
  const max = Math.max(1, ...phrasings.map((p) => p.count));
  return (
    <ul className="space-y-3" aria-label="Phrasings and counts">
      {phrasings.map((p) => (
        <li key={p.text} className="space-y-1">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span>“{p.text}”</span>
            <span className="font-semibold tabular-nums">{p.count}</span>
          </div>
          <div className="h-2 rounded-full bg-muted" aria-hidden>
            <div className="h-2 rounded-full bg-brand" style={{ width: `${(p.count / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

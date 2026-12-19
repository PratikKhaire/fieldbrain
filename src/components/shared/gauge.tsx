/** Semicircle gauge split into coloured segments (design's "Project status"). Pure SVG, fixed size. */
export function Gauge({ segments, value, label, ariaLabel }: {
  segments: { value: number; color: string }[]; value: string | number; label: string; ariaLabel: string;
}) {
  const total = Math.max(1, segments.reduce((a, s) => a + s.value, 0));
  const r = 80, cx = 100, cy = 96, gap = 0.035;
  let start = Math.PI;
  const arcs = segments.filter((s) => s.value > 0).map((s) => {
    const sweep = (s.value / total) * Math.PI;
    const a0 = start + gap / 2, a1 = start + sweep - gap / 2;
    start += sweep;
    const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
    return { d: `M ${p(a0)} A ${r} ${r} 0 0 1 ${p(Math.max(a0, a1))}`, color: s.color };
  });
  return (
    <div role="img" aria-label={ariaLabel} className="relative mx-auto w-full max-w-[220px]">
      <svg viewBox="0 0 200 110" className="w-full">
        <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="var(--surface)" strokeWidth={18} strokeLinecap="round" />
        {arcs.map((a, i) => <path key={i} d={a.d} fill="none" stroke={a.color} strokeWidth={18} strokeLinecap="round" />)}
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <div className="text-[32px] leading-none font-medium tabular-nums">{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

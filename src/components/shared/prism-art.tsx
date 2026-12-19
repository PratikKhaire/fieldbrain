/** Decorative glass prism (SVG gradients) standing in for the design's 3D render. */
export function PrismArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <defs>
        <linearGradient id="pa-l" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c7d2fe" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#fbcfe8" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="pa-r" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bae6fd" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#ddd6fe" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fecaca" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="pa-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fb923c" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fb923c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="182" rx="46" ry="8" fill="url(#pa-glow)" />
      <g strokeLinejoin="round">
        <path d="M100 18 L46 118 L100 172 Z" fill="url(#pa-l)" stroke="#fff" strokeOpacity="0.9" strokeWidth="5" />
        <path d="M100 18 L154 118 L100 172 Z" fill="url(#pa-r)" stroke="#fff" strokeOpacity="0.9" strokeWidth="5" />
        <path d="M46 118 L100 134 L154 118" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="4" />
        <path d="M100 18 L100 172" stroke="#6366f1" strokeOpacity="0.55" strokeWidth="2" />
        <path d="M72 70 L100 30 L128 70 L100 150 Z" fill="#fff" fillOpacity="0.18" />
      </g>
    </svg>
  );
}

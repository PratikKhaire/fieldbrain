import Link from "next/link";

/** FieldBrain mark: a two-tone four-point spark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M20 2 L25 15 L38 20 L25 25 L20 38 L15 25 L2 20 L15 15 Z" fill="currentColor" />
      <path d="M20 2 L25 15 L20 20 Z M38 20 L25 25 L20 20 Z" fill="var(--highlight)" />
    </svg>
  );
}

export function Brand({ withWordmark = true }: { withWordmark?: boolean }) {
  return (
    <Link href="/flow" className="flex items-center gap-2.5 rounded-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label="FieldBrain by Industrility, concept. Go to flow map">
      <LogoMark className="size-9 shrink-0 text-foreground" />
      {withWordmark ? (
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] font-semibold tracking-tight">FieldBrain</span>
          <span className="text-[11px] text-muted-foreground">by Industrility · concept</span>
        </span>
      ) : null}
    </Link>
  );
}

import { ScopeTag } from "@/components/shared/panel";
import { formatMonth, formatNumber } from "@/lib/format";
import type { SearchStats } from "@/lib/search";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="min-w-0 rounded-[22px] bg-card p-5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-2 text-[28px] leading-none font-medium tracking-tight tabular-nums">{value}</dd>
      {sub ? <dd className="mt-1.5 text-xs text-muted-foreground">{sub}</dd> : null}
    </div>
  );
}

export function SearchStatsStrip({ stats }: { stats: SearchStats }) {
  return (
    <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <Stat label="Matching problems" value={formatNumber(stats.matches)} />
      {stats.component ? (
        <Stat
          label={`Share of ${stats.component} problems`}
          value={`${stats.sharePct}%`}
          sub={`${formatNumber(stats.componentMatches)} of ${formatNumber(stats.componentTotal)} ${stats.component} problems`}
        />
      ) : null}
      <Stat label="Machines affected" value={formatNumber(stats.assets)} />
      <Stat label="Customers affected" value={formatNumber(stats.customers)} />
    </dl>
  );
}

export function MatchesByMonth({ stats }: { stats: SearchStats }) {
  const max = Math.max(1, ...stats.monthly.map((m) => m.count));
  const titleId = "mbm-title";
  return (
    <section aria-labelledby={titleId} className="rounded-[22px] bg-card p-5">
      <h2 id={titleId} className="text-[17px] leading-tight font-medium tracking-tight">Matches by month, {stats.year}<ScopeTag scope="today" className="ml-2 -translate-y-px" /></h2>
      <p className="mt-1 text-xs text-muted-foreground">Sample data covers one year.</p>
      <div aria-hidden className="mt-4 grid h-28 grid-cols-12 items-end gap-1 sm:gap-2">
        {stats.monthly.map((m) => (
          <div key={m.month} className="flex h-full flex-col items-center justify-end gap-1">
            <span className="text-[10px] text-muted-foreground tabular-nums">{m.count || ""}</span>
            <div className="w-full max-w-7 rounded-t-md bg-foreground" style={{ height: `${(m.count / max) * 100}%`, minHeight: m.count ? 2 : 0 }} />
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-1.5 grid grid-cols-12 gap-1 border-t pt-1.5 text-center text-[10px] text-muted-foreground sm:gap-2">
        {stats.monthly.map((m) => <span key={m.month}>{formatMonth(m.month).slice(0, 1)}<span className="hidden sm:inline">{formatMonth(m.month).slice(1)}</span></span>)}
      </div>
      <table className="sr-only">
        <caption>Matching problems per month, {stats.year}</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">Matches</th></tr></thead>
        <tbody>{stats.monthly.map((m) => <tr key={m.month}><td>{formatMonth(m.month)}</td><td>{m.count}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

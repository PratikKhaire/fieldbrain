import Link from "next/link";
import { HighlightPill, InitialsAvatar, Panel } from "@/components/shared/panel";
import { formatEur } from "@/lib/format";
import type { OwnerStack } from "./selectors";

export function AccountOwners({ owners }: { owners: OwnerStack[] }) {
  const shown = owners.slice(0, 5);
  const top = shown[0];
  return (
    <Panel id="owners" title="Account owners" subtitle="Owners of customers at risk" expandHref="/fieldbrain?role=sales" expandLabel="Open sales view">
      {!top ? <p className="text-sm text-muted-foreground">No customers at risk for these filters.</p> : (
        <>
          <div className="flex items-end pt-9 pl-2" aria-hidden>
            {shown.map((o, i) => (
              <div key={o.owner} className={i === 0 ? "relative z-10" : "-ml-2"}>
                {i === 0 ? <HighlightPill className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap">{formatEur(o.valueEur)}</HighlightPill> : null}
                <InitialsAvatar name={o.owner} highlighted={i === 0} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            <Link href="/fieldbrain?role=sales" className="font-medium text-foreground hover:underline">{top.owner}</Link> · {top.customers.length} at-risk {top.customers.length === 1 ? "account" : "accounts"} · est. parts value {formatEur(top.valueEur)}
          </p>
          <ul className="sr-only">
            {shown.map((o) => <li key={o.owner}>{o.owner}: {o.customers.join(", ")}, estimated parts value {formatEur(o.valueEur)}</li>)}
          </ul>
        </>
      )}
    </Panel>
  );
}

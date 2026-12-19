# Design system (replicates the reference "Dashboard Overview" shot)

Palette: White #FFFFFF (cards) · Light grey #E9E9E9 (`bg-surface`: pills, chips, inputs, icon buttons) · Canvas #F3F3F3 (`bg-background`) · Yellow #FFCB5B (`bg-highlight` / `text-highlight-foreground`) · Black #101010 (`bg-foreground`/`bg-primary`, primary buttons). Font: Inter. Light theme is the default; dark mode still works through the tokens.

## Rules
- **Cards:** `rounded-[22px] bg-card p-5`, NO border, NO shadow. Use `<Panel title subtitle expandHref actions>` from `@/components/shared/panel`. Every card that has a detail page gets the round grey expand button (`expandHref`).
- **Card title:** 17px `font-medium tracking-tight`. Page title: `PageHeader` (34px medium). Body 14px. Small meta 12px muted.
- **Buttons are pills.** Primary = black `<Button>` (default variant). Secondary = grey pill `<Button variant="outline">` (bg-surface, no border). Give header action pills a leading lucide icon. Don't use blue anywhere.
- **Chips/filters:** grey pill segmented controls (`rounded-full bg-surface p-1`). The active segment is black with white text (`bg-foreground text-background`).
- **Accent:** yellow is the only accent. Use it for: the highlighted data point, the active/selected bar, chart tooltips (`HighlightPill`: yellow rounded label), gauge segments, badges like "7 Days". Red/amber/green stay reserved for risk, severity and trend semantics (with arrow + text, never colour alone).
- **Charts (Recharts):** a smooth black line (`stroke="var(--foreground)"`, width 1.5) with black dots (r 3.5); a soft grey area/mountain behind it (`fill="var(--chart-area)"`, no stroke); no grid lines, no y axis; x-axis labels 12px muted, no axis line; the selected/peak point gets a dashed vertical guide and a yellow pill label above it (custom label or tooltip content using HighlightPill). Bars: grey track `bg-surface` with a rounded fill; highlight the top/selected bar with `.bg-hatch` (hatched yellow); others `bg-surface`/`bg-foreground/15`. Fixed heights, plus a role="img" aria-label summary.
- **Gauge:** `<Gauge segments value label ariaLabel>` from `@/components/shared/gauge`. Segments use `var(--chart-3)` (deep yellow), `var(--highlight)`, `#FDE3A7`, `var(--surface)`. The legend uses small dots + "Label (n)".
- **Lists:** rows with `IconCircle` (round outlined icon) + 2-line text (title 13px medium, meta 11px muted) + `ProgressLine` underneath (yellow / green / red tone by meaning).
- **People:** `InitialsAvatar` (no photos), overlapping `-ml-2`, the highlighted one with a yellow ring and a `HighlightPill` above it.
- **Big numbers:** `text-[32px]`–`[44px]` `font-medium tracking-tight tabular-nums`. Countdown style: 44px medium, tabular, with colons.
- **Promo card** (left column of the home grid): a tall card with gradient `bg-[linear-gradient(180deg,#DCEBFF_0%,#F4F1EC_45%,#FCE3A6_100%)]` (dark: a muted version), `PrismArt` illustration, a close × round white button, an inner yellow-tinted section `bg-highlight/35`, an inner translucent white row `bg-card/50`, and a full-width black pill CTA at the bottom.
- **Spacing:** 12px gap between cards (`gap-3`); page sections 24px.
- **Tables** keep `th scope`, no vertical borders, row separators `border-b border-border`, header text 12px muted. Tables become stacked cards below 640px.
- **Accessibility:** focus rings visible (`focus-visible:ring-2 ring-ring`). Muted text on white must keep ≥ 4.5:1 (use `text-muted-foreground`, never lighter). Black text on yellow.

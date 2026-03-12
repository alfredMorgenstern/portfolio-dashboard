# Portfolio Dashboard UI Spec (Impeccable style)

This spec captures the visual and interaction cues for the dashboard so future iterations stay within the Impeccable UI language—muted backgrounds, crisp typography, subtle gradients, and micro-interactions that feel handcrafted rather than "AI generated".

## Layout & Structure
- **Full-bleed canvas:** `dashboard-root` uses layered, radial gradients over the base #0b1220 tone to keep the interface calm but dimensional. Spacing is generous: 1.5rem gutters plus 2rem outer padding so panels "float" in their own card.
- **Grid rhythm:** `dashboard-grid` is a responsive grid (minmax 280px), which keeps cards tidy on narrow screens while scaling to a 3-column layout on desktop. Cards honor the implied 1.5rem gap, so each component breathes.
- **Panels & chrome:** Each panel uses rounded corners (1rem) with a soft border and a drop shadow. Hover lifts the panel by 3px, meaning the motion is deliberate yet restrained—no bounce or heavy glows.

## Typography & Tone
- Primary typeface: `Inter` or system sans (with fallback to `IBM Plex Sans`). Text is crisp and high-contrast. Panel titles use 0.8rem uppercase letterspacing to feel editorial. Numeric values use a 2.25rem bold treatment for clarity.
- Supportive text (`.panel-subtle`) uses `#94a3b8` to keep the hierarchy light but legible.
- Labels for data (metrics, scenarios) adopt `text-transform: uppercase` at 0.7rem so they feel like UI cues rather than loud badges.

## Color System & Badges
- Variables:
  - `--bg`: #0b1220 (very dark, near black)
  - `--panel`: #111829 (dark card). Gently different from background to rely on shadow rather than brightness.
  - `--accent`: #8bd4ff (icy cyan) for primary charts.
  - `--accent-strong`: #40a9ff for the hero metric.
  - `--warning`: #f97316, `--danger`: #ef4444 for alerts.
- Badges use light backgrounds (15-18% opacity) with uppercase text to avoid loud glows. Use `mix-blend-mode: screen` on gradients to keep the layering light.

## Summary + Status row
- Snapshot panel sits at the top with generous padding so the numbers feel grounded.
- The summary grid breaks the key stats into four cells (invested, cash, risk, alerts) and shares the same uppercase support text as the rest of the panels.
- The severity row reuses the Impeccable pill balance with muted borders so alerts never scream but the dialed mix of red/orange/icy values is still legible at glance.
- A new confidence row lives below the summary grid: an uppercase label, a tiny status badge, and a low-contrast track reveal how steady the risk posture is. The filling color shifts subtly (cyan for steady, orange for monitoring, red for critical) and the track never jumps—just a calm width transition.

## Charts & Data Visuals
- `ChartPanel` creates sparklines with an inline `<svg>` so the panel remains dependency-free. The `path` uses `stroke-linecap: round` and `stroke-width: 2.5` for a handcrafted line.
- Chart points are normalized to the card's 100x100 viewBox to keep the sparkline consistent across datasets. No fill, no drop shadows—just a clean line plus the subtle, layered background gradient.
- Allocation breakdown uses percentage-normalized points so the visualization retains structure even when only a few assets are present.

## Risk & Projection cues
- Risk score now lives in its own panel to the right of the charts. It shows the numeric score plus a simple filled track (10px, rounded) whose width mirrors the score out of 100.
- Projection panel adds the scenario pill row above the table so baseline/bull/bear totals feel like curated badges instead of lines in a column. Each pill uses the same palette as the alert badges to keep the visual system consistent.
- Under the pill row, a compact projection trajectory timeline now lists the horizons with confidence percentages. Each row pairs a muted label with a thin progress track tinted by scenario to keep the relative confidence legible without overpowering the rest of the card.

## Alerts & Projections
- Alerts stack vertically with `.alert-chip` entries that use minimal chrome: thin border, gentle background, flex layout, and a severity badge that stays small.
- `ProjectionPanel` uses a collapsed table with subtle dividing lines (1px). The table gracefully degrades to a single-row placeholder if no projections exist.
- A new alert timeline sits right after the severity pills; each block represents a day, uses `timeline-segment-*` colors for severity, and the stacked flex bars keep daily totals visible even when counts are low.

## Allocation Drift & Exposure Panel
- A new exposures row (see `.exposures-row`) sits between the chart grid and the detail row so the drift story can breathe at full width. `ExposurePanel` consumes the `allocations` table data and highlights the four asset classes with the widest deviation from plan.
- Each exposure entry balances a terse uppercase label with muted current vs target figures, then pairs that with a drift badge plus a 6px micro-bar tinted by the signal (danger for overweight, warning for underweight, accent for neutral). The bar’s width scales with abs(drift) so the visual weight matches the allocation risk without needing loud gradients.
- When the exposures feed is empty the panel simply shows `Understanding allocation drift...` in the Impeccable hush tone, keeping the chrome consistent as data catches up.

## Momentum & Confidence strip
- `TrendPanel` sits between the exposure row and the alerts/projections details. Its cards translate the derived `valuation_trends` table (indexed by `tenantId`, `horizon`, and `referenceAt`) into week/month/quarter momentum snapshots while maintaining spacious padding and muted chrome.
- The projection-confidence rows use `projection_insights` (indexed by `tenantId`, `scenario`, `horizonDays`) to render gently tinted tracks, uppercase microcopy, and soft notes—this mirrors the rest of the Impeccable palette so the new panel feels like part of the system.
- A minimal alert timeline at the bottom surfaces the `alert_timeline` working set (tenant + severity + bucket indexes), showing tiny dots colored by severity and a calm total count instead of loud bars. The panel intentionally keeps the animation subtle: no gradients beyond the background, no heavy drop shadows, and responsive typography that never overpowers the spartan layout.
- Spacetime best-practices (keep reducers idempotent, index the working sets, and keep subscriptions narrow to tenant + metric) are honored by letting this panel render only the filtered working sets instead of reigniting large table scans.

## Motion & Interactions
- Hover transitions last 220ms with `ease`, so panels "lift" smoothly. No jitter.
- Panels should never auto-scroll; all motion is triggered by user hover or data updates.
- The chart sparkline does not animate on hover—keep the experience deliberate.

## Accessibility Notes
- Provide `aria-label` for datasets (e.g., sparkline). Keep contrast above 4.5:1 for all text by pairing `#f8fafc` with the dark backgrounds.
- Use semantic tags (`section`, `table`, `strong`) so assistive tech can parse the dashboard hierarchy.

Adhering to this spec keeps the interface quiet, confident, and intentional—aligned with Impeccable UI principles and ready for any future Spacetime-driven data story.

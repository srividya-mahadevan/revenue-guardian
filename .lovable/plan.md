## What's wrong

Today, "Run demo" on `/demo` only lights up six static cards in a row. It doesn't actually drive the dashboard — the Signals feed, Agent Pane, Outbox, KPIs, and Attribution view stay untouched. For a YC reviewer landing on the app, the demo should *narrate the product by using it*, not by reading a list.

## Plan — turn Demo into a live, full-app tour

Build a single guided tour controller that:

1. Navigates between routes for the user.
2. Highlights the relevant area on each page with a soft spotlight.
3. Programmatically triggers real interactions (open the Agent Pane, fire Approve, advance Outbox lifecycle) so the dashboard *visibly works* end-to-end.
4. Shows a small floating narrator (bottom-right) with current step + Pause / Skip / Restart.

### Step sequence (each ≈ 3–5 s)

| # | Route | Action | Narrator copy |
|---|---|---|---|
| 1 | `/dashboard` | Spotlight KPI bar, pulse "Leaked Revenue" | "Fidion watches every account. Right now, $X is at risk." |
| 2 | `/dashboard` | Spotlight Signals Feed; auto-scroll first signal into view | "It just flagged Loom — usage dropped, owner went quiet." |
| 3 | `/dashboard` | Programmatically open Agent Intelligence Pane for that signal | "Here's how it thinks." |
| 4 | (pane open) | Reasoning log streams (already animated); spotlight Evidence section | "Three signals, weighted. Ninety-one percent confidence." |
| 5 | (pane open) | Spotlight Self-Healing Action card | "While we watched, it cleaned the CRM owner field." |
| 6 | (pane open) | Spotlight Proposed Outreach card | "And drafted this — addressed to the real decision maker, in his voice." |
| 7 | (pane open) | Programmatically click Approve & Send | Toast fires, fly-out animation plays |
| 8 | `/recovery` | Navigate, spotlight the new "Sent" row, let it auto-advance Sent → Delivered → Opened | "Tracked through the whole lifecycle." |
| 9 | `/attribution` | Spotlight the Treatment vs Control delta | "Treatment cohort recovered 3.2× more ARR than control." |
| 10 | `/dashboard` | Return home, spotlight "Incremental ARR" KPI now ticking up | "That's the loop. One signal → one recovered renewal, in under sixty seconds." |

### Mechanics

- **`src/lib/demoTour.ts`** — small state machine: `useDemoTour()` hook + `DemoTourProvider` mounted in `App.tsx`. Holds `currentStep`, `running`, `paused`. Exposes `start()`, `pause()`, `resume()`, `skip()`, `stop()`.
- **`src/components/command-center/DemoTour.tsx`** — floating narrator card (fixed bottom-right): step counter, copy, progress bar, Pause/Skip/Stop buttons. Renders only when tour is running.
- **`src/components/command-center/Spotlight.tsx`** — overlay that takes a CSS selector or `ref`, renders a dimmed backdrop with a cut-out around the target (using `getBoundingClientRect` + an SVG mask or a positioned `box-shadow: 0 0 0 9999px rgba(0,0,0,.55)` ring). Auto-scrolls the target into view.
- **Targets** — add `data-tour="kpi-leaked"`, `data-tour="signals-feed"`, `data-tour="signal-card"`, `data-tour="evidence"`, `data-tour="self-heal"`, `data-tour="outreach"`, `data-tour="approve-btn"`, `data-tour="outbox-row"`, `data-tour="attribution-delta"`, `data-tour="kpi-incremental"` to the relevant existing components. Tour resolves by `[data-tour="…"]` so we don't tightly couple to class names.
- **Navigation** — use `useNavigate()` inside the tour controller to move between routes between steps.
- **Programmatic interactions** — expose two tiny global helpers (matches existing `__fidionMarkSent` pattern): `window.__fidionOpenSignal(signalId)` mounted by Signals/Index page, and the existing `__fidionMarkSent` is already used by LiveOutbox. Approve is fired by reading the data-attribute button and calling `.click()`.
- **Demo seed** — pick the Loom signal as the canonical "hero" because it has the richest seeded reasoning + outreach content.
- **Entry points**:
  - `/demo` page becomes a one-screen launcher: title, the existing 6-step storyboard as a *preview* of what's about to happen, big "Start guided tour" button → calls `start()` and navigates to `/dashboard`.
  - `?demo=1` on any route auto-starts the tour on mount (handled by the provider).
  - Keep current `/demo` storyboard cards visible as a static "what you'll see" panel, but they are no longer the demo itself.
- **Resilience** — if a `data-tour` target isn't in the DOM yet (e.g. data still loading), the controller waits up to 1.5 s with a `MutationObserver` before skipping that step instead of crashing.
- **Pause / Skip** — Pause halts the timer; Skip advances to the next step; Stop closes the narrator and unmounts the spotlight.

### Acceptance

- Click "Start guided tour" → the browser actually moves through `/dashboard → /dashboard (pane open) → /recovery → /attribution → /dashboard`, with a spotlight on the right element at each step and live interactions firing (pane opens, Approve fires, toast appears, Outbox row advances).
- Narrator card stays bottom-right with working Pause / Skip / Stop.
- `?demo=1` on `/dashboard` auto-starts the same tour.
- No console errors. Tour can be re-run repeatedly. Closing it leaves the dashboard in a clean state (signal stays approved — that's intentional, it shows the loop completed).

Approve to build it.
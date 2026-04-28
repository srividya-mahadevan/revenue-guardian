# Build Plan: Fidion Command Center (Steps 2–4, no pauses)

Step 1 (migrations + seed) is already complete. On approval, I'll execute Steps 2, 3, and 4 back-to-back in one continuous build with no further check-ins.

## Step 2 — Hooks & Utilities

- `src/lib/urgency.ts` — urgency scoring helpers, severity → score mapping, time-decay, formatters (`formatUSD`, `formatARR`).
- `src/lib/attribution.ts` — pure math: `incrementalARR(treatmentRate, controlRate, treatmentARR)`, confidence band.
- `src/hooks/useAccounts.ts`, `useSignals.ts`, `useRecoveryActions.ts`, `useSentLog.ts`, `usePlaybooks.ts` — typed Supabase queries via React Query.
- `src/hooks/useAttributionWithDollars.ts` — joins `attribution_metrics` with computed incremental ARR (last 30d).
- `src/hooks/usePlaybookActivity.ts` — aggregates recovery_actions + sent_log per playbook (sent / opened / replied / recovered).

## Step 3 — Component Updates (extend existing Command Center)

Build the Command Center shell on `/` (`src/pages/Index.tsx`) using the existing design system + shadcn sidebar. All pieces are components under `src/components/command-center/`:

- `AppSidebar.tsx` — nav: Command Center, Settings.
- `SignalsFeed.tsx` — live signals list with urgency score badges.
- `RecoveryQueue.tsx` — actions table with status progression `queued → delivered → opened → replied`; "Execute Recovery" button shows toast: *"Fidion is monitoring for engagement and will adapt if needed."*
- `AttributionAudit.tsx` — extends with new line **"Estimated incremental ARR recovered: $X (last 30 days)"** computed via `useAttributionWithDollars`.
- `PlaybookActivity.tsx` — per-playbook funnel from `usePlaybookActivity`.
- `CohortBadge.tsx` — treatment/control pill on account rows.

## Step 4 — Settings Page

- `src/pages/Settings.tsx` (route `/settings`) — playbooks list (toggle active, edit bounty %), cohort overview, attribution config display. Read-only writes deferred (demo uses seed data); UI uses optimistic local state.
- Register route in `src/App.tsx` above the catch-all.

## Technical Notes

- All Supabase reads use the typed client; no writes needed for the demo (RLS is read-only public).
- Toasts via existing `@/hooks/use-toast`.
- Status progression simulated client-side on "Execute Recovery" click using local state layered over server data.
- No edits to `client.ts`, `types.ts`, `.env`, or `supabase/config.toml`.
- Design tokens only — no hardcoded colors; reuse Card/Badge/Button/Table/Tabs/Switch/Tooltip.

## Deliverable

A complete, demo-ready Command Center at `/` plus `/settings`, wired to the seeded backend, built in one shot with no further approval gates.
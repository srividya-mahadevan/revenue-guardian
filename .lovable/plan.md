# Prompt audit — what's missing vs. the YC build spec

I compared your prompt against the current Fidion codebase. The redesign is ~70% there. Below is what's **already shipped**, what's **missing**, and what I recommend **adding or tweaking** before you submit.

---

## Already shipped (no work needed)

- React + Vite + TS + Tailwind + shadcn + TanStack Query + Supabase + lucide + date-fns
- Inter font (loaded), JetBrains Mono for numerics
- Light-first slate + emerald palette, light/dark CSS tokens
- Sidebar shell with Operate / Measure / Portfolio groups, collapsible to icons, mobile sheet
- Routes: `/`, `/dashboard`, `/signals`, `/recovery`, `/playbooks`, `/attribution`, `/accounts`, `/philosophy`, `/demo`, `/settings`
- KPI bar with mono numerics + sparkline, Signals feed, Recovery queue with status pipeline, Attribution audit, Reasoning Terminal sheet, Metrics Glossary sheet
- Supabase tables: accounts, signals, recovery_actions, attribution_metrics, playbooks, sent_log, waitlist (+ RLS)
- Landing page with waitlist capture

---

## Gaps vs. prompt — what's missing

### 1. Visual / system polish
- **Theme toggle** persisted to `localStorage["fidion-theme"]` — currently no toggle UI exists. Pin it bottom-left of sidebar and top-right of landing.
- **4px emerald left border** on the 4 hero KPI cards — KpiBar cards are flat, no accent stripe.
- **Custom keyframes** are not defined: `pulse-dot`, `pulse-ring`, `slide-in-right`, `slide-in-bottom`, `fade-in`, `data-flow`. Tailwind config currently only has the shadcn defaults.
- **Selection color** (`::selection { background: emerald-200/900 }`) not set.
- **Lowercase "fidion" wordmark** + (?) help icon in sidebar — current wordmark is title-case "Fidion".
- **"Active — N signals monitored" status pill** with pulsing emerald dot in sidebar — missing.
- **INTEGRATIONS section** in sidebar (HubSpot connected, Salesforce connected, Pipedrive pending) — missing.

### 2. Command Center (`/dashboard`) content gaps
- **"Demo Mode" pill toggle** in page header — missing.
- **4 specific KPI cards** with the exact copy/values: "Total Monitored ARR $473K", "Active Recoveries 6", "Bounties Earned $8.4K (clickable → ledger)", "Avg Response Time 47 mins". Current KPI bar shows different metrics (Active accounts, Active risk signals, Recovery actions, Incremental ARR). Either swap to match the spec or layer the spec's hero row on top.
- **Live Pipeline / Connection Map** — the 3-node animated CRM → Reasoning → Outreach diagram with traveling emerald dot and pulse-ring on the middle node. Completely missing.
- **Signal Inbox table** with the prompt's exact columns (Account+domain, Signal Type, ARR at Stake right-aligned, Risk badge with "~Nh until deal likely lost" sub-line, Time Detected, Status). The current `SignalsFeed` is a card list, not a table, and lacks domain, ARR-at-stake column, and the urgency-hours sub-line.
- **Three collapsibles row**: Recent Recoveries / Active Playbooks / Connected Workspaces (3-col grid, closed by default) — missing.
- **Attribution Audit visual spec**: animated emerald progress bar at 34% (test) + slate at 8% (control) + "+26 pts net lift" + "$312,000 incremental ARR" + methodology footer. Current AttributionAudit shows different framing.

### 3. Agent Pane (the big one)
The current `ReasoningTerminalSheet` is close but lacks:
- **"Why This Matters"** section with 3 evidence rows (label + value + emerald 0–1 weight bar)
- **"Recommended Action"** card with channel chip, playbook chip, "{N}% Confidence" chip
- **Draft email card** (serif font, subject + body)
- **Snooze + Approve & Send** buttons (Approve must mark recovered + invalidate query so the row disappears from pending)
- **Contact card** at bottom (avatar initial, name, title, email)
- **Demo banner** strip with pulsing dot when demo mode is active
- **Steps revealing one-by-one every ~650ms** with blinking "analyzing…" cursor (current sheet shows all steps at once)

### 4. Demo Mode behavior
- Auto-cycle through pending signals every **7 seconds**, opening the Agent Pane for each
- Sync `?demo=1` to URL via `history.replaceState`, auto-start when present on load
- Closing the pane disables demo mode
- None of this exists today; `/demo` is a separate route.

### 5. Dialogs
- **Why Fidion** dialog (4 sections: signal detection, autonomous reasoning, attribution rigor, bounty model) — missing.
- **Bounty Ledger** dialog (table of payouts with date/account/amount/status + totals header) opened from the Bounties KPI card — missing. No `bounties` table exists.

### 6. Data model gaps in Supabase
The prompt's `signals` schema is richer than what's in DB. Missing columns:
- `account_domain`, `contact_name`, `contact_title`, `contact_email`
- `evidence` jsonb, `reasoning` jsonb, `recommended_channel`, `recommended_playbook`, `confidence`, `draft_subject`, `draft_body`
- `risk` (currently `severity` exists — could rename or map)
- Missing `bounties` table entirely (id, account_name, amount_cents, paid_at, status)

### 7. Seed data
- Need named accounts with story: **Atlas Freight Systems $96K Pricing Intent CRITICAL**, **Cobalt Robotics Inc. $58K Missed Demo HIGH**, plus 3–5 more pending and 2 recovered. Each with 4–6-step reasoning monologue. 5 playbooks. 5 historical bounties.
- Current seed (if any) doesn't match this narrative.

### 8. RPC / endpoint surface
Prompt asks for specific shapes: `/metrics/summary`, `/attribution/audit`, `/signals/:id/approve`, `/signals/:id/snooze`, `/bounties`, etc. Today these are direct Supabase reads. Recommendation: **keep direct Supabase queries** (the hooks already do this) but add the two missing **mutations** (`approveSignal`, `snoozeSignal`) and a `useBounties` hook.

### 9. Acceptance checklist items not yet true
- No 4px emerald border on KPI cards
- No animated dots between 3 nodes (no Live Pipeline component exists)
- Clicking a signal opens the **Reasoning Terminal**, not an Agent Pane with draft email/approve/snooze
- Approve & Send flow doesn't exist
- Demo Mode 7s cycle doesn't exist; `?demo=1` not handled
- "Bounties Earned" card not clickable; no Bounty Ledger
- Theme toggle doesn't exist

---

## Recommended scope (one focused build pass)

I'd group the work into 4 batches so you can stop at any point and still ship clean:

**Batch A — Visual foundations (small, high impact)**
1. Add custom keyframes (`pulse-ring`, `slide-in-right`, `slide-in-bottom`, `data-flow`) to `tailwind.config.ts` + `index.css`.
2. Add `::selection` emerald color.
3. Add **theme toggle** (sidebar bottom + landing header) persisted to `fidion-theme`.
4. Apply 4px emerald left border to the 4 hero KPI cards.
5. Sidebar tweaks: lowercase "fidion" wordmark, "?" help icon opening Why Fidion dialog, "Active — N signals monitored" pulsing pill, INTEGRATIONS section with HubSpot/Salesforce/Pipedrive chips.

**Batch B — Command Center spec parity**
1. Rewrite KPI row to the prompt's exact 4 metrics with sparklines + Bounties card opens Bounty Ledger dialog.
2. Build **LivePipeline** component (3 SVG nodes + animated traveling dot + pulse-ring on middle node + hover tooltips).
3. Convert SignalsFeed → **SignalInbox** table with full column set, urgency-hours sub-line, status badges, click-to-open Agent Pane.
4. Refactor Attribution card to the spec's exact visual (test/control bars, +26 pts, $312K, methodology footer).
5. Add the 3 collapsibles row at the bottom (Recent Recoveries, Active Playbooks, Connected Workspaces).

**Batch C — Agent Pane + Demo Mode (the showcase)**
1. Build **AgentPane** sheet (right slide-in, 420px) replacing ReasoningTerminalSheet on signal click. Sections: header, demo banner, Why This Matters, Agent Reasoning (one-by-one reveal), Recommended Action chips + draft email + Snooze/Approve buttons, Contact card.
2. Implement Demo Mode: header pill toggle, 7s auto-cycle, `?demo=1` URL sync + auto-start on load, close-disables.
3. Wire `approveSignal` (status → recovered, invalidate signals query) and `snoozeSignal` mutations.

**Batch D — Data & dialogs**
1. Migration: extend `signals` with the missing columns (domain, contact fields, evidence/reasoning jsonb, recommended_channel, recommended_playbook, confidence, draft_subject, draft_body) + add `bounties` table with public read RLS.
2. Reseed demo data with the narrative accounts (Atlas Freight, Cobalt Robotics, +3–5 more) and 4–6-step reasoning monologues per signal, 5 playbooks, 5 bounties.
3. Build **Why Fidion** dialog and **Bounty Ledger** dialog.

---

## Open questions before I build

1. **KPI metrics**: Replace the current 4 KPIs with the prompt's exact set ($473K, 6, $8.4K, 47 mins), or **keep current 4 and add the spec's 4 as a second row**? The current ones are real (computed from DB); the spec's are static demo numbers.
2. **Agent Pane vs. Reasoning Terminal**: Replace the existing ReasoningTerminalSheet entirely with the new Agent Pane, or keep both (terminal as a "raw logs" tab inside the pane)?
3. **Signals table**: Replace the current SignalsFeed card list, or keep it on `/signals` and put the new table only on `/dashboard`?
4. **Scope**: Approve all 4 batches, or trim (e.g. skip Batch D's data migration and hardcode demo data in the frontend for speed)?

Tell me which of these you want and I'll proceed.

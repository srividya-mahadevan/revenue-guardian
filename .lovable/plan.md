# Fidion Enterprise Upgrade — Surgical Plan

Eight targeted updates. No rebuild. Existing routes, Supabase tables, and infrastructure stay intact.

---

## 1. Demo Tour z-index fix
**File:** `src/components/command-center/DemoTourNarrator.tsx`, `src/lib/demoTour.tsx`
- Narrator panel currently `z-[70]`, spotlight `z-[60]`. The sticky `AppLayout` header is `z-10` so that's fine, but Sheet/Dialog overlays from Radix sit at `z-50` and can collide. Bump narrator to `z-[100]` and spotlight to `z-[90]` so both always win.

## 2. Email "Reply" copy + Reply-To header
**File:** `supabase/functions/_shared/transactional-email-templates/waitlist-confirmation.tsx`
- Replace the "just hit reply" sentence with: *"You can reply directly to this email, or reach me anytime at hello@fidion.ca."*

**File:** `supabase/functions/send-transactional-email/index.ts`
- Add `reply_to: 'hello@fidion.ca'` field to the enqueue payload alongside `from`. (Process-email-queue forwards arbitrary payload fields to the email API; if `reply_to` isn't auto-honored, also surface it in the rendered HTML headers — confirmed by checking `process-email-queue/index.ts` during implementation.)
- Redeploy `send-transactional-email`.

## 3. LinkedIn → ZoomInfo / Bounce Logs scrub (SOC2 polish)
Replace every LinkedIn icon/string in:
- `src/components/command-center/AgentIntelligencePane.tsx` — Context Pulse: replace LinkedIn tile with **"ZoomInfo API"** (icon: `Database`) and add a fourth tile **"Bounce Logs"** (icon: `ShieldCheck`).
- `src/components/command-center/LiveOutbox.tsx` — drop `Linkedin` import; channel icon falls back to `Mail` always (or `MessageSquare` for non-email).
- `src/components/command-center/ProposedOutreachCard.tsx`, `ReasoningTerminalSheet.tsx`, `src/lib/outreach.ts`, `src/pages/Landing.tsx`, `src/pages/Philosophy.tsx` — remove all LinkedIn references; wherever a "LinkedIn" channel label is used, swap to "ZoomInfo Verified" or "Email (verified sender)".
- Update `channelLabel()` in `src/lib/outreach.ts` to drop the LinkedIn branch.

## 4. Agent Intelligence Pane → Zero-Liability Orchestrator
**File:** `src/components/command-center/AgentIntelligencePane.tsx`

Changes:
- Section title "Proposed Outreach" → **"The Rescue Kit"**.
- **New: 3-Pillar Radar Chart** above the Reasoning Log. Use Recharts `RadarChart` with axes **Usage**, **Sentiment**, **Contract**. Data derived from `signal.evidence` (map known evidence labels to pillars; default to mid-values when unknown). Compact ~200px tall, brand `--primary` stroke/fill.
- Primary CTA renamed: **"Stage in SFDC & Push to Slack"** (icon: `GitBranch` or `Send`).
- `handleApprove` rewired:
  - Mark signal `resolved = true` (keep existing query).
  - Mark `recovery_actions.status = 'staged'` (new status).
  - Toast: `toast.success("Rescue Kit routed to #revenue-alerts for approval")` with description listing account name + pillar(s) flagged.
  - Remove the "Personalized outreach sent via HubSpot API" copy and the auto-Outbox `__fidionMarkSent` call (no autonomous sends).
  - Keep the fly-out animation but reposition target to a new "Slack" pill.

## 5. Telemetry pillar dots in Signals Feed
**File:** `src/components/command-center/SignalsFeed.tsx`
- Add a **Telemetry** column rendered as three small dots inline in each row (between description and ARR). Helper `getActivePillars(signal)` inspects `signal.signal_type` + `evidence` to decide which of {Usage, Sentiment, Contract} are the leak source.
- Inactive dot: `bg-muted` 6px. Active dot: rose if severity='critical' else amber, with `animate-pulse` + soft glow (`shadow-[0_0_8px_currentColor]`).
- Tooltip on each dot names the pillar.

## 6. Dashboard polish & seeding
**New file:** `src/components/command-center/OnboardingChecklist.tsx`
- Collapsible card (using existing `Collapsible` primitive). Steps: Connect CRM, Review first leak, Approve Rescue Kit, Enable Slack alerts. Local-storage backed completion state. Mounted top-right of `src/pages/Index.tsx` in a 2-col grid above KPI bar.

**New file:** `src/components/command-center/LiveSignalSeeder.tsx`
- Hidden dev toggle: small `Zap` icon button in `AppLayout` header (only visible when `localStorage.getItem('fidion-dev')==='1'` OR `?dev=1` query). On click: call `supabase.from('signals').insert(...)` with a fabricated high-urgency row referencing a known account; the existing realtime/refetch will animate it in. Add a fade-up highlight ring via the existing `__fidionMarkSent` pattern (extend with `__fidionFlashSignal`).
- Insert the toggle into `AppLayout` header next to the Live indicator.

## 7. Recovery → ApprovalAuditLog
**File:** `src/pages/Recovery.tsx` + new `src/components/command-center/ApprovalAuditLog.tsx`
- Replace `LiveOutbox` rendering on the page with the new audit log table.
- Columns: **Timestamp · Account · Action Taken · Approving User · Compliance Status**.
- Source: `recovery_actions` joined to `accounts` + `signals`. Approving user pulled from a deterministic seed (e.g., CSM field on account or hashed account id → "Sarah Chen", "Marcus Patel", etc.). Compliance Status badges: "Verified via Clearbit", "ZoomInfo confirmed", "SOC2 audit trail".
- Keep the lifecycle sidebar but reframe as "Audit lifecycle".

## 8. Attribution → OutcomeTrackingView
**File:** `src/pages/Attribution.tsx` + new `src/components/command-center/OutcomeTrackingView.tsx`
- Hero metric block (large): **Incremental ARR Recovered** (front and center, from `attribution_metrics`).
- New "Recovery Ledger" table below: columns **Account Name · Signal Source · Milestones · Total ARR Saved**. Source: resolved `signals` joined to `accounts` + `recovery_actions`. Milestones rendered as a compact chip row (e.g., "Detected → Staged → Approved → Recovered").
- Keep the existing AttributionAudit component but demote to a side card titled "Treatment vs. Control".

---

## Technical notes
- **Recharts**: already installed (used in `chart.tsx`). No new deps.
- **Edge functions**: only `send-transactional-email` needs redeploy (item 2).
- **DB**: no schema changes. Item 6 inserts into existing `signals` table (already has public RLS update? — no, only SELECT/UPDATE policies exist). Need to add an INSERT policy for the demo seeder, or perform insert via an existing RPC. **Action:** add a `demo insert signals` RLS policy as a one-line migration so the dev seeder works.
- **No tables renamed, no auth changes, no email infra changes.**

## Files touched (summary)
- Edited: `DemoTourNarrator.tsx`, `demoTour.tsx`, `AgentIntelligencePane.tsx`, `SignalsFeed.tsx`, `LiveOutbox.tsx`, `ProposedOutreachCard.tsx`, `ReasoningTerminalSheet.tsx`, `outreach.ts`, `Landing.tsx`, `Philosophy.tsx`, `AppLayout.tsx`, `Index.tsx`, `Recovery.tsx`, `Attribution.tsx`, `waitlist-confirmation.tsx`, `send-transactional-email/index.ts`
- New: `OnboardingChecklist.tsx`, `LiveSignalSeeder.tsx`, `ApprovalAuditLog.tsx`, `OutcomeTrackingView.tsx`, one tiny migration for demo signal insert policy

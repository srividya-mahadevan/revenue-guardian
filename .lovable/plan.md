# Keep the Signals Feed Always Full

## Problem
All 8 seeded signals in the database are currently `resolved=true` (every single one). The Signals Feed filters to `resolved=false`, so the dashboard shows an empty feed. Each time a user clicks "Stage in SFDC & Push to Slack" in the Agent Intelligence pane, that signal flips to `resolved=true` permanently — meaning every demo session bleeds the feed dry and never refills it.

## Fix Strategy
Two-layer defense so the feed never empties:

### 1. Immediate reset (one-time SQL)
Run a migration that flips all 8 seeded signals back to `resolved=false` and clears the corresponding `recovery_actions.status` back to `queued`. Restores the dashboard immediately.

### 2. Auto-replenish loop (the real fix)
Change the demo behavior so the feed self-heals after every stage action. Two complementary mechanisms:

- **Soft-resolve in-session, not in DB**: In `AgentIntelligencePane.handleStage`, stop writing `resolved: true` to the `signals` table. Instead, only update `recovery_actions.status = 'staged'` and show the success toast. The signal stays "live" in the DB so the feed remains full across reloads and across sessions for everyone.
- **Hide-locally for visual feedback**: In `SignalsFeed`, track a session-only `Set<string>` of recently-staged signal ids in component state. When a signal is staged, animate it out of the feed locally (the existing `flying` animation). This preserves the satisfying "approve → it leaves the queue" feedback without permanently destroying data.
- **Auto-restore after 90 seconds**: After the local-hide, schedule a `setTimeout` that removes the id from the hidden set, so the signal pops back into the feed. This makes the demo feel alive — signals come back like a real ops queue.

### 3. Belt-and-suspenders: nightly DB reset (skipped)
We are intentionally NOT adding a cron/edge function for this. The two changes above make resets unnecessary — the DB never gets mutated to a permanent "empty" state in the first place.

## Files to change

**Migration (new):**
- `supabase/migrations/<timestamp>_reset_demo_signals.sql`
  - `UPDATE signals SET resolved = false WHERE id LIKE 'sig_%';`
  - `UPDATE recovery_actions SET status = 'queued', completed_at = NULL WHERE status IN ('staged','sent','completed');`

**`src/components/command-center/AgentIntelligencePane.tsx`:**
- Remove the `signals.update({ resolved: true })` call in `handleStage`.
- Keep only the `recovery_actions` status update + toast.
- Emit a custom window event `fidion:signal-staged` with the signal id so the feed can react.

**`src/components/command-center/SignalsFeed.tsx`:**
- Add a `useState<Set<string>>` for `locallyHidden` ids.
- Listen for the `fidion:signal-staged` window event; add the id to the set, then remove it after 90s via `setTimeout`.
- Filter the rendered list by `!locallyHidden.has(s.id)` in addition to existing filters.
- If `active.length === 0` at any moment (defensive), force-clear the hidden set so the feed never visually empties.

**`src/lib/demoTour.tsx`:** No changes needed — the tour's "approve" step still triggers the same handler, which now stages without resolving.

## Why this works
- DB stays canonical and full forever — every reload shows all 8 signals.
- Per-session UX still shows the "stage → disappear" beat for narrative punch.
- After 90s the signal returns, so even a long demo session never runs dry.
- Zero new infrastructure (no cron, no edge function, no extra table).
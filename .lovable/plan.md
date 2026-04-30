## What's broken

The page crashes when you open it because of a **React Rules of Hooks violation** in `src/components/command-center/AgentIntelligencePane.tsx`.

The component calls `useState`, `useMemo`, and `useEffect` at the top, then does an **early `return` when `signal` is null** (line 99–105), and *after* that early return calls **another `useState(false)` for `flying`** (line 113). The number of hooks called changes between renders → React throws:

> Rendered more hooks than during the previous render.

This trips the moment you click any signal in the feed (or any time the pane re-renders with/without a signal), taking the whole dashboard down.

A second, smaller issue: `useRecoveryActions` only selects `signal_type, severity, description` from the joined `signals` row, so the Live Outbox falls back to the placeholder "Quick check-in" subject and shows a blank body for every row — meaning the per-account unique drafts aren't actually visible.

## Fix plan

### 1. AgentIntelligencePane — move all hooks above the early return
- Move `const [flying, setFlying] = useState(false);` up next to the other `useState`/`useMemo`/`useEffect` calls (above the `if (!signal) return ...`).
- Keep the empty-sheet early return, but only after every hook has been called unconditionally.

### 2. useRecoveryActions — fetch the fields LiveOutbox actually needs
Update the `.select(...)` to include the draft fields and channel:
```
signals(signal_type, severity, description, draft_subject, draft_body, recommended_channel)
```
This makes each Outbox row render its real, hand-written draft and correct channel icon (Email vs LinkedIn) instead of the generic fallback.

### 3. Sanity sweep
- Quick read of `SignalsFeed` and the other components touched in the last two passes to make sure no other component has the same "hook after early return" pattern.
- Verify `recovered` column is present on `recovery_actions` (it's referenced in `LiveOutbox.normalize`); if missing, default to `false` in the normalize call instead of touching the DB.

## Acceptance
- Opening the dashboard no longer crashes.
- Clicking a signal opens the Agent Intelligence pane, reasoning steps stream in, and Approve & Send still triggers the fly-out animation + toast.
- `/recovery` Live Outbox shows 8 rows, each with a unique subject and unique serif-formatted body when expanded.
- No console errors, no TypeScript errors.

Approve to ship the fix.
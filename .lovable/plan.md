## Diagnosis

The outreach drafts in the Agent Pane "Rescue Kit" and the Live Outbox render correctly (both already use `whitespace-pre-line` + a serif font), but the **content** stored in the `signals.draft_body` column is malformed:

1. **No paragraph breaks** — 7 of 8 seeded drafts are a single 2–3 sentence blob with no `\n\n`. Rendered as one wall of text that looks like a Slack snippet, not an email.
2. **Hardcoded names instead of personalization tokens** — `sig_loom` says "Hey Daniel,", `sig_vercel` says "Hi Priya —", `sig_linear` says "Hi Mia —". The `personalizeDraft()` helper looks for `{firstName}` / `{Name}` / `{Company}` placeholders. Since none exist, the personalizer is a no-op and the names happen to match only by coincidence (and would be wrong if the decision-maker directory ever changed).
3. **No greeting / no sign-off** — emails open with "Saw the dip…" or "Renewal coming up…" with no salutation, and end abruptly with no signature. They don't read as outreach emails — they read as Slack messages.
4. **No subject-line/body separation in card** — minor, the card already shows Subject in the header. Fine.

The UI components themselves are correct. The fix is **data-only** (a migration that rewrites the 8 draft bodies) plus a tiny tweak to the renderer for safety.

## Changes

### 1. New migration — rewrite all 8 seeded drafts

For each `sig_*` signal, `UPDATE` `draft_body` to a properly formatted email:
- Greeting line using `{firstName}` token (so personalization actually fires)
- Blank line
- 1–2 short body paragraphs separated by blank lines
- Blank line
- Sign-off: `Best,\nSrividya` (matches the Fidion brand voice already used in the waitlist email)
- Use real `\n\n` paragraph breaks in the SQL string literal (Postgres `E'...'` escape syntax) so they survive into the column as actual newlines.

Example shape for `sig_loom`:
```
Hey {firstName},

Noticed your team has been comparing plans this week — three pricing visits in 48 hours, right after the stage flipped to negotiation.

Before you map out seats, there are two things teams your size usually miss in the first 30 days. Worth 15 minutes Thursday or Friday?

Best,
Srividya
```

All 8 signals get this treatment, each tailored to its scenario (usage drop, champion departure, missed demo, dormant trial, support spike, renewal, expansion). Each draft will be 3 short paragraphs + sign-off, ~60–90 words.

### 2. `src/lib/outreach.ts` — make personalizer slightly more defensive

- If `body` arrives without any `{firstName}` token (legacy data), prepend a `Hi {firstName},\n\n` greeting so nothing renders headless.
- If `body` lacks a sign-off, append `\n\nBest,\nSrividya`.
- Keep all existing replacements; this is purely an additive safety net so a future bad draft can't render as a single naked sentence again.

### 3. `src/components/command-center/ProposedOutreachCard.tsx` — minor render upgrade

- Switch the body element from `<p>` to `<div>` so paragraph breaks aren't fighting browser default `<p>` margins.
- Render body by splitting on `\n\n` and emitting one `<p>` per paragraph with proper spacing. This guarantees clean visual separation even if a draft sneaks in with weird whitespace.
- No layout/style changes besides paragraph spacing.

### 4. `src/components/command-center/LiveOutbox.tsx` — same paragraph-split treatment in the expanded body

Mirror the same split-on-`\n\n` rendering inside the `CollapsibleContent` so expanded outbox messages look like real emails too.

## Out of scope

- Demo tour, pillar radar, signals self-heal logic, audit log, recovery queue — all verified working in the last loop, no changes.
- No DB schema changes. No RLS changes. No edge function changes.
- No new dependencies.

## Files

**Created**
- `supabase/migrations/<timestamp>_rewrite_outreach_drafts.sql`

**Edited**
- `src/lib/outreach.ts`
- `src/components/command-center/ProposedOutreachCard.tsx`
- `src/components/command-center/LiveOutbox.tsx`

## Result

Every "Rescue Kit" draft and every Live Outbox message will render as a properly formatted email: greeting → 1–2 short paragraphs → sign-off, with real visible whitespace between blocks and the recipient's first name correctly substituted via the personalization layer.

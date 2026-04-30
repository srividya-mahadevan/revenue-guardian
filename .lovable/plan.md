## Goal

When someone submits the waitlist form, send two emails:
1. A warm confirmation to the person who joined ("Srividya from Fidion")
2. A notification to `hello@fidion.ca` so you know about every new signup

Both go through the verified `notify.digitaliqstrategy.com` sender domain.

## Steps

1. **Set up email infrastructure** (queue, suppression, retry handling) on top of the already-verified domain.

2. **Scaffold the transactional email Edge Function** (`send-transactional-email`) plus the unsubscribe page.

3. **Create two React Email templates** in `supabase/functions/_shared/transactional-email-templates/`:
   - `waitlist-confirmation.tsx` — sent to the new signup. Warm, brief, on-brand (Fidion dark theme accents on a white email body, signed "Srividya from Fidion"). Mentions they're on the early-access list and that the team will reach out soon. No CTA pressure.
   - `waitlist-admin-notification.tsx` — sent to `hello@fidion.ca`. Plain internal-style note: "New waitlist signup", email address, source, timestamp.
   - Register both in `registry.ts`.

4. **Wire the trigger** wherever the waitlist insert happens (the landing page form). After the successful `supabase.from('waitlist').insert(...)`, fire two `supabase.functions.invoke('send-transactional-email', ...)` calls in parallel — one per template — each with a stable `idempotencyKey` derived from the new row id so retries never double-send.

5. **Create the `/unsubscribe` page** the scaffold expects, styled to match the Fidion landing.

6. **Deploy** the Edge Function and confirm.

## Technical notes

- From: `Srividya from Fidion <noreply@notify.digitaliqstrategy.com>` (verified subdomain — required by the sender API; the display name is what the user sees).
- Admin email recipient: `hello@fidion.ca`.
- The user-facing confirmation will get the system-appended unsubscribe footer automatically (compliance). The admin notification will too — that's fine since it goes to your own inbox.
- Idempotency keys: `waitlist-confirm-${row.id}` and `waitlist-admin-${row.id}`.
- No changes to the `waitlist` table or RLS — the existing anon insert policy is sufficient; the Edge Function uses the service role.
- No new secrets required.

## Out of scope

- Bulk re-engagement / "early access is open!" blast emails — that's marketing and would need a dedicated provider.
- Editing the existing aggressive outreach drafts (separate thread).

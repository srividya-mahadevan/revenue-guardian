## Fidion Redesign — Revenue Recovery Command Center

Transform the app into a polished portfolio-grade product with a public marketing landing page, a relocated dashboard, a philosophy page, a metrics glossary, and a "Reasoning Terminal" drawer for signals — all on a light, emerald-accented, Inter + JetBrains Mono visual system.

---

### 1. Visual system (`src/index.css`, `tailwind.config.ts`, `index.html`)

- Light mode default. Set tokens:
  - `--background: 0 0% 100%` (white)
  - `--surface: 220 14% 98%` (#F9FAFB) — exposed as `bg-surface`
  - `--border: 220 13% 91%` (#E5E7EB)
  - `--foreground: 215 28% 17%` (slate-800)
  - `--muted-foreground: 215 16% 47%` (slate-500)
  - `--primary: 158 64% 40%` (emerald-600)
  - `--primary-foreground: 0 0% 100%`
  - `--ring: 158 64% 40%`
  - Sidebar tokens aligned to white surface, slate text, emerald active.
- Add font families via `<link>` in `index.html`: Inter (400/500/600/700) + JetBrains Mono (400/500/600).
- Extend Tailwind `fontFamily`: `sans: ['Inter', ...]`, `mono: ['JetBrains Mono', ...]`. Add `colors.surface`.
- Apply `font-sans` on `body`. Use `font-mono` on every `$` value, KPI numeral, and the Reasoning Terminal.

### 2. Routing & IA (`src/App.tsx`, new pages)

- `/` → new `Landing.tsx` (marketing, public).
- `/dashboard` → existing `Index.tsx` (Command Center overview).
- `/philosophy` → new `Philosophy.tsx`.
- Keep `/signals`, `/recovery`, `/playbooks`, `/attribution`, `/accounts`, `/demo`, `/settings`.
- Remove `/demo` from primary nav (keep route accessible) — replaced by the more cohesive Reasoning Terminal experience.

### 3. Sidebar grouping (`AppSidebar.tsx`)

Three `SidebarGroup`s with labels:

```text
Operate          Measure           Portfolio
- Overview       - Attribution     - Philosophy
- Signals        - Accounts
- Recovery       - Playbooks
                                   Settings (footer)
```

Logo links to `/` (landing). Active route uses emerald text + subtle emerald-50 background.

### 4. Landing page (`/`)

White background, max-w-6xl centered, Inter typography.

- **Top bar:** Fidion logo left, links (Philosophy, Dashboard) right, "Join Waitlist" emerald button.
- **Hero:**
  - H1: "Stop revenue from leaking. Quietly." (5xl, slate-900, tight tracking)
  - Sub: one-line positioning about the action gap.
  - Dual CTAs: emerald primary "Join the Waitlist" (opens inline email form → inserts to `waitlist`); ghost "Explore the Command Center" → `/dashboard`.
  - Subtle emerald gradient blur behind hero.
- **Proof section:** 3 cards (Detect / Heal / Recover) with line icons, slate text, emerald header accents, copy from the brief.
- **Footer:** small, links to Philosophy + Dashboard.

Waitlist form uses Sonner for success/error toast, validates email, disables on submit.

### 5. Philosophy page (`/philosophy`)

Renders inside `AppLayout`. Long-form article layout, max-w-3xl, generous line-height.
- H1 emerald-600, H2 emerald-600, body slate-800.
- Copy taken verbatim from the brief (no dashes/hyphens; spelled-out style preserved).
- Mono pull-quotes for the three section names ("Action Gap", "Self healing CRM", "Outcome as a Service").

### 6. Metrics glossary side sheet (top bar)

- New component `MetricsGlossarySheet.tsx` using `@/components/ui/sheet`.
- Trigger: `BookOpen` icon button placed in `AppLayout` header next to the Live indicator. Tooltip: "Metrics & math".
- Sheet (right side) lists every metric with definition + formula in mono:
  - Active risk signals, ARR at risk (`Σ accounts.arr_usd where signal.resolved=false`)
  - Urgency score (`severity_weight × recency_decay(detected_at)`)
  - Recovery rate (`recovered / total_actions`)
  - Incremental ARR (`(treatment_rate − control_rate) × treatment_arr`)
  - Bounty (`arr_usd × bounty_pct`)
- Replace per-section `SectionExplainer` banners on Index with reliance on this glossary + existing `HelpTooltip`s (keep tooltips).

### 7. Reasoning Terminal drawer (Wow moment)

- New `ReasoningTerminalSheet.tsx`. Opens from clicking any signal row in `SignalsFeed`, `Signals.tsx`, or recovery item.
- Layout: right-side `Sheet`, width ~640px.
  - Header: account name, ARR (mono), cohort badge, urgency pill.
  - Body: a "terminal" panel — `bg-slate-100`, rounded, padding, `font-mono text-xs text-slate-800`. Lines stream in (staggered render) like:
    ```text
    [t+0.0s] signal.detected  type=usage_drop severity=high
    [t+0.4s] context.fetch    crm=salesforce account=Acme
    [t+0.9s] data.heal        linkedin.match=ok owner_email=updated
    [t+1.3s] playbook.select  name="Usage Drop Recovery" channel=email
    [t+1.7s] guardrail.check  cooloff=ok blocklist=clear
    [t+2.1s] action.draft     tone=advisory length=short
    [t+2.4s] action.queue     status=queued bounty=$1,240
    ```
  - Below: a small "What this means" plain-English paragraph, slate-600.
  - Footer: ghost "Close", emerald "Approve & Send" (disabled, demo-only with toast "Demo mode — action simulated").

`SignalsFeed` rows become buttons that set the selected signal in local state and open the sheet.

### 8. KPI bar refresh (`KpiBar.tsx`)

- Numbers in `font-mono`, larger (text-3xl), slate-900.
- Replace primary-tinted icon chips with emerald-50 / emerald-600.
- Add a thin emerald sparkline placeholder (static SVG using attribution + signals counts) under the Incremental ARR card to add product polish.

### 9. Backend — waitlist table

Migration:

```sql
create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text default 'landing',
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;

-- Public demo: allow anonymous inserts, no reads.
create policy "anyone can join waitlist"
  on public.waitlist for insert to anon, authenticated
  with check (true);
```

No SELECT policy → emails are write-only from the client (mitigates the public-data concern for this one table while keeping the rest of the demo public as previously accepted).

Landing form inserts via `supabase.from('waitlist').insert({ email, source: 'landing' })`, handles unique-violation gracefully ("You're already on the list").

### 10. Files to add / change

**Add**
- `src/pages/Landing.tsx`
- `src/pages/Philosophy.tsx`
- `src/components/landing/WaitlistForm.tsx`
- `src/components/command-center/MetricsGlossarySheet.tsx`
- `src/components/command-center/ReasoningTerminalSheet.tsx`

**Edit**
- `src/index.css` — light tokens, emerald primary, surface var
- `tailwind.config.ts` — fonts, surface color
- `index.html` — Inter + JetBrains Mono `<link>`s, update `<title>`/meta
- `src/App.tsx` — add `/landing` (`/`), move dashboard to `/dashboard`, add `/philosophy`
- `src/components/command-center/AppSidebar.tsx` — three groups, emerald active state, logo links to `/`
- `src/components/command-center/AppLayout.tsx` — add glossary trigger in header, mono numerals
- `src/components/command-center/KpiBar.tsx` — mono numerals, emerald chips, sparkline
- `src/components/command-center/SignalsFeed.tsx` — clickable rows opening Reasoning Terminal
- `src/pages/Index.tsx` — drop `SectionExplainer` (replaced by glossary), keep grid

**Untouched**
- All hooks, `lib/`, existing `/recovery`, `/accounts`, `/playbooks`, `/attribution`, `/demo`, `/settings` page bodies (they inherit the new visual system automatically).

### 11. UX guarantees

- Every existing route still works; users landing on `/` see marketing, one click to product.
- Sidebar `Portfolio › Philosophy` makes the brand thinking discoverable for a YC reviewer.
- Glossary icon in header gives the "what does this number mean?" answer site-wide.
- Reasoning Terminal turns an abstract dashboard into a visible, narrated agent — the portfolio wow moment.
- Waitlist captures real intent without exposing emails publicly.

---

Approve to implement, or tell me which sections to trim (e.g. skip sparkline, defer glossary, keep `/` as dashboard).

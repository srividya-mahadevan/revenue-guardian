## Plan: make the app easier to understand and add a demo version

I’ll make the Command Center self-explanatory by adding hoverable question-mark help to each section, expanding the left menu into clearer sections, and adding a dedicated demo mode.

### 1. Restore visibility and prevent blank screens

Before adding the clarity improvements, I’ll make sure the app can’t go blank from one bad data value.

- Harden the recovery status logic so values like `recovered` or any unexpected future status do not crash the page.
- Add a simple app-level fallback screen so if a component errors, the user sees a helpful message instead of nothing.
- Add visible loading, empty, and error states to the main dashboard cards.

### 2. Add question-mark help icons to every major section

Each main card/section will get a small `?` icon in the header. Hovering it will explain what the section means in plain English.

Sections to update:

- **KPI cards**
  - Active accounts
  - Open signals
  - Recovery actions
  - Incremental ARR

- **Live Signals**
  - Explains what a signal is.
  - Explains urgency score, critical/warning/info, and why the signal appears.

- **Recovery Queue**
  - Explains what each recovery action is.
  - Explains each status:
    - Queued
    - Delivered
    - Opened
    - Replied
    - Recovered
  - Explains that “Execute Recovery” simulates the recovery workflow in the demo.

- **Attribution Audit**
  - Explains treatment vs. control cohorts.
  - Explains the revenue formula:
    ```text
    Incremental ARR = (Treatment recovery rate - Control recovery rate) × Treatment ARR at risk
    ```
  - Explains that this is meant to estimate revenue recovered because of Fidion, not revenue that would have recovered anyway.

- **Playbook Activity**
  - Explains what a playbook is.
  - Explains the funnel bars and each stage.

- **Settings**
  - Explains playbook toggles.
  - Explains bounty percentage.
  - Explains cohorts and attribution configuration.

### 3. Add more sections to the left sidebar menu

I’ll expand the left menu so the app feels easier to navigate and less like everything is hidden on one page.

New sidebar structure:

```text
Command Center
- Overview
- Live Signals
- Recovery Queue
- Playbooks
- Attribution
- Accounts & Cohorts
- Demo Mode
- Settings
```

These can be implemented as separate routes/pages or as route anchors, depending on what best fits the existing layout. I’ll keep the current Command Center as the main overview and add focused pages for the key sections.

Recommended pages:

- `/` — Overview dashboard
- `/signals` — Dedicated signals explanation and feed
- `/recovery` — Dedicated recovery queue and status guide
- `/playbooks` — Playbook activity and configuration context
- `/attribution` — Attribution audit with formula explanations
- `/accounts` — Account list, ARR, health score, and cohort split
- `/demo` — Guided demo version
- `/settings` — Existing settings page, improved with explanations

### 4. Add a guided demo version

I’ll add a dedicated **Demo Mode** page that is designed for someone seeing the product for the first time.

Demo Mode will include:

- A short “What you’re looking at” intro.
- Step-by-step demo cards:
  1. A risk signal is detected.
  2. Fidion prioritizes it by urgency.
  3. A recovery playbook is selected.
  4. The recovery action is executed.
  5. Engagement moves through delivered/opened/replied.
  6. Attribution estimates recovered ARR.
- A sample “Run demo” button that simulates the recovery status progression locally.
- Clear explanations beside the demo data so it works as a sales/demo walkthrough.

### 5. Improve wording across the app

I’ll revise confusing labels into clearer product language.

Examples:

- “Open signals” becomes easier to understand as “Active risk signals.”
- “Treatment recovery rate” gets supporting text explaining that this is the group using Fidion.
- “Control recovery rate” gets supporting text explaining that this is the comparison group.
- “Bounty” gets explained as the percentage incentive tied to recovered ARR.

### Technical details

I’ll use existing UI patterns and components already in the project:

- `Tooltip`, `TooltipTrigger`, and `TooltipContent` for question-mark help icons.
- `Card`, `Badge`, `Button`, and `Skeleton` for the explanatory UI.
- Existing app layout and sidebar components.
- New page components for the additional left-menu sections.
- Existing data hooks where possible, with local simulated state for the demo route.

Likely files to update/create:

- `src/App.tsx`
- `src/pages/Index.tsx`
- `src/pages/Signals.tsx`
- `src/pages/Recovery.tsx`
- `src/pages/Playbooks.tsx`
- `src/pages/Attribution.tsx`
- `src/pages/Accounts.tsx`
- `src/pages/Demo.tsx`
- `src/pages/Settings.tsx`
- `src/components/command-center/AppSidebar.tsx`
- `src/components/command-center/KpiBar.tsx`
- `src/components/command-center/SignalsFeed.tsx`
- `src/components/command-center/RecoveryQueue.tsx`
- `src/components/command-center/AttributionAudit.tsx`
- `src/components/command-center/PlaybookActivity.tsx`
- New shared helper component, likely `SectionHelp` or `HelpTooltip`, for reusable `?` icons.

No database changes are needed for this. The demo version can run from existing seeded data plus local simulated state.
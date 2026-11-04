
-- 1. Allow demo to update signals and recovery_actions (demo: no auth)
CREATE POLICY "demo update signals" ON public.signals FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "demo update recovery_actions" ON public.recovery_actions FOR UPDATE USING (true) WITH CHECK (true);

-- 2. Add demo content columns to signals
ALTER TABLE public.signals
  ADD COLUMN IF NOT EXISTS account_domain text,
  ADD COLUMN IF NOT EXISTS arr_at_stake numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS recommended_channel text,
  ADD COLUMN IF NOT EXISTS recommended_playbook text,
  ADD COLUMN IF NOT EXISTS confidence numeric,
  ADD COLUMN IF NOT EXISTS draft_subject text,
  ADD COLUMN IF NOT EXISTS draft_body text,
  ADD COLUMN IF NOT EXISTS evidence jsonb,
  ADD COLUMN IF NOT EXISTS reasoning jsonb,
  ADD COLUMN IF NOT EXISTS self_heal_action text,
  ADD COLUMN IF NOT EXISTS neglect_timeline jsonb;

-- 3. Reseed: clear dependent rows first
DELETE FROM public.recovery_actions;
DELETE FROM public.signals;
DELETE FROM public.accounts;

-- 4. Seed 8 SaaS accounts (the canonical Fidion demo set)
INSERT INTO public.accounts (id, name, arr_usd, cohort, health_score, csm, industry) VALUES
  ('acc_loom',    'Beacon Collaboration',    96000, 'treatment', 38, 'A. Patel',  'Video / Collaboration'),
  ('acc_vercel',  'Atlas Platform',  84000, 'treatment', 44, 'M. Chen',   'Developer Infrastructure'),
  ('acc_retool',  'Northwind Analytics',  72000, 'treatment', 51, 'S. Okafor', 'Internal Tools'),
  ('acc_linear',  'Cobalt Logistics',  64000, 'treatment', 42, 'A. Patel',  'Project Management'),
  ('acc_notion',  'Sparrow Docs',  58000, 'control',   55, 'M. Chen',   'Productivity'),
  ('acc_ramp',    'Brightpath HR',    49000, 'treatment', 60, 'S. Okafor', 'Fintech'),
  ('acc_mercury', 'Lumen Billing', 38000, 'control',   62, 'A. Patel',  'Fintech'),
  ('acc_figma',   'Harbor Health Cloud',   24000, 'treatment', 70, 'M. Chen',   'Design');

-- 5. Seed signals (narrative rich)
INSERT INTO public.signals (
  id, account_id, signal_type, severity, urgency_score, description, detected_at, resolved,
  account_domain, arr_at_stake, recommended_channel, recommended_playbook, confidence,
  draft_subject, draft_body, evidence, reasoning, self_heal_action, neglect_timeline
) VALUES
  ('sig_loom', 'acc_loom', 'pricing_intent', 'critical', 94,
   'Champion visited the pricing page 3 times in 48h after a stage change',
   now() - interval '2 hours', false,
   'beacon.example', 96000, 'email', 'Pricing Intent Escalation', 0.91,
   'Quick check on your Beacon Collaboration rollout',
   'Hey Daniel,\n\nNoticed your team has been comparing plans this week. Before you map seats, want to share two things teams your size usually miss in the first 30 days.\n\nFifteen minutes — Thursday or Friday?',
   '[{"label":"Pricing visits","value":"3 in 48h","weight":0.92},{"label":"Stage change","value":"Eval → Negotiation","weight":0.85},{"label":"Champion seniority","value":"VP Eng","weight":0.78}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"hubspot.deal_stage_changed=negotiation"},{"t":"00:01","label":"context.fetch","detail":"crm=hubspot account=Beacon Collaboration owner_email=stale"},{"t":"00:02","label":"data.heal","detail":"linkedin.match=ok title=updated owner=refreshed"},{"t":"00:03","label":"timeline.scan","detail":"last_touch=11d open_threads=0 pricing_visits=3"},{"t":"00:04","label":"playbook.select","detail":"Pricing Intent Escalation channel=email confidence=0.91"},{"t":"00:05","label":"action.draft","detail":"5 personalization fields, advisory tone"}]'::jsonb,
   'Updating CRM: Outdated owner (Sara K. → Daniel R., VP Eng)',
   '[{"d":-14,"v":12},{"d":-12,"v":18},{"d":-10,"v":22},{"d":-8,"v":28},{"d":-6,"v":34},{"d":-4,"v":48},{"d":-2,"v":72},{"d":0,"v":94}]'::jsonb),

  ('sig_vercel', 'acc_vercel', 'exec_change', 'critical', 89,
   'Champion left for new role; successor identified but no handoff opened',
   now() - interval '6 hours', false,
   'atlas.example', 84000, 'linkedin', 'Champion Departure Bridge', 0.88,
   'A warm intro for the Atlas Platform handoff',
   'Hi Priya — congrats on the Director seat. I worked closely with Daniel on rollout. Want to share the playbook that got 80% of the team active so you can pick up where he left off.',
   '[{"label":"LinkedIn role change","value":"Daniel → new co.","weight":0.94},{"label":"Successor identified","value":"Priya B · Director","weight":0.81},{"label":"Renewal proximity","value":"92 days","weight":0.66}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"linkedin.role_change champion=Daniel"},{"t":"00:01","label":"context.fetch","detail":"crm=salesforce account=Atlas Platform"},{"t":"00:02","label":"data.heal","detail":"updating champion → Priya B (Director)"},{"t":"00:03","label":"risk.score","detail":"champion_gap during active rollout = critical"},{"t":"00:04","label":"playbook.select","detail":"Champion Departure Bridge confidence=0.88"},{"t":"00:05","label":"action.draft","detail":"linkedin-native tone, advisory"}]'::jsonb,
   'Updating CRM: Champion field outdated (Daniel K. → Priya B., Director)',
   '[{"d":-14,"v":20},{"d":-12,"v":24},{"d":-10,"v":31},{"d":-8,"v":38},{"d":-6,"v":52},{"d":-4,"v":61},{"d":-2,"v":78},{"d":0,"v":89}]'::jsonb),

  ('sig_retool', 'acc_retool', 'usage_drop', 'critical', 86,
   'Weekly active editors dropped 62% over 21 days',
   now() - interval '11 hours', false,
   'northwind.example', 72000, 'email', 'Usage Drop Recovery', 0.84,
   'Saw the dip — three quick fixes',
   'Hey team — your weekly editors fell off after the SSO change. Most likely culprits are group sync and audit lag. Happy to send the 3-line config that fixes both.',
   '[{"label":"WAU drop","value":"-62% / 21d","weight":0.93},{"label":"SSO change","value":"deployed 18d ago","weight":0.74},{"label":"Support tickets","value":"+4 (auth)","weight":0.55}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"product.wau_delta=-62%"},{"t":"00:01","label":"context.fetch","detail":"correlate=sso_config_change"},{"t":"00:02","label":"data.heal","detail":"merge duplicate workspace records"},{"t":"00:03","label":"playbook.select","detail":"Usage Drop Recovery confidence=0.84"},{"t":"00:04","label":"action.draft","detail":"include 3-line config snippet"}]'::jsonb,
   'Healing: Merged 2 duplicate workspace records (northwind/prod)',
   '[{"d":-21,"v":8},{"d":-18,"v":12},{"d":-15,"v":22},{"d":-12,"v":34},{"d":-9,"v":48},{"d":-6,"v":62},{"d":-3,"v":75},{"d":0,"v":86}]'::jsonb),

  ('sig_linear', 'acc_linear', 'missed_demo', 'high', 76,
   'Stakeholder no-show on second demo; topic was warehouse routing',
   now() - interval '1 day', false,
   'cobalt.example', 64000, 'email', 'Missed Demo Recovery', 0.82,
   'Same-day reschedule for the demo we missed',
   'Hi Mia — sorry we crossed wires this morning. I pulled together a 6-min walkthrough on the warehouse routing flow we were going to walk through. Want me to hold the same slot Friday?',
   '[{"label":"Demo missed","value":"Today, 9:00 AM PT","weight":0.88},{"label":"Prior attendance","value":"First miss","weight":0.42},{"label":"Topic of interest","value":"Warehouse routing","weight":0.71}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"calendar.no_show meeting=demo_v2"},{"t":"00:01","label":"context.fetch","detail":"prior_attendance=clean intent_topic=warehouse_routing"},{"t":"00:02","label":"playbook.select","detail":"Missed Demo Recovery confidence=0.82"},{"t":"00:03","label":"action.draft","detail":"include async walkthrough + same-day reschedule"}]'::jsonb,
   'Updating CRM: Logged no-show + auto-attached topic tag (warehouse_routing)',
   '[{"d":-14,"v":18},{"d":-12,"v":20},{"d":-10,"v":24},{"d":-8,"v":28},{"d":-6,"v":36},{"d":-4,"v":48},{"d":-2,"v":62},{"d":0,"v":76}]'::jsonb),

  ('sig_ramp', 'acc_ramp', 'dormant_trial', 'high', 70,
   'Trial seats provisioned 14 days ago; only 2 of 25 logged in',
   now() - interval '1 day 4 hours', false,
   'brightpath.example', 49000, 'email', 'Dormant Trial Activation', 0.79,
   'Kicking off your Brightpath HR pilot the right way',
   'Most teams that get to 8+ active seats in week one convert. You are at 2. Want me to send the 30-min activation playbook the closest comparable team used?',
   '[{"label":"Activation","value":"2/25 seats","weight":0.86},{"label":"Trial age","value":"14 days","weight":0.62},{"label":"Champion engaged","value":"Yes","weight":0.55}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"product.trial_inactivity threshold=12d"},{"t":"00:01","label":"context.fetch","detail":"comparable_cohort=fintech-seed"},{"t":"00:02","label":"playbook.select","detail":"Dormant Trial Activation confidence=0.79"},{"t":"00:03","label":"action.draft","detail":"attach activation playbook PDF"}]'::jsonb,
   'Healing: Refreshed 3 stale contact emails via LinkedIn cross-ref',
   '[{"d":-14,"v":22},{"d":-12,"v":24},{"d":-10,"v":28},{"d":-8,"v":34},{"d":-6,"v":44},{"d":-4,"v":52},{"d":-2,"v":62},{"d":0,"v":70}]'::jsonb),

  ('sig_notion', 'acc_notion', 'support_spike', 'medium', 54,
   '4x normal support volume from 2 admins this week',
   now() - interval '2 days', false,
   'sparrowdocs.example', 58000, 'email', 'Support Spike Triage', 0.71,
   'Spotted a pattern in your support tickets',
   'Hi — three of your recent tickets share a root cause (permission inheritance). Sending a one-pager that resolves it in under 5 min.',
   '[{"label":"Ticket volume","value":"4x baseline","weight":0.74},{"label":"Distinct issues","value":"1 root cause","weight":0.66},{"label":"Admins affected","value":"2","weight":0.41}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"zendesk.volume_anomaly=4x"},{"t":"00:01","label":"context.cluster","detail":"root_cause=permission_inheritance"},{"t":"00:02","label":"playbook.select","detail":"Support Spike Triage confidence=0.71"}]'::jsonb,
   'Healing: Auto-linked 3 tickets to root-cause record',
   '[{"d":-14,"v":12},{"d":-12,"v":14},{"d":-10,"v":18},{"d":-8,"v":22},{"d":-6,"v":28},{"d":-4,"v":36},{"d":-2,"v":46},{"d":0,"v":54}]'::jsonb),

  ('sig_mercury', 'acc_mercury', 'renewal_risk', 'medium', 48,
   'Renewal in 60 days; finance contact has not engaged in 21 days',
   now() - interval '3 days', false,
   'lumenbilling.example', 38000, 'email', 'Renewal Reactivation', 0.68,
   'Pre-renewal value recap for your team',
   'Renewal coming up in 60 days. Want a 1-pager showing what your team actually used (and what you paid for but did not)? Helps the finance approval.',
   '[{"label":"Renewal proximity","value":"60 days","weight":0.7},{"label":"Finance silence","value":"21 days","weight":0.62},{"label":"Usage trend","value":"Flat","weight":0.4}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"renewal_window<=60d"},{"t":"00:01","label":"context.fetch","detail":"finance_contact engagement=stale"},{"t":"00:02","label":"playbook.select","detail":"Renewal Reactivation confidence=0.68"}]'::jsonb,
   'Updating CRM: Verified finance contact still active (LinkedIn confirmed)',
   '[{"d":-14,"v":10},{"d":-12,"v":12},{"d":-10,"v":16},{"d":-8,"v":20},{"d":-6,"v":26},{"d":-4,"v":32},{"d":-2,"v":40},{"d":0,"v":48}]'::jsonb),

  ('sig_figma', 'acc_figma', 'engagement_lift', 'low', 32,
   'New designer onboarded 3 collaborators in week 1 — expansion signal',
   now() - interval '5 days', false,
   'harborhealth.example', 24000, 'email', 'Expansion Nudge', 0.61,
   'Quick note on your Harbor Health Cloud usage',
   'Saw your team added 3 collaborators this week. If you are at 8+ seats by month end, the team plan is usually the right move.',
   '[{"label":"Seat growth","value":"+3 / 7d","weight":0.6},{"label":"File creation","value":"+40%","weight":0.5},{"label":"Plan headroom","value":"2 seats left","weight":0.55}]'::jsonb,
   '[{"t":"00:00","label":"signal.detected","detail":"product.seat_growth_anomaly"},{"t":"00:01","label":"playbook.select","detail":"Expansion Nudge confidence=0.61"}]'::jsonb,
   'Healing: Linked new seats to parent workspace billing entity',
   '[{"d":-14,"v":6},{"d":-12,"v":8},{"d":-10,"v":10},{"d":-8,"v":14},{"d":-6,"v":18},{"d":-4,"v":22},{"d":-2,"v":28},{"d":0,"v":32}]'::jsonb);

-- 6. Seed a couple of in-flight recovery actions so the queue isn't empty
INSERT INTO public.recovery_actions (id, signal_id, account_id, playbook_id, status, recovered, bounty_pct, bounty_amount_usd, created_at) VALUES
  ('ra_retool',  'sig_retool',  'acc_retool',  NULL, 'queued',    false, 2.0, 1440, now() - interval '8 hours'),
  ('ra_linear',  'sig_linear',  'acc_linear',  NULL, 'delivered', false, 2.0, 1280, now() - interval '20 hours'),
  ('ra_ramp',    'sig_ramp',    'acc_ramp',    NULL, 'opened',    false, 2.0,  980, now() - interval '1 day');

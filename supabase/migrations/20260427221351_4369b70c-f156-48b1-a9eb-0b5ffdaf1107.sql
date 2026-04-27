-- ============================================================
-- FIDION COMMAND CENTER — schema + seed
-- ============================================================

-- Playbooks
CREATE TABLE public.playbooks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL,
  channel TEXT NOT NULL,
  default_bounty_pct NUMERIC NOT NULL DEFAULT 2.0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Accounts
CREATE TABLE public.accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  arr_usd NUMERIC NOT NULL DEFAULT 0,
  cohort TEXT NOT NULL DEFAULT 'control',  -- 'treatment' | 'control'
  industry TEXT,
  csm TEXT,
  health_score INT NOT NULL DEFAULT 70,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Signals
CREATE TABLE public.signals (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  signal_type TEXT NOT NULL,
  severity TEXT NOT NULL,  -- 'critical' | 'warning' | 'info'
  description TEXT NOT NULL,
  urgency_score INT NOT NULL DEFAULT 0,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved BOOLEAN NOT NULL DEFAULT false
);

-- Recovery actions
CREATE TABLE public.recovery_actions (
  id TEXT PRIMARY KEY,
  signal_id TEXT NOT NULL REFERENCES public.signals(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES public.accounts(id) ON DELETE CASCADE,
  playbook_id TEXT REFERENCES public.playbooks(id),
  status TEXT NOT NULL DEFAULT 'queued', -- queued|delivered|opened|replied|recovered
  bounty_pct NUMERIC NOT NULL DEFAULT 2.0,
  bounty_amount_usd NUMERIC NOT NULL DEFAULT 0,
  recovered BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ
);

-- Sent log
CREATE TABLE public.sent_log (
  id TEXT PRIMARY KEY,
  recovery_action_id TEXT NOT NULL REFERENCES public.recovery_actions(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  event TEXT NOT NULL, -- delivered|opened|replied
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Attribution metrics (rolling)
CREATE TABLE public.attribution_metrics (
  id TEXT PRIMARY KEY,
  period_label TEXT NOT NULL,
  treatment_recovery_rate NUMERIC NOT NULL,
  control_recovery_rate NUMERIC NOT NULL,
  treatment_arr_usd NUMERIC NOT NULL,
  control_arr_usd NUMERIC NOT NULL,
  incremental_arr_usd NUMERIC NOT NULL,
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- RLS — public read, no writes from client (demo)
-- ============================================================
ALTER TABLE public.playbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recovery_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sent_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attribution_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "demo read playbooks" ON public.playbooks FOR SELECT USING (true);
CREATE POLICY "demo read accounts" ON public.accounts FOR SELECT USING (true);
CREATE POLICY "demo read signals" ON public.signals FOR SELECT USING (true);
CREATE POLICY "demo read recovery_actions" ON public.recovery_actions FOR SELECT USING (true);
CREATE POLICY "demo read sent_log" ON public.sent_log FOR SELECT USING (true);
CREATE POLICY "demo read attribution_metrics" ON public.attribution_metrics FOR SELECT USING (true);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Playbooks
INSERT INTO public.playbooks (id, name, description, trigger_type, channel, default_bounty_pct) VALUES
  ('pb_exec_change', 'Exec Change Recovery', 'Champion or exec sponsor leaves the account', 'exec_change', 'email', 3.0),
  ('pb_usage_drop', 'Usage Drop Recovery', 'Sustained 30%+ usage decline over 14d', 'usage_drop', 'email', 2.0),
  ('pb_renewal_risk', 'Renewal Risk Recovery', 'Renewal <60d with low engagement', 'renewal_risk', 'multi', 2.5),
  ('pb_support_spike', 'Support Spike Recovery', 'Critical ticket volume spike', 'support_spike', 'slack', 1.5);

-- Accounts (mix of treatment + control cohorts)
INSERT INTO public.accounts (id, name, arr_usd, cohort, industry, csm, health_score) VALUES
  ('acc_acme', 'Acme Corp', 240000, 'treatment', 'SaaS', 'Maya Chen', 42),
  ('acc_north', 'Northwind Trading', 180000, 'treatment', 'Logistics', 'Jordan Park', 55),
  ('acc_globex', 'Globex Industries', 320000, 'treatment', 'Manufacturing', 'Maya Chen', 38),
  ('acc_initech', 'Initech', 96000, 'control', 'Fintech', 'Sam Liu', 61),
  ('acc_umbrella', 'Umbrella Health', 410000, 'treatment', 'Healthtech', 'Jordan Park', 48),
  ('acc_stark', 'Stark Labs', 150000, 'control', 'R&D', 'Sam Liu', 70),
  ('acc_wayne', 'Wayne Logistics', 275000, 'treatment', 'Logistics', 'Maya Chen', 51),
  ('acc_soylent', 'Soylent Foods', 88000, 'control', 'CPG', 'Jordan Park', 65);

-- Signals
INSERT INTO public.signals (id, account_id, signal_type, severity, description, urgency_score, detected_at) VALUES
  ('sig_001', 'acc_acme', 'exec_change', 'critical', 'VP Eng (champion) departed — LinkedIn confirmed', 92, now() - interval '2 hours'),
  ('sig_002', 'acc_globex', 'usage_drop', 'critical', 'Daily active seats down 47% over 14d', 88, now() - interval '6 hours'),
  ('sig_003', 'acc_umbrella', 'renewal_risk', 'critical', 'Renewal in 41d, no exec engagement in 60d', 85, now() - interval '1 day'),
  ('sig_004', 'acc_north', 'usage_drop', 'warning', 'API call volume down 22%', 64, now() - interval '3 hours'),
  ('sig_005', 'acc_wayne', 'support_spike', 'warning', '4 P1 tickets in 48h', 58, now() - interval '12 hours'),
  ('sig_006', 'acc_acme', 'support_spike', 'info', 'Ticket sentiment trending negative', 35, now() - interval '4 days');

-- Recovery actions (with playbook backfill)
INSERT INTO public.recovery_actions (id, signal_id, account_id, playbook_id, status, bounty_pct, bounty_amount_usd, recovered, created_at, completed_at) VALUES
  ('ra_001', 'sig_001', 'acc_acme', 'pb_exec_change', 'replied', 3.0, 7200, true, now() - interval '1 hour', now() - interval '20 min'),
  ('ra_002', 'sig_002', 'acc_globex', 'pb_usage_drop', 'opened', 2.0, 6400, false, now() - interval '5 hours', NULL),
  ('ra_003', 'sig_003', 'acc_umbrella', 'pb_renewal_risk', 'delivered', 2.5, 10250, false, now() - interval '20 hours', NULL),
  ('ra_004', 'sig_004', 'acc_north', 'pb_usage_drop', 'recovered', 2.0, 3600, true, now() - interval '2 hours', now() - interval '30 min'),
  ('ra_005', 'sig_005', 'acc_wayne', 'pb_support_spike', 'queued', 1.5, 4125, false, now() - interval '10 hours', NULL),
  ('ra_006', 'sig_006', 'acc_acme', 'pb_support_spike', 'recovered', 1.5, 3600, true, now() - interval '3 days', now() - interval '2 days');

-- Sent log
INSERT INTO public.sent_log (id, recovery_action_id, channel, event, occurred_at) VALUES
  ('sl_001', 'ra_001', 'email', 'delivered', now() - interval '55 min'),
  ('sl_002', 'ra_001', 'email', 'opened', now() - interval '40 min'),
  ('sl_003', 'ra_001', 'email', 'replied', now() - interval '20 min'),
  ('sl_004', 'ra_002', 'email', 'delivered', now() - interval '4 hours'),
  ('sl_005', 'ra_002', 'email', 'opened', now() - interval '2 hours'),
  ('sl_006', 'ra_003', 'email', 'delivered', now() - interval '18 hours'),
  ('sl_007', 'ra_004', 'email', 'delivered', now() - interval '110 min'),
  ('sl_008', 'ra_004', 'email', 'opened', now() - interval '90 min'),
  ('sl_009', 'ra_004', 'email', 'replied', now() - interval '50 min');

-- Attribution metrics (last 30d)
INSERT INTO public.attribution_metrics (id, period_label, treatment_recovery_rate, control_recovery_rate, treatment_arr_usd, control_arr_usd, incremental_arr_usd) VALUES
  ('am_30d', 'Last 30 days', 0.41, 0.18, 1575000, 334000, 362250);

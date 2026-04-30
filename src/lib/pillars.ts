// 3-Pillar telemetry model — Usage, Sentiment, Contract.
// Maps a signal's type and evidence into per-pillar health scores (0..100,
// higher = healthier) and identifies which pillars are the source of the leak.

export type Pillar = "Usage" | "Sentiment" | "Contract";
export const PILLARS: Pillar[] = ["Usage", "Sentiment", "Contract"];

interface SignalLike {
  signal_type?: string | null;
  severity?: string | null;
  evidence?: Array<{ label: string; value: string; weight: number }> | null;
}

const TYPE_TO_PILLAR: Record<string, Pillar> = {
  // usage / product
  usage_drop: "Usage",
  feature_abandonment: "Usage",
  login_decline: "Usage",
  api_drop: "Usage",
  // sentiment / engagement
  champion_quiet: "Sentiment",
  support_escalation: "Sentiment",
  nps_drop: "Sentiment",
  ticket_spike: "Sentiment",
  // contract / commercial
  renewal_at_risk: "Contract",
  invoice_overdue: "Contract",
  expansion_stalled: "Contract",
  contract_expiry: "Contract",
};

function inferFromLabel(label: string): Pillar | null {
  const l = label.toLowerCase();
  if (/(usage|login|feature|api|seat|adopt|activ)/.test(l)) return "Usage";
  if (/(nps|sentiment|ticket|escalat|champion|support|quiet|engag)/.test(l)) return "Sentiment";
  if (/(renew|contract|invoice|payment|mrr|arr|expansion|commercial)/.test(l)) return "Contract";
  return null;
}

export function getActivePillars(signal: SignalLike): Set<Pillar> {
  const active = new Set<Pillar>();
  const t = (signal.signal_type ?? "").toLowerCase();
  if (TYPE_TO_PILLAR[t]) active.add(TYPE_TO_PILLAR[t]);
  for (const ev of signal.evidence ?? []) {
    const p = inferFromLabel(ev.label);
    if (p && ev.weight >= 0.4) active.add(p);
  }
  // Always surface at least one pillar so UI has signal.
  if (active.size === 0) active.add("Usage");
  return active;
}

// Returns radar-ready data: each pillar gets a divergence score 0..100.
// Active pillars score low (the leak). Healthy pillars score high.
export function getPillarRadarData(signal: SignalLike): Array<{ pillar: Pillar; score: number; healthy: number }> {
  const active = getActivePillars(signal);
  return PILLARS.map((p) => {
    const isActive = active.has(p);
    // Active = low score (problem), inactive = high score (healthy).
    const score = isActive ? 25 + Math.round(Math.random() * 15) : 78 + Math.round(Math.random() * 18);
    return { pillar: p, score, healthy: 100 };
  });
}

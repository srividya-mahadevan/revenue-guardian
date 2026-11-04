// Public demo fixtures. Historical funnel totals describe the sample 30-day campaign.
export const samplePlaybooks = [
  { playbook_id: "pb_exec_change", name: "Exec Change Recovery", channel: "email", active: true, queued: 24, delivered: 23, opened: 15, replied: 7, recovered: 3, totalActions: 24 },
  { playbook_id: "pb_usage_drop", name: "Usage Drop Recovery", channel: "email", active: true, queued: 21, delivered: 19, opened: 13, replied: 6, recovered: 2, totalActions: 21 },
  { playbook_id: "pb_renewal_risk", name: "Renewal Risk Recovery", channel: "multi", active: true, queued: 18, delivered: 17, opened: 11, replied: 5, recovered: 2, totalActions: 18 },
  { playbook_id: "pb_support_spike", name: "Support Spike Recovery", channel: "slack", active: true, queued: 16, delivered: 14, opened: 9, replied: 4, recovered: 2, totalActions: 16 },
];

const signalSamples: Record<string, { daysAgo: number; score: number }> = {
  sig_loom: { daysAgo: 2, score: 92 },
  sig_vercel: { daysAgo: 3, score: 87 },
  sig_retool: { daysAgo: 2, score: 82 },
  sig_linear: { daysAgo: 5, score: 74 },
  sig_notion: { daysAgo: 5, score: 61 },
  sig_ramp: { daysAgo: 7, score: 47 },
  sig_mercury: { daysAgo: 9, score: 38 },
  sig_figma: { daysAgo: 9, score: 29 },
};

export function presentSampleSignal<T extends { id: string; detected_at: string; urgency_score: number }>(signal: T, now = Date.now()): T {
  const sample = signalSamples[signal.id];
  if (!sample) return signal;
  return { ...signal, detected_at: new Date(now - sample.daysAgo * 86_400_000).toISOString(), urgency_score: sample.score };
}

export function displayedSignalScore(signal: { id: string; urgency_score: number; detected_at: string }, decay: (score: number, date: string) => number) {
  return signalSamples[signal.id]?.score ?? decay(signal.urgency_score, signal.detected_at);
}
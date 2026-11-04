import { describe, expect, it } from "vitest";
import { displayedSignalScore, presentSampleSignal, sampleKpis, samplePlaybooks } from "./sampleData";

describe("sample integrity", () => {
  it("reconciles the four campaign funnels to nine recovered", () => {
    expect(samplePlaybooks).toHaveLength(4);
    expect(samplePlaybooks.reduce((sum, pb) => sum + pb.recovered, 0)).toBe(9);
    expect(samplePlaybooks[0]).toMatchObject({ queued: 24, delivered: 23, opened: 15, replied: 7, recovered: 3 });
    for (const pb of samplePlaybooks) {
      const stages = [pb.queued, pb.delivered, pb.opened, pb.replied, pb.recovered];
      stages.slice(1).forEach((count, index) => expect(count).toBeLessThanOrEqual(stages[index]));
    }
  });
  it.each([
    ["pb_exec_change", 24, 23, 15, 7, 3],
    ["pb_usage_drop", 31, 30, 19, 8, 3],
    ["pb_renewal_risk", 18, 18, 12, 5, 2],
    ["pb_support_spike", 12, 12, 9, 3, 1],
  ])("matches the requested %s funnel", (id, queued, delivered, opened, replied, recovered) => {
    expect(samplePlaybooks.find((pb) => pb.playbook_id === id)).toMatchObject({ queued, delivered, opened, replied, recovered });
  });
  it("uses the requested high-risk revenue and active counts", () => {
    expect(sampleKpis).toEqual({ leakedRevenue: 191000, highRiskSignals: 3, activeRecoveries: 3 });
    expect(sampleKpis.leakedRevenue).toBeLessThan(485000);
  });
  it("keeps demo dates relative and scores distinct despite old stored dates", () => {
    const now = Date.UTC(2027, 2, 1);
    const signal = presentSampleSignal({ id: "sig_retool", detected_at: "2026-04-29", urgency_score: 10 }, now);
    expect(now - Date.parse(signal.detected_at)).toBe(2 * 86_400_000);
    expect(displayedSignalScore(signal, () => 10)).toBe(82);
    expect(presentSampleSignal({ ...signal, id: "sig_notion" }, now).urgency_score).toBe(61);
    expect(presentSampleSignal({ ...signal, id: "sig_ramp" }, now).urgency_score).toBe(47);
  });
});
import { describe, expect, it } from "vitest";
import { displayedSignalScore, presentSampleSignal, samplePlaybooks } from "./sampleData";

describe("sample integrity", () => {
  it("reconciles the four campaign funnels to nine recovered", () => {
    expect(samplePlaybooks).toHaveLength(4);
    expect(samplePlaybooks.reduce((sum, pb) => sum + pb.recovered, 0)).toBe(9);
    expect(samplePlaybooks[0]).toMatchObject({ queued: 24, delivered: 23, opened: 15, replied: 7, recovered: 3 });
    for (const pb of samplePlaybooks) {
      const stages = [pb.queued, pb.delivered, pb.opened, pb.replied, pb.recovered];
      stages.slice(1).forEach((count, index) => expect(count).toBeLessThan(stages[index]));
    }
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
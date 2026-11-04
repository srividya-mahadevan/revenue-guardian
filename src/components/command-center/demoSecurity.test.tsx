import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentIntelligencePane } from "./AgentIntelligencePane";
import { LiveSignalSeeder } from "./LiveSignalSeeder";

const mocks = vi.hoisted(() => ({ from: vi.fn(), cache: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ setQueryData: mocks.cache }) }));
vi.mock("react-router-dom", () => ({ useLocation: () => ({ search: "?dev=1" }) }));
vi.mock("recharts", () => ({ ResponsiveContainer: () => null, RadarChart: () => null, Radar: () => null, PolarAngleAxis: () => null, PolarGrid: () => null, PolarRadiusAxis: () => null }));
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.useRealTimers(); });

describe("read-only public demonstration", () => {
  it("approves sample outreach without writing to shared tables", () => {
    vi.useFakeTimers();
    render(<AgentIntelligencePane open onOpenChange={vi.fn()} signal={{ id: "sig_loom", account_id: "acc_loom", signal_type: "pricing_intent", severity: "critical", urgency_score: 92, description: "Sample risk", account: { name: "Beacon Collaboration", arr_usd: 96000 } }} />);
    fireEvent.click(screen.getByRole("button", { name: "Approve", exact: true }));
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("seeds sample signals only in the local query cache", () => {
    render(<LiveSignalSeeder />);
    fireEvent.click(screen.getByRole("button", { name: "Seed signal" }));
    expect(mocks.cache).toHaveBeenCalledOnce();
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
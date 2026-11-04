import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RecoveryQueue } from "./RecoveryQueue";

vi.mock("@/hooks/useRecoveryActions", () => ({ useRecoveryActions: () => ({ data: [{ id: "sample_action", status: "queued", account_id: "acc_retool", bounty_amount_usd: 1440, bounty_pct: 2, accounts: { name: "Northwind Analytics" }, signals: { description: "Usage declined", draft_subject: "Quick check", draft_body: "Hi Jordan,\n\nMay I help?\n\nBest,\nJamie" } }] }) }));
vi.mock("./HelpTooltip", () => ({ HelpTooltip: () => null }));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("recovery approval", () => {
  it("does not execute when opening or cancelling confirmation", () => {
    render(<RecoveryQueue />);
    fireEvent.click(screen.getByRole("button", { name: "Execute Recovery" }));
    expect(screen.getByRole("button", { name: "Execute Recovery" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Execute Recovery" })).toBeEnabled();
  });
  it("executes only after explicit approval", () => {
    vi.useFakeTimers();
    render(<RecoveryQueue />);
    fireEvent.click(screen.getByRole("button", { name: "Execute Recovery" }));
    fireEvent.click(screen.getByRole("button", { name: "Approve and Execute" }));
    expect(screen.getByRole("button", { name: "Delivered" })).toBeDisabled();
  });
});
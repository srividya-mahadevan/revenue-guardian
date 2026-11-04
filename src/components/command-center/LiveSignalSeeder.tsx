import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const ACCOUNT_POOL = ["acc_loom", "acc_vercel", "acc_retool", "acc_linear", "acc_notion", "acc_ramp"];
const TYPE_POOL = ["usage_drop", "champion_quiet", "renewal_at_risk", "support_escalation"];

function isDevEnabled(search: string): boolean {
  if (typeof window === "undefined") return false;
  if (new URLSearchParams(search).get("dev") === "1") return true;
  return localStorage.getItem("fidion-dev") === "1";
}

export function LiveSignalSeeder() {
  const { search } = useLocation();
  const qc = useQueryClient();
  const [visible, setVisible] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setVisible(isDevEnabled(search));
    if (new URLSearchParams(search).get("dev") === "1") {
      localStorage.setItem("fidion-dev", "1");
    }
  }, [search]);

  if (!visible) return null;

  const seed = async () => {
    setSeeding(true);
    const accountId = ACCOUNT_POOL[Math.floor(Math.random() * ACCOUNT_POOL.length)];
    const signalType = TYPE_POOL[Math.floor(Math.random() * TYPE_POOL.length)];
    const id = `sig_live_${Date.now()}`;
    qc.setQueryData<any[]>(["signals"], (current) => {
      const account = current?.find((signal) => signal.account_id === accountId);
      return [{
      id,
      account_id: accountId,
      accounts: account?.accounts ?? null,
      account_domain: account?.account_domain ?? null,
      resolved: false,
      draft_subject: "A quick check on your team's activity",
      draft_body: "Hi {firstName},\n\nI noticed a recent activity drop and wanted to check whether your team needs any help. Would a short troubleshooting walkthrough be useful?\n\nBest,\nSrividya",
      signal_type: signalType,
      severity: "critical",
      description: "Live webhook · sudden 47% usage drop in past 24h",
      urgency_score: 92 + Math.floor(Math.random() * 8),
      arr_at_stake: Number(account?.arr_at_stake ?? 0),
      confidence: 0.91,
      recommended_channel: "email",
      recommended_playbook: "Critical-Touch",
      detected_at: new Date().toISOString(),
      evidence: [
        { label: "Login activity drop", value: "−47% week-over-week", weight: 0.85 },
        { label: "Champion last reply", value: "23 days ago", weight: 0.6 },
      ],
      reasoning: [
        { t: "0.0s", label: "signal.detected", detail: `type=${signalType}` },
        { t: "0.4s", label: "context.fetch", detail: "crm + zoominfo synced" },
        { t: "0.8s", label: "playbook.select", detail: "critical-touch" },
      ],
      }, ...(current ?? [])].slice(0, 50);
    });
    setSeeding(false);
    toast.success("Sample signal received", { description: "Added to your local demo feed." });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={seed}
      disabled={seeding}
      className="h-7 gap-1.5 border-primary/30 text-primary hover:bg-primary-soft"
      title="Dev: simulate incoming live signal"
    >
      <Zap className="h-3 w-3" />
      <span className="text-[11px]">Seed signal</span>
    </Button>
  );
}

import { useEffect, useMemo, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CohortBadge } from "./CohortBadge";
import { formatUSD, urgencyColor } from "@/lib/urgency";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database, GitBranch, ShieldCheck, Wrench, Zap } from "lucide-react";
import { ProposedOutreachCard } from "./ProposedOutreachCard";
import { getDecisionMaker, personalizeDraft } from "@/lib/outreach";
import { getActivePillars, getPillarRadarData } from "@/lib/pillars";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";

export interface IntelligenceSignal {
  id: string;
  account_id?: string | null;
  signal_type: string;
  severity: string;
  description: string;
  urgency_score: number;
  recommended_channel?: string | null;
  recommended_playbook?: string | null;
  confidence?: number | null;
  draft_subject?: string | null;
  draft_body?: string | null;
  evidence?: Array<{ label: string; value: string; weight: number }> | null;
  reasoning?: Array<{ t: string; label: string; detail: string }> | null;
  self_heal_action?: string | null;
  account_domain?: string | null;
  account?: { name?: string; arr_usd?: number; cohort?: string } | null;
}

interface Props {
  signal: IntelligenceSignal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ContextPulse({ domain }: { domain?: string | null }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        Context Pulse · SOC2 enrichment chain
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "CRM", icon: Database, status: "synced" },
          { label: "ZoomInfo API", icon: Database, status: "verified" },
          { label: "Bounce Logs", icon: ShieldCheck, status: "clean" },
          { label: "Product", icon: Zap, status: "live" },
        ].map(({ label, icon: Icon, status }) => (
          <div key={label} className="flex items-center gap-2 rounded-md border border-border bg-background p-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
            </span>
            <Icon className="h-3.5 w-3.5 text-muted-foreground" />
            <div className="min-w-0 leading-tight">
              <p className="text-[11px] font-medium truncate">{label}</p>
              <p className="text-[9px] text-muted-foreground uppercase tracking-wide">{status}</p>
            </div>
          </div>
        ))}
      </div>
      {domain && (
        <p className="mt-3 text-[10px] text-muted-foreground font-mono">
          ▸ context.bind <span className="text-foreground">domain={domain}</span>
        </p>
      )}
    </div>
  );
}

function PillarRadar({ signal }: { signal: IntelligenceSignal }) {
  const data = useMemo(() => getPillarRadarData(signal), [signal]);
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          3-Pillar Divergence
        </p>
        <span className="text-[9px] text-muted-foreground font-mono">lower = leak source</span>
      </div>
      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="75%">
            <PolarGrid stroke="hsl(var(--border))" />
            <PolarAngleAxis
              dataKey="pillar"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
            />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Health"
              dataKey="score"
              stroke="hsl(var(--primary))"
              fill="hsl(var(--primary))"
              fillOpacity={0.35}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AgentIntelligencePane({ signal, open, onOpenChange }: Props) {
  const qc = useQueryClient();
  const [visibleSteps, setVisibleSteps] = useState(0);
  const [flying, setFlying] = useState(false);

  const reasoning = useMemo(() => signal?.reasoning ?? [], [signal]);
  const evidence = signal?.evidence ?? [];

  useEffect(() => {
    if (!open || !signal) {
      setVisibleSteps(0);
      return;
    }
    setVisibleSteps(0);
    const timers: number[] = [];
    reasoning.forEach((_, i) => {
      timers.push(window.setTimeout(() => setVisibleSteps((v) => Math.max(v, i + 1)), 300 + i * 550));
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [open, signal, reasoning]);

  if (!signal) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent />
      </Sheet>
    );
  }

  const arr = signal.account?.arr_usd ?? 0;
  const confidencePct = Math.round((signal.confidence ?? 0.8) * 100);
  const companyName = signal.account?.name ?? signal.account_id ?? "—";
  const decisionMaker = getDecisionMaker(signal.account_id);
  const personalizedBody = personalizeDraft(signal.draft_body, decisionMaker, companyName);
  const activePillars = Array.from(getActivePillars(signal));

  const handleStage = async () => {
    setFlying(true);
    // NOTE: We deliberately do NOT mark the signal as resolved in the DB.
    // The feed must always stay full for the live demo. Instead, we update
    // the recovery action status and emit a window event so the feed can
    // hide this row locally for ~90s before it reappears.
    const { error: actErr } = await supabase
      .from("recovery_actions")
      .update({ status: "staged" })
      .eq("signal_id", signal.id);

    if (actErr) {
      toast.error("Could not stage Rescue Kit");
      setFlying(false);
      return;
    }
    toast.success("Rescue Kit routed to #revenue-alerts for approval", {
      description: `${companyName} · ${activePillars.join(" + ")} divergence flagged`,
    });
    window.dispatchEvent(new CustomEvent("fidion:signal-staged", { detail: { id: signal.id } }));
    qc.invalidateQueries({ queryKey: ["recovery_actions"] });
    window.setTimeout(() => {
      setFlying(false);
      onOpenChange(false);
    }, 620);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 flex-wrap">
            {signal.account?.name ?? signal.id}
            {signal.account?.cohort && <CohortBadge cohort={signal.account.cohort} />}
          </SheetTitle>
          <SheetDescription className="flex items-center gap-2 flex-wrap">
            <span className="num text-foreground">{formatUSD(arr)} ARR</span>
            <span>·</span>
            <Badge variant="outline" className="text-[10px]">{signal.signal_type}</Badge>
            <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${urgencyColor(signal.urgency_score)}`}>
              urgency {signal.urgency_score}
            </span>
          </SheetDescription>
        </SheetHeader>

        {/* SECTION 1 — Context Pulse */}
        <div className="mt-5">
          <ContextPulse domain={signal.account_domain} />
        </div>

        {/* SECTION 2 — 3-Pillar Radar (NEW) */}
        <div className="mt-5">
          <PillarRadar signal={signal} />
        </div>

        {/* Why This Matters */}
        {evidence.length > 0 && (
          <div className="mt-5" data-tour="evidence">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Why this matters
            </p>
            <div className="space-y-2">
              {evidence.map((ev, i) => (
                <div key={i} className="rounded-md border border-border bg-background p-2.5">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium">{ev.label}</span>
                    <span className="text-muted-foreground">{ev.value}</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.round(ev.weight * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reasoning Log */}
        <div className="mt-5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Reasoning Log
          </p>
          <div className="rounded-lg border border-border bg-[hsl(220_14%_98%)] dark:bg-[hsl(222_24%_9%)] p-4 font-mono text-[11px] leading-6 text-foreground/85 min-h-[180px]">
            {reasoning.slice(0, visibleSteps).map((step, i) => (
              <div key={i} className="animate-fade-in flex gap-2">
                <span className="text-muted-foreground">▸ [{step.t}]</span>
                <span className="text-primary">{step.label}</span>
                <span className="text-foreground/70 truncate">{step.detail}</span>
              </div>
            ))}
            {visibleSteps < reasoning.length && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <span>analyzing</span>
                <span className="inline-block w-1.5 h-3 align-middle bg-primary animate-pulse" />
              </div>
            )}
          </div>
        </div>

        {/* Self-Healing Action */}
        {signal.self_heal_action && (
          <div className="mt-5" data-tour="self-heal">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Self-Healing Action
            </p>
            <div className="rounded-lg border border-primary/30 bg-primary-soft/40 p-3 flex items-start gap-2.5">
              <Wrench className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-foreground">{signal.self_heal_action}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">
                  status: applied · CRM left cleaner than found
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Recommended action */}
        <div className="mt-5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Recommended action
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {signal.recommended_channel && (
              <Badge variant="outline" className="text-[10px] capitalize">{signal.recommended_channel}</Badge>
            )}
            {signal.recommended_playbook && (
              <Badge variant="outline" className="text-[10px]">{signal.recommended_playbook}</Badge>
            )}
            <Badge className="text-[10px] bg-primary-soft text-primary border-primary/30 border">
              {confidencePct}% confidence
            </Badge>
          </div>
        </div>

        {/* The Rescue Kit (renamed) */}
        <div className="mt-4" data-tour="outreach">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            The Rescue Kit
          </p>
          <div className={flying ? "animate-fly-out-right" : ""}>
            <ProposedOutreachCard
              channel={signal.recommended_channel}
              subject={signal.draft_subject}
              body={personalizedBody}
              decisionMaker={decisionMaker}
              companyName={companyName}
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Snooze
          </Button>
          <Button data-tour="approve-btn" onClick={handleStage} className="gap-1.5">
            <GitBranch className="h-3.5 w-3.5" />
            Stage in SFDC &amp; Push to Slack
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

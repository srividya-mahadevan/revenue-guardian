import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSignals } from "@/hooks/useSignals";
import { decayedScore, urgencyColor, urgencyLevel, timeAgo, formatUSD } from "@/lib/urgency";
import { CohortBadge } from "./CohortBadge";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { HelpTooltip } from "./HelpTooltip";
import { AgentIntelligencePane, type IntelligenceSignal } from "./AgentIntelligencePane";
import { NeglectSparkline } from "./NeglectSparkline";
import { getActivePillars, PILLARS, type Pillar } from "@/lib/pillars";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { displayedSignalScore } from "@/lib/sampleData";

function TelemetryDots({ signal }: { signal: any }) {
  const active = getActivePillars(signal);
  const isCritical = (signal.severity ?? "").toLowerCase() === "critical";
  return (
    <div className="flex items-center gap-1">
      {PILLARS.map((p: Pillar) => {
        const isActive = active.has(p);
        return (
          <Tooltip key={p}>
            <TooltipTrigger asChild>
              <span
                className={cn(
                  "h-2 w-2 rounded-full transition-all",
                  isActive
                    ? isCritical
                      ? "bg-rose-500 shadow-[0_0_8px_currentColor] animate-pulse text-rose-500"
                      : "bg-amber-500 shadow-[0_0_8px_currentColor] animate-pulse text-amber-500"
                    : "bg-muted-foreground/30",
                )}
              />
            </TooltipTrigger>
            <TooltipContent side="top" className="text-[10px]">
              {p} {isActive ? "· leak source" : "· healthy"}
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}

export function SignalsFeed() {
  const { data: signals, isLoading, isError } = useSignals();
  const [selected, setSelected] = useState<IntelligenceSignal | null>(null);
  const [open, setOpen] = useState(false);
  const [locallyHidden, setLocallyHidden] = useState<Set<string>>(new Set());

  // Listen for "signal-staged" events from the Agent Intelligence pane and
  // hide the row locally for 90s — gives the satisfying "approved → leaves
  // the queue" beat without ever permanently emptying the feed.
  useEffect(() => {
    const onStaged = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail?.id;
      if (!id) return;
      setLocallyHidden((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      window.setTimeout(() => {
        setLocallyHidden((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }, 90_000);
    };
    window.addEventListener("fidion:signal-staged", onStaged);
    return () => window.removeEventListener("fidion:signal-staged", onStaged);
  }, []);

  const allActive = (signals ?? []).filter((s: any) => !s.resolved);
  // Defensive: if hiding would empty the feed, show everything anyway.
  const wouldBeEmpty = allActive.length > 0 && allActive.every((s: any) => locallyHidden.has(s.id));
  const active = wouldBeEmpty ? allActive : allActive.filter((s: any) => !locallyHidden.has(s.id));

  // Expose a global helper so the demo tour (and any external trigger) can
  // open the Agent Intelligence Pane for a specific signal id.
  useEffect(() => {
    (window as any).__fidionOpenSignal = (signalId: string) => {
      const list = signals ?? [];
      const signal = list.find((s: any) => s.id === signalId) ?? list[0];
      if (!signal) return;
      const account = signal.accounts;
      const score = displayedSignalScore(signal, decayedScore);
      setSelected({
        id: signal.id,
        account_id: signal.account_id,
        signal_type: signal.signal_type,
        severity: signal.severity,
        description: signal.description,
        urgency_score: score,
        recommended_channel: signal.recommended_channel,
        recommended_playbook: signal.recommended_playbook,
        confidence: signal.confidence,
        draft_subject: signal.draft_subject,
        draft_body: signal.draft_body,
        evidence: signal.evidence as any,
        reasoning: signal.reasoning as any,
        self_heal_action: signal.self_heal_action,
        account_domain: signal.account_domain,
        account: account
          ? { name: account.name, arr_usd: Number(account.arr_usd ?? 0), cohort: account.cohort }
          : null,
      });
      setOpen(true);
    };
    return () => { delete (window as any).__fidionOpenSignal; };
  }, [signals]);

  return (
    <>
      <Card data-tour="signals-feed">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-primary" />
                Live Signals
              </CardTitle>
              <CardDescription>Click any row to open the Agent Intelligence Pane</CardDescription>
            </div>
            <HelpTooltip title="What are Live Signals?">
              Signals are early warnings that revenue may be at risk. The urgency score combines severity and recency, so fresh critical events rise to the top. The Timeline of Neglect shows how long the risk has been building unattended.
            </HelpTooltip>
            <Badge variant="secondary">{active.length} active</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading && (
            <>
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </>
          )}
          {!isLoading && active.length === 0 && (
            <p className="text-sm text-muted-foreground py-6 text-center">No active signals.</p>
          )}
          {isError && (
            <p className="text-sm text-muted-foreground py-6 text-center">Signals could not load right now.</p>
          )}
          {active.map((signal: any) => {
            const score = displayedSignalScore(signal, decayedScore);
            const level = urgencyLevel(score);
            const account = signal.accounts;
            const arrAtStake = Number(signal.arr_at_stake ?? account?.arr_usd ?? 0);
            return (
              <Button
                variant="ghost"
                key={signal.id}
                type="button"
                onClick={() => {
                  setSelected({
                    id: signal.id,
                    account_id: signal.account_id,
                    signal_type: signal.signal_type,
                    severity: signal.severity,
                    description: signal.description,
                    urgency_score: score,
                    recommended_channel: signal.recommended_channel,
                    recommended_playbook: signal.recommended_playbook,
                    confidence: signal.confidence,
                    draft_subject: signal.draft_subject,
                    draft_body: signal.draft_body,
                    evidence: signal.evidence,
                    reasoning: signal.reasoning,
                    self_heal_action: signal.self_heal_action,
                    account_domain: signal.account_domain,
                    account: account
                      ? { name: account.name, arr_usd: Number(account.arr_usd ?? 0), cohort: account.cohort }
                      : null,
                  });
                  setOpen(true);
                }}
                className="w-full h-auto whitespace-normal text-left font-normal cursor-pointer flex items-center justify-between gap-3 rounded-md border border-border bg-card p-3 hover:bg-accent/40 hover:border-primary/30 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-medium text-sm truncate">{account?.name ?? signal.account_id}</span>
                    {signal.account_domain && (
                      <span className="text-[10px] text-muted-foreground font-mono">{signal.account_domain}</span>
                    )}
                    {account?.cohort && <CohortBadge cohort={account.cohort} />}
                    <Badge variant="outline" className="text-[10px]">{signal.signal_type}</Badge>
                    <span className="ml-auto flex items-center gap-1.5 pl-2">
                      <span className="text-[9px] uppercase tracking-wider text-muted-foreground/80">Telemetry</span>
                      <TelemetryDots signal={signal} />
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{signal.description}</p>
                  {signal.neglect_timeline && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[9px] uppercase tracking-wider text-muted-foreground/80">Timeline of Neglect</span>
                      <NeglectSparkline points={signal.neglect_timeline as Array<{ d: number; v: number }>} className="flex-1 max-w-[180px]" />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs font-semibold tabular-nums">{formatUSD(arrAtStake)}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${urgencyColor(score)}`}>
                      {level.toUpperCase()} · <span className="font-mono">{score}</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground">{timeAgo(signal.detected_at)}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                </div>
              </Button>
            );
          })}
        </CardContent>
      </Card>
      <AgentIntelligencePane signal={selected} open={open} onOpenChange={setOpen} />
    </>
  );
}

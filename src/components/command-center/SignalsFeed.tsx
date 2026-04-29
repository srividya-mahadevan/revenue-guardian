import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSignals } from "@/hooks/useSignals";
import { decayedScore, urgencyColor, urgencyLevel, timeAgo } from "@/lib/urgency";
import { CohortBadge } from "./CohortBadge";
import { AlertTriangle, ChevronRight } from "lucide-react";
import { HelpTooltip } from "./HelpTooltip";
import { ReasoningTerminalSheet, type TerminalSignal } from "./ReasoningTerminalSheet";

export function SignalsFeed() {
  const { data: signals, isLoading, isError } = useSignals();
  const [selected, setSelected] = useState<TerminalSignal | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-primary" />
                Live Signals
              </CardTitle>
              <CardDescription>Click any row to open the Reasoning Terminal</CardDescription>
            </div>
            <HelpTooltip title="What are Live Signals?">
              Signals are early warnings that revenue may be at risk. The urgency score combines severity and recency, so fresh critical events rise to the top.
            </HelpTooltip>
            <Badge variant="secondary">{signals?.length ?? 0} active</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading && (
            <>
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </>
          )}
          {!isLoading && signals?.length === 0 && (
            <p className="text-sm text-muted-foreground py-6 text-center">No active signals.</p>
          )}
          {isError && (
            <p className="text-sm text-muted-foreground py-6 text-center">Signals could not load right now.</p>
          )}
          {signals?.map((signal) => {
            const score = decayedScore(signal.urgency_score, signal.detected_at);
            const level = urgencyLevel(score);
            const account = (signal as any).accounts;
            return (
              <button
                key={signal.id}
                type="button"
                onClick={() => {
                  setSelected({
                    id: signal.id,
                    signal_type: signal.signal_type,
                    severity: signal.severity,
                    description: signal.description,
                    urgency_score: score,
                    account: account
                      ? { name: account.name, arr_usd: Number(account.arr_usd ?? 0), cohort: account.cohort }
                      : null,
                  });
                  setOpen(true);
                }}
                className="w-full text-left flex items-center justify-between gap-3 rounded-md border border-border bg-card p-3 hover:bg-accent/40 hover:border-primary/30 transition-colors group"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-medium text-sm truncate">{account?.name ?? signal.account_id}</span>
                    {account?.cohort && <CohortBadge cohort={account.cohort} />}
                    <Badge variant="outline" className="text-[10px]">Risk: {signal.signal_type}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{signal.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${urgencyColor(score)}`}>
                      {level.toUpperCase()} · <span className="font-mono">{score}</span>
                    </span>
                    <span className="text-[10px] text-muted-foreground">{timeAgo(signal.detected_at)}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                </div>
              </button>
            );
          })}
        </CardContent>
      </Card>
      <ReasoningTerminalSheet signal={selected} open={open} onOpenChange={setOpen} />
    </>
  );
}

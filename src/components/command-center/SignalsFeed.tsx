import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useSignals } from "@/hooks/useSignals";
import { decayedScore, urgencyColor, urgencyLevel, timeAgo } from "@/lib/urgency";
import { CohortBadge } from "./CohortBadge";
import { AlertTriangle } from "lucide-react";
import { HelpTooltip } from "./HelpTooltip";

export function SignalsFeed() {
  const { data: signals, isLoading, isError } = useSignals();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-primary" />
              Live Signals
            </CardTitle>
            <CardDescription>Risk events Fidion is currently monitoring</CardDescription>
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
            <div
              key={signal.id}
              className="flex items-center justify-between gap-3 rounded-md border bg-card p-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm truncate">{account?.name ?? signal.account_id}</span>
                  {account?.cohort && <CohortBadge cohort={account.cohort} />}
                  <Badge variant="outline" className="text-[10px]">Risk type: {signal.signal_type}</Badge>
                </div>
                <p className="text-xs text-muted-foreground truncate">{signal.description}</p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={`text-xs px-2 py-0.5 rounded-md font-semibold ${urgencyColor(score)}`}>
                  {level.toUpperCase()} · {score}
                </span>
                <span className="text-[10px] text-muted-foreground">{timeAgo(signal.detected_at)}</span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

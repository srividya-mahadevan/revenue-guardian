import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CohortBadge } from "./CohortBadge";
import { formatUSD, urgencyColor } from "@/lib/urgency";
import { toast } from "sonner";

export interface TerminalSignal {
  id: string;
  signal_type: string;
  severity: string;
  description: string;
  urgency_score: number;
  account?: { name?: string; arr_usd?: number; cohort?: string } | null;
}

interface Props {
  signal: TerminalSignal | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function buildLines(signal: TerminalSignal): string[] {
  const accountName = signal.account?.name ?? signal.id;
  const arr = signal.account?.arr_usd ?? 0;
  const bounty = Math.round(arr * 0.02);
  return [
    `[t+0.0s] signal.detected   type=${signal.signal_type} severity=${signal.severity}`,
    `[t+0.3s] context.fetch     crm=salesforce account="${accountName}"`,
    `[t+0.6s] timeline.scan     last_touch=14d open_threads=0 health_trend=down`,
    `[t+0.9s] data.heal         zoominfo.match=ok bounce_logs=clean owner_email=updated`,
    `[t+1.2s] playbook.select   name="${signal.signal_type}_recovery" channel=email`,
    `[t+1.5s] guardrail.check   cooloff=ok blocklist=clear tone_policy=advisory`,
    `[t+1.8s] action.draft      length=short cta="quick_check_in" personalization=high`,
    `[t+2.1s] action.queue      status=queued bounty=${formatUSD(bounty)} arr=${formatUSD(arr)}`,
    `[t+2.4s] await human.approve_or_send_in 30s`,
  ];
}

export function ReasoningTerminalSheet({ signal, open, onOpenChange }: Props) {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (!open || !signal) {
      setVisible(0);
      return;
    }
    const lines = buildLines(signal);
    setVisible(0);
    const timers: number[] = [];
    lines.forEach((_, i) => {
      timers.push(window.setTimeout(() => setVisible((v) => Math.max(v, i + 1)), i * 220));
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [open, signal]);

  if (!signal) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent />
      </Sheet>
    );
  }

  const lines = buildLines(signal);
  const arr = signal.account?.arr_usd ?? 0;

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

        <div className="mt-5">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Reasoning Terminal
          </p>
          <div className="rounded-lg border border-border bg-surface p-4 font-mono text-xs leading-6 text-foreground/85 min-h-[260px]">
            {lines.slice(0, visible).map((line, i) => (
              <div key={i} className="animate-fade-up">
                {line}
              </div>
            ))}
            {visible < lines.length && (
              <span className="inline-block w-2 h-4 align-middle bg-primary animate-pulse" />
            )}
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-border bg-background p-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            What this means
          </p>
          <p className="text-sm text-foreground/90 leading-relaxed">
            {signal.description} Fidion healed the account contact, selected the right playbook, and
            queued a deterministic recovery action — all within guardrails. A human reviewer can
            approve or let it auto-send after the cool-off window.
          </p>
        </div>

        <SheetFooter className="mt-6 flex-row justify-end gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
          <Button
            onClick={() => {
              toast.success("Demo mode — action simulated. No outbound message was sent.");
              onOpenChange(false);
            }}
          >
            Approve & send
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

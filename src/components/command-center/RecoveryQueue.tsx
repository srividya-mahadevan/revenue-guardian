import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useRecoveryActions } from "@/hooks/useRecoveryActions";
import { CohortBadge } from "./CohortBadge";
import { formatUSD } from "@/lib/urgency";
import { toast } from "@/hooks/use-toast";
import { CheckCircle2, Mail, MailOpen, MessageSquareReply, Send, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { HelpTooltip } from "./HelpTooltip";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getDecisionMaker, personalizeDraft } from "@/lib/outreach";

type Status = "queued" | "delivered" | "opened" | "replied" | "recovered";

const statusOrder: Status[] = ["queued", "delivered", "opened", "replied", "recovered"];

const statusMeta: Record<Status, { label: string; icon: typeof Send; color: string }> = {
  queued: { label: "Queued", icon: Zap, color: "text-muted-foreground" },
  delivered: { label: "Delivered", icon: Send, color: "text-blue-500" },
  opened: { label: "Opened", icon: MailOpen, color: "text-yellow-500" },
  replied: { label: "Replied", icon: MessageSquareReply, color: "text-emerald-500" },
  recovered: { label: "Recovered", icon: CheckCircle2, color: "text-emerald-500" },
};

function normalizeStatus(rawStatus: unknown, recovered?: boolean): Status {
  if (rawStatus === "recovered" || recovered) return "recovered";
  if (statusOrder.includes(rawStatus as Status)) return rawStatus as Status;
  return "queued";
}

function StatusPipeline({ current }: { current: Status }) {
  const currentIdx = statusOrder.indexOf(current);
  return (
    <div className="flex items-center gap-1">
      {statusOrder.map((s, i) => {
        const meta = statusMeta[s];
        const Icon = meta.icon;
        const reached = i <= currentIdx;
        return (
          <div key={s} className="flex items-center">
            <div
              className={cn(
                "flex items-center justify-center h-6 w-6 rounded-full border transition-colors",
                reached ? `${meta.color} border-current bg-current/10` : "text-muted-foreground/40 border-muted",
              )}
              title={meta.label}
            >
              <Icon className="h-3 w-3" />
            </div>
            {i < statusOrder.length - 1 && (
              <div className={cn("h-px w-3", i < currentIdx ? "bg-foreground/40" : "bg-muted")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function RecoveryQueue() {
  const { data: actions, isLoading, isError } = useRecoveryActions();
  const [overrides, setOverrides] = useState<Record<string, Status>>({});
  const [pending, setPending] = useState<NonNullable<typeof actions>[number] | null>(null);

  const rows = useMemo(() => actions ?? [], [actions]);

  const advance = (id: string, current: Status) => {
    const idx = statusOrder.indexOf(current);
    const next = statusOrder[Math.min(idx + 1, statusOrder.length - 1)];
    setOverrides((o) => ({ ...o, [id]: next }));

    // Simulate downstream events arriving
    if (next === "delivered") {
      setTimeout(() => setOverrides((o) => ({ ...o, [id]: "opened" })), 1400);
      setTimeout(() => setOverrides((o) => ({ ...o, [id]: "replied" })), 3200);
    }

    toast({
      title: "Recovery executed",
      description: "Fidion is monitoring for engagement and will adapt if needed.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Mail className="h-4 w-4 text-primary" />
              Recovery Queue
            </CardTitle>
            <CardDescription>Outbound actions in flight — status updates in real time</CardDescription>
          </div>
          <HelpTooltip title="What is the Recovery Queue?">
            This is the list of actions Fidion is taking to save at-risk revenue. Queued means ready to send, delivered means the message reached the channel, opened means someone engaged, replied means they responded, and recovered means the risk was resolved.
          </HelpTooltip>
          <Badge variant="secondary">{rows.length} actions</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading && (
          <>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </>
        )}
        {isError && (
          <p className="text-sm text-muted-foreground py-6 text-center">Recovery actions could not load.</p>
        )}
        {!isLoading && !isError && rows.length === 0 && (
          <p className="text-sm text-muted-foreground py-6 text-center">No recovery actions yet.</p>
        )}
        {rows.map((a) => {
          const account = (a as any).accounts;
          const playbook = (a as any).playbooks;
          const signal = (a as any).signals;
          const status = normalizeStatus(overrides[a.id] ?? a.status, a.recovered);
          const isQueued = status === "queued";
          const label = statusMeta[status]?.label ?? "Queued";
          return (
            <div
              key={a.id}
              className="rounded-md border bg-card p-3 space-y-2 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-medium text-sm truncate">{account?.name ?? a.account_id}</span>
                    {account?.cohort && <CohortBadge cohort={account.cohort} />}
                    {playbook && (
                      <Badge variant="outline" className="text-[10px]">
                        {playbook.name} · {playbook.channel}
                      </Badge>
                    )}
                    {a.recovered && (
                      <Badge className="text-[10px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 border">
                        <CheckCircle2 className="h-3 w-3 mr-0.5" /> Recovered
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {signal?.description ?? "—"} · Bounty {formatUSD(Number(a.bounty_amount_usd))} ({Number(a.bounty_pct)}%)
                  </p>
                </div>
                <StatusPipeline current={status} />
              </div>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant={isQueued ? "default" : "outline"}
                  disabled={!isQueued}
                  onClick={() => setPending(a)}
                >
                  <Zap className="h-3.5 w-3.5 mr-1.5" />
                  {isQueued ? "Execute Recovery" : label}
                </Button>
              </div>
            </div>
          );
        })}
      </CardContent>
      <Dialog open={pending !== null} onOpenChange={(open) => { if (!open) setPending(null); }}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Approve recovery · {pending?.accounts?.name ?? pending?.account_id}</DialogTitle>
            <DialogDescription>Review the drafted message and bounty before approving this sample recovery.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 min-w-0">
            <p className="text-sm font-medium break-words">{pending?.signals?.draft_subject ?? "Recovery outreach"}</p>
            <div className="rounded-md border border-border bg-muted/30 p-3 text-sm whitespace-pre-wrap break-words leading-relaxed">
              {pending ? personalizeDraft(pending.signals?.draft_body, getDecisionMaker(pending.account_id), pending.accounts?.name ?? pending.account_id) || "No draft available." : ""}
            </div>
            <p className="text-sm text-muted-foreground">Bounty: {formatUSD(Number(pending?.bounty_amount_usd ?? 0))} ({Number(pending?.bounty_pct ?? 0)}%)</p>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setPending(null)}>Cancel</Button>
            <Button disabled={!pending?.signals?.draft_body} onClick={() => {
              if (!pending?.signals?.draft_body) return;
              advance(pending.id, normalizeStatus(overrides[pending.id] ?? pending.status, pending.recovered));
              setPending(null);
            }}>Approve and Execute</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}

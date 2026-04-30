import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useRecoveryActions } from "@/hooks/useRecoveryActions";
import { getDecisionMaker, personalizeDraft, channelLabel } from "@/lib/outreach";
import {
  CheckCircle2,
  ChevronDown,
  Inbox,
  Mail,
  MailOpen,
  MessageSquareReply,
  Send,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { timeAgo, formatUSD } from "@/lib/urgency";

type Lifecycle = "queued" | "sent" | "delivered" | "opened" | "replied" | "recovered";

const order: Lifecycle[] = ["queued", "sent", "delivered", "opened", "replied", "recovered"];

const meta: Record<Lifecycle, { label: string; icon: typeof Send; color: string; ring: string }> = {
  queued:    { label: "Queued",    icon: Inbox,              color: "text-muted-foreground", ring: "ring-muted-foreground/20" },
  sent:      { label: "Sent",      icon: Send,               color: "text-primary",          ring: "ring-primary/30" },
  delivered: { label: "Delivered", icon: Mail,               color: "text-blue-500",         ring: "ring-blue-500/30" },
  opened:    { label: "Opened",    icon: MailOpen,           color: "text-yellow-500",       ring: "ring-yellow-500/30" },
  replied:   { label: "Replied",   icon: MessageSquareReply, color: "text-emerald-500",      ring: "ring-emerald-500/30" },
  recovered: { label: "Recovered", icon: CheckCircle2,       color: "text-emerald-500",      ring: "ring-emerald-500/30" },
};

function normalize(raw: unknown, recovered?: boolean): Lifecycle {
  if (recovered) return "recovered";
  if (typeof raw === "string" && (order as string[]).includes(raw)) return raw as Lifecycle;
  return "queued";
}

function StatusPill({ s }: { s: Lifecycle }) {
  const m = meta[s];
  const Icon = m.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ring-1 bg-background",
        m.color,
        m.ring,
      )}
    >
      <Icon className="h-3 w-3" />
      {m.label}
    </span>
  );
}

export function LiveOutbox() {
  const { data: actions, isLoading } = useRecoveryActions();
  const [progressed, setProgressed] = useState<Record<string, Lifecycle>>({});

  // Auto-progress any row that just entered "sent" through delivered → opened.
  useEffect(() => {
    const timers: number[] = [];
    Object.entries(progressed).forEach(([id, status]) => {
      if (status === "sent") {
        timers.push(window.setTimeout(() => setProgressed((p) => (p[id] === "sent" ? { ...p, [id]: "delivered" } : p)), 1400));
        timers.push(window.setTimeout(() => setProgressed((p) => (p[id] === "delivered" ? { ...p, [id]: "opened" } : p)), 3600));
      }
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [progressed]);

  // Global hook used by the Agent Pane to push a row into the "sent" state
  // immediately after Approve fires. Keyed by signal_id since that's what the
  // pane knows.
  useEffect(() => {
    (window as any).__fidionMarkSent = (signalId: string) => {
      const action = (actions ?? []).find((a: any) => a.signal_id === signalId);
      if (action) setProgressed((p) => ({ ...p, [action.id]: "sent" }));
    };
    return () => {
      delete (window as any).__fidionMarkSent;
    };
  }, [actions]);

  const rows = useMemo(() => {
    const list = (actions ?? []).map((a: any) => {
      const account = a.accounts;
      const signal = a.signals;
      const dm = getDecisionMaker(a.account_id);
      const status = progressed[a.id] ?? normalize(a.status, a.recovered);
      return {
        id: a.id,
        accountName: account?.name ?? a.account_id,
        decisionMaker: dm,
        channel: signal?.recommended_channel ?? "email",
        subject: signal?.draft_subject ?? "Quick check-in",
        body: personalizeDraft(signal?.draft_body, dm, account?.name ?? a.account_id),
        bountyUsd: Number(a.bounty_amount_usd ?? 0),
        createdAt: a.created_at,
        status,
        justSent: progressed[a.id] === "sent",
      };
    });
    const weight: Record<Lifecycle, number> = { sent: 0, delivered: 1, opened: 2, replied: 3, queued: 4, recovered: 5 };
    return list.sort((a, b) => weight[a.status] - weight[b.status]);
  }, [actions, progressed]);

  return (
    <Card data-tour="outbox">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Inbox className="h-4 w-4 text-primary" />
              Live Outbox
            </CardTitle>
            <CardDescription>Every message Fidion has sent on your behalf — click to expand</CardDescription>
          </div>
          <Badge variant="secondary">{rows.length} messages</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading && (
          <>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </>
        )}
        {!isLoading && rows.length === 0 && (
          <p className="text-sm text-muted-foreground py-6 text-center">No outreach sent yet.</p>
        )}
        {rows.map((r) => {
          const ChannelIcon = Mail;
          return (
            <Collapsible key={r.id}>
              <div
                className={cn(
                  "rounded-md border border-border bg-card",
                  r.justSent && "ring-2 ring-primary/40 animate-fade-up",
                )}
              >
                <CollapsibleTrigger className="w-full text-left p-3 flex items-center gap-3 hover:bg-accent/40 transition-colors group">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary text-xs font-semibold">
                    {r.decisionMaker.initial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium truncate">{r.decisionMaker.name}</span>
                      <span className="text-[10px] text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground truncate">{r.accountName}</span>
                      <ChannelIcon className="h-3 w-3 text-muted-foreground" />
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">{r.subject}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <StatusPill s={r.status} />
                    <span className="text-[10px] text-muted-foreground">{timeAgo(r.createdAt)}</span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground/50 group-data-[state=open]:rotate-180 transition-transform" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="border-t border-border bg-surface/50 px-3 py-3 space-y-2">
                    <div className="text-[10px] text-muted-foreground space-y-0.5 font-mono">
                      <div>To: <span className="text-foreground">{r.decisionMaker.email}</span></div>
                      <div>Channel: <span className="text-foreground">{channelLabel(r.channel)}</span> · Bounty: <span className="text-foreground">{formatUSD(r.bountyUsd)}</span></div>
                      <div>Subject: <span className="text-foreground">{r.subject}</span></div>
                    </div>
                    <div className="rounded-md border border-border bg-background p-3">
                      <div
                        className="text-[12px] text-foreground/90 leading-relaxed space-y-2.5"
                        style={{ fontFamily: "Georgia, ui-serif, serif" }}
                      >
                        {(r.body || "(draft pending)")
                          .split(/\n\s*\n/)
                          .map((para, i) => (
                            <p key={i} className="whitespace-pre-line">
                              {para.trim()}
                            </p>
                          ))}
                      </div>
                    </div>
                  </div>
                </CollapsibleContent>
              </div>
            </Collapsible>
          );
        })}
      </CardContent>
    </Card>
  );
}

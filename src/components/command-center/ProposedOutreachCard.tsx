import { Mail, Paperclip } from "lucide-react";
import { cn } from "@/lib/utils";
import { channelLabel, type DecisionMaker } from "@/lib/outreach";

interface Props {
  channel?: string | null;
  subject?: string | null;
  body: string;
  decisionMaker: DecisionMaker;
  companyName: string;
  className?: string;
}

export function ProposedOutreachCard({
  channel,
  subject,
  body,
  decisionMaker,
  companyName,
  className,
}: Props) {
  const ChannelIcon = Mail;
  const ch = channelLabel(channel);

  return (
    <div className={cn("rounded-xl border border-border bg-background overflow-hidden shadow-sm", className)}>
      <div className="flex items-center justify-between border-b border-border bg-surface px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary-soft text-primary shrink-0">
            <ChannelIcon className="h-3.5 w-3.5" />
          </div>
          <span className="text-[11px] font-medium text-foreground">{ch} draft</span>
          <span className="text-[10px] text-muted-foreground">· ready to send</span>
        </div>
        <span className="text-[10px] text-muted-foreground font-mono">staged via SFDC + Slack</span>
      </div>

      <div className="border-b border-border px-4 py-2.5 space-y-1 text-xs">
        <div className="flex">
          <span className="w-14 text-muted-foreground shrink-0">To</span>
          <span className="flex-1 text-foreground min-w-0 truncate">
            {decisionMaker.name}{" "}
            <span className="text-muted-foreground font-mono">&lt;{decisionMaker.email}&gt;</span>
          </span>
        </div>
        <div className="flex">
          <span className="w-14 text-muted-foreground shrink-0">Title</span>
          <span className="flex-1 text-foreground min-w-0 truncate">{decisionMaker.title} · {companyName}</span>
        </div>
        {subject && (
          <div className="flex">
            <span className="w-14 text-muted-foreground shrink-0">Subject</span>
            <span className="flex-1 font-medium text-foreground min-w-0 truncate">{subject}</span>
          </div>
        )}
      </div>

      <div className="px-4 py-4">
        <div
          className="text-[13px] text-foreground/90 leading-relaxed space-y-3"
          style={{ fontFamily: "Georgia, ui-serif, serif" }}
        >
          {body
            .split(/\n\s*\n/)
            .map((para, i) => (
              <p key={i} className="whitespace-pre-line">
                {para.trim()}
              </p>
            ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground">
          <Paperclip className="h-3 w-3" />
          <span>Personalized · enriched via ZoomInfo · advisory tone · SOC2 audit logged</span>
        </div>
      </div>
    </div>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlaybookActivity } from "@/hooks/usePlaybookActivity";
import { Workflow } from "lucide-react";
import { cn } from "@/lib/utils";
import { HelpTooltip } from "./HelpTooltip";

export function PlaybookActivity() {
  const { data, isLoading, isError } = usePlaybookActivity();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Workflow className="h-4 w-4 text-primary" />
              Playbook Activity
            </CardTitle>
            <CardDescription>Per-playbook funnel across the recovery pipeline</CardDescription>
          </div>
          <HelpTooltip title="What is a playbook?">
            A playbook is a repeatable recovery workflow for a specific kind of risk, such as usage drop or renewal risk. The bars show how far actions moved through the funnel.
          </HelpTooltip>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {isLoading && <Skeleton className="h-32 w-full" />}
        {isError && <p className="text-sm text-muted-foreground py-6 text-center">Playbook activity could not load.</p>}
        {!isLoading && !isError && data?.length === 0 && (
          <p className="text-sm text-muted-foreground py-6 text-center">No playbook activity yet.</p>
        )}
        {data?.map((pb) => {
          const stages = [
            { label: "Queued", value: pb.queued },
            { label: "Delivered", value: pb.delivered },
            { label: "Opened", value: pb.opened },
            { label: "Replied", value: pb.replied },
            { label: "Recovered", value: pb.recovered },
          ];
          const max = Math.max(1, ...stages.map((s) => s.value));
          return (
            <div key={pb.playbook_id} className="rounded-md border bg-card p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{pb.name}</span>
                  <Badge variant="outline" className="text-[10px]">{pb.channel}</Badge>
                  {!pb.active && <Badge variant="secondary" className="text-[10px]">paused</Badge>}
                </div>
                <span className="text-xs text-muted-foreground">{pb.totalActions} total</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {stages.map((s, i) => (
                  <div key={s.label} className="space-y-1">
                    <div className="h-12 rounded-sm bg-muted/40 relative overflow-hidden flex items-end">
                      <div
                        className={cn(
                          "w-full transition-all",
                          i === 4 ? "bg-emerald-500/70" : "bg-primary/60",
                        )}
                        style={{ height: `${(s.value / max) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-[10px] text-muted-foreground">{s.label}</span>
                      <span className="text-xs font-semibold tabular-nums">{s.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

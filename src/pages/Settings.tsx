import { useEffect, useState } from "react";
import { AppLayout } from "@/components/command-center/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlaybooks } from "@/hooks/usePlaybooks";
import { useAccounts } from "@/hooks/useAccounts";
import { useAttributionWithDollars } from "@/hooks/useAttributionWithDollars";
import { CohortBadge } from "@/components/command-center/CohortBadge";
import { HelpTooltip } from "@/components/command-center/HelpTooltip";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { formatPct, formatUSD } from "@/lib/urgency";
import { toast } from "@/hooks/use-toast";

const Settings = () => {
  const { data: playbooks, isLoading: lp } = usePlaybooks();
  const { data: accounts, isLoading: la } = useAccounts();
  const { data: attribution } = useAttributionWithDollars();

  const [activeMap, setActiveMap] = useState<Record<string, boolean>>({});
  const [bountyMap, setBountyMap] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!playbooks) return;
    setActiveMap(Object.fromEntries(playbooks.map((p) => [p.id, p.active])));
    setBountyMap(Object.fromEntries(playbooks.map((p) => [p.id, Number(p.default_bounty_pct)])));
  }, [playbooks]);

  const cohortCounts = (accounts ?? []).reduce(
    (acc, a) => {
      acc[a.cohort] = (acc[a.cohort] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <AppLayout title="Settings" subtitle="Playbooks, cohorts, and attribution configuration">
      <SectionExplainer title="What settings do in this demo">
        These controls explain how Fidion would be configured. Toggle and bounty changes are simulated locally in the demo interface, so you can explore the workflow without changing backend data.
      </SectionExplainer>
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg">Playbooks</CardTitle>
              <CardDescription>Toggle availability and adjust default bounty per playbook.</CardDescription>
            </div>
            <HelpTooltip title="What are playbook settings?">
              The toggle controls whether a playbook is available. The bounty percentage is the incentive tied to recovered ARR when that playbook succeeds.
            </HelpTooltip>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {lp && <Skeleton className="h-32 w-full" />}
          {playbooks?.map((pb) => (
            <div
              key={pb.id}
              className="flex items-center justify-between gap-3 rounded-md border bg-card p-3"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">{pb.name}</span>
                  <Badge variant="outline" className="text-[10px]">{pb.channel}</Badge>
                  <Badge variant="outline" className="text-[10px]">{pb.trigger_type}</Badge>
                </div>
                {pb.description && (
                  <p className="text-xs text-muted-foreground">{pb.description}</p>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="20"
                    className="h-8 w-20 text-sm"
                    value={bountyMap[pb.id] ?? 0}
                    onChange={(e) =>
                      setBountyMap((m) => ({ ...m, [pb.id]: Number(e.target.value) }))
                    }
                    onBlur={() =>
                      toast({
                        title: "Bounty updated",
                        description: `${pb.name} now uses ${bountyMap[pb.id]?.toFixed(1)}% bounty.`,
                      })
                    }
                  />
                  <span className="text-xs text-muted-foreground">%</span>
                </div>
                <Switch
                  checked={activeMap[pb.id] ?? false}
                  onCheckedChange={(v) => {
                    setActiveMap((m) => ({ ...m, [pb.id]: v }));
                    toast({
                      title: v ? "Playbook activated" : "Playbook paused",
                      description: pb.name,
                    });
                  }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-lg">Cohort Overview</CardTitle>
                <CardDescription>Current treatment vs. control split for attribution.</CardDescription>
              </div>
              <HelpTooltip title="Why cohorts matter">
                Treatment accounts use Fidion. Control accounts act as the comparison group so the app can estimate incremental lift.
              </HelpTooltip>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {la && <Skeleton className="h-20 w-full" />}
            {!la && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md border bg-card p-3">
                    <CohortBadge cohort="treatment" />
                    <p className="text-2xl font-semibold mt-2 tabular-nums">{cohortCounts.treatment ?? 0}</p>
                    <p className="text-[10px] text-muted-foreground">accounts</p>
                  </div>
                  <div className="rounded-md border bg-card p-3">
                    <CohortBadge cohort="control" />
                    <p className="text-2xl font-semibold mt-2 tabular-nums">{cohortCounts.control ?? 0}</p>
                    <p className="text-[10px] text-muted-foreground">accounts</p>
                  </div>
                </div>
                <div className="space-y-1 max-h-64 overflow-auto">
                  {accounts?.map((a) => (
                    <div key={a.id} className="flex items-center justify-between text-xs py-1.5 border-b last:border-0">
                      <span className="truncate">{a.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground tabular-nums">{formatUSD(Number(a.arr_usd))}</span>
                        <CohortBadge cohort={a.cohort} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-lg">Attribution Configuration</CardTitle>
                <CardDescription>How Fidion measures incremental impact.</CardDescription>
              </div>
              <HelpTooltip title="How attribution is calculated">
                Incremental ARR equals the recovery-rate lift between treatment and control multiplied by treatment ARR at risk.
              </HelpTooltip>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Method</span>
              <span className="font-medium">Treatment vs. Control holdout</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Window</span>
              <span className="font-medium">Last 30 days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Period</span>
              <span className="font-medium">{attribution?.period_label ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Treatment rate</span>
              <span className="font-medium">{attribution ? formatPct(Number(attribution.treatment_recovery_rate)) : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Control rate</span>
              <span className="font-medium">{attribution ? formatPct(Number(attribution.control_recovery_rate)) : "—"}</span>
            </div>
            <div className="flex justify-between border-t pt-2 mt-2">
              <span className="text-muted-foreground">Incremental ARR</span>
              <span className="font-semibold text-primary">{attribution ? formatUSD(attribution.incrementalArrUsd) : "—"}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Settings;

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccounts } from "@/hooks/useAccounts";
import { useSignals } from "@/hooks/useSignals";
import { useRecoveryActions } from "@/hooks/useRecoveryActions";
import { useAttributionWithDollars } from "@/hooks/useAttributionWithDollars";
import { formatUSD } from "@/lib/urgency";
import { Activity, AlertTriangle, Droplets, Sparkles } from "lucide-react";
import { HelpTooltip } from "./HelpTooltip";
import { cn } from "@/lib/utils";
import { samplePlaybooks } from "@/lib/sampleData";

function Sparkline({ trendDown = false }: { trendDown?: boolean }) {
  const points = trendDown
    ? "0,4 12,5 24,8 36,7 48,11 60,10 72,14 84,13 96,17 108,16 120,19"
    : "0,18 12,16 24,17 36,12 48,13 60,9 72,11 84,6 96,8 108,4 120,5";
  return (
    <svg viewBox="0 0 120 24" className="mt-2 w-full h-6 text-primary" preserveAspectRatio="none">
      <polyline fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
  hint,
  help,
  loading,
  withSpark,
  trendDown,
  glow,
}: {
  label: string;
  value: string;
  icon: typeof Activity;
  hint?: string;
  help: string;
  loading?: boolean;
  withSpark?: boolean;
  trendDown?: boolean;
  glow?: boolean;
}) {
  return (
    <Card
      className={cn(
        "border-border border-l-4 border-l-primary relative overflow-hidden",
        glow && "shadow-[0_0_0_1px_hsl(var(--primary)/0.15),0_8px_32px_-8px_hsl(var(--primary)/0.35)]",
      )}
    >
      {glow && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-transparent"
        />
      )}
      <CardContent className="p-4 relative">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{label}</p>
              <HelpTooltip title={label} className="h-5 w-5 border-0 bg-transparent">
                {help}
              </HelpTooltip>
            </div>
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <p className="text-3xl font-semibold font-mono tabular-nums text-foreground tracking-tight">
                {value}
              </p>
            )}
            {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
          </div>
          <div className="h-9 w-9 rounded-lg bg-primary-soft flex items-center justify-center text-primary shrink-0">
            <Icon className="h-4 w-4" />
          </div>
        </div>
        {withSpark && <Sparkline trendDown={trendDown} />}
      </CardContent>
    </Card>
  );
}

export function KpiBar() {
  const { data: accounts, isLoading: la } = useAccounts();
  const { data: signals, isLoading: ls } = useSignals();
  const { data: actions, isLoading: lr } = useRecoveryActions();
  const { data: attribution, isLoading: lt } = useAttributionWithDollars();

  // Leaked Revenue = ARR currently at risk (sum of unresolved signals' arr_at_stake or account ARR)
  const leakedRevenue = (signals ?? [])
    .filter((s: any) => !s.resolved)
    .reduce(
      (sum: number, s: any) => sum + Number(s.arr_at_stake ?? s.accounts?.arr_usd ?? 0),
      0,
    );

  const monitoredArr = (accounts ?? []).reduce((s: number, a: any) => s + Number(a.arr_usd ?? 0), 0);
  const activeRecoveries = (actions ?? []).filter((a: any) => !a.recovered).length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <div data-tour="kpi-monitored">
        <Stat
          label="Total Monitored ARR"
          value={formatUSD(monitoredArr)}
          icon={Activity}
          hint={`${accounts?.length ?? 0} accounts under watch`}
          help="Total annual recurring revenue across every account Fidion is currently monitoring for risk and expansion signals."
          loading={la}
          withSpark
        />
      </div>
      <div data-tour="kpi-leaked">
        <Stat
          label="Leaked Revenue"
          value={formatUSD(leakedRevenue)}
          icon={Droplets}
          hint={`${signals?.filter((s: any) => !s.resolved).length ?? 0} open signals`}
          help="ARR currently at risk — the sum of unresolved signals weighted by the affected account ARR. Goes down when you resolve a signal."
          loading={ls}
          withSpark
          trendDown
        />
      </div>
      <div data-tour="kpi-active">
        <Stat
          label="Active Recoveries"
          value={String(activeRecoveries)}
          icon={AlertTriangle}
          hint={`${samplePlaybooks.reduce((total, playbook) => total + playbook.recovered, 0)} recovered total`}
          help="Recovery actions Fidion is currently running. Each one is a playbook-driven outreach in flight."
          loading={lr}
        />
      </div>
      <div data-tour="kpi-incremental">
        <Stat
          label="Incremental ARR"
          value={attribution ? formatUSD(attribution.incrementalArrUsd) : "—"}
          icon={Sparkles}
          hint="30-day delta · vs control"
          help="ARR successfully recovered because Fidion outperformed the control cohort over the last 30 days. (treatment_rate − control_rate) × ARR at risk."
          loading={lt}
          withSpark
          glow
        />
      </div>
    </div>
  );
}

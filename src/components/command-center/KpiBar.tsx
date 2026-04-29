import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccounts } from "@/hooks/useAccounts";
import { useSignals } from "@/hooks/useSignals";
import { useRecoveryActions } from "@/hooks/useRecoveryActions";
import { useAttributionWithDollars } from "@/hooks/useAttributionWithDollars";
import { formatUSD } from "@/lib/urgency";
import { Activity, AlertTriangle, DollarSign, Users } from "lucide-react";
import { HelpTooltip } from "./HelpTooltip";

function Sparkline() {
  return (
    <svg viewBox="0 0 120 24" className="mt-2 w-full h-6 text-primary" preserveAspectRatio="none">
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points="0,18 12,16 24,17 36,12 48,13 60,9 72,11 84,6 96,8 108,4 120,5"
      />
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
}: {
  label: string;
  value: string;
  icon: typeof Activity;
  hint?: string;
  help: string;
  loading?: boolean;
  withSpark?: boolean;
}) {
  return (
    <Card className="border-border">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-xs text-muted-foreground">{label}</p>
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
        {withSpark && <Sparkline />}
      </CardContent>
    </Card>
  );
}

export function KpiBar() {
  const { data: accounts, isLoading: la } = useAccounts();
  const { data: signals, isLoading: ls } = useSignals();
  const { data: actions, isLoading: lr } = useRecoveryActions();
  const { data: attribution, isLoading: lt } = useAttributionWithDollars();

  const arrAtRisk = (signals ?? []).reduce(
    (sum, s) => sum + Number((s as any).accounts?.arr_usd ?? 0),
    0,
  );

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat
        label="Active accounts"
        value={String(accounts?.length ?? 0)}
        icon={Users}
        help="The number of customer accounts included in this demo workspace. These accounts are monitored for revenue risk signals."
        loading={la}
      />
      <Stat
        label="Active risk signals"
        value={String(signals?.length ?? 0)}
        icon={AlertTriangle}
        hint={`${formatUSD(arrAtRisk)} ARR at risk`}
        help="Signals are risk events such as usage drops, executive changes, renewal risk, or support spikes. ARR at risk is the annual revenue attached to the affected accounts."
        loading={ls}
      />
      <Stat
        label="Recovery actions"
        value={String(actions?.length ?? 0)}
        icon={Activity}
        hint={`${actions?.filter((a) => a.recovered).length ?? 0} recovered`}
        help="Recovery actions are playbook-driven outreach steps Fidion can execute to try to save an at-risk account."
        loading={lr}
      />
      <Stat
        label="Incremental ARR (30d)"
        value={attribution ? formatUSD(attribution.incrementalArrUsd) : "—"}
        icon={DollarSign}
        hint="Attributable to Fidion vs control"
        help="Estimated annual recurring revenue recovered because Fidion performed better than the control group over the last 30 days."
        loading={lt}
        withSpark
      />
    </div>
  );
}

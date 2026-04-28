import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccounts } from "@/hooks/useAccounts";
import { useSignals } from "@/hooks/useSignals";
import { useRecoveryActions } from "@/hooks/useRecoveryActions";
import { useAttributionWithDollars } from "@/hooks/useAttributionWithDollars";
import { formatUSD } from "@/lib/urgency";
import { Activity, AlertTriangle, DollarSign, Users } from "lucide-react";

function Stat({
  label,
  value,
  icon: Icon,
  hint,
  loading,
}: {
  label: string;
  value: string;
  icon: typeof Activity;
  hint?: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">{label}</p>
            {loading ? (
              <Skeleton className="h-7 w-20" />
            ) : (
              <p className="text-2xl font-semibold tabular-nums">{value}</p>
            )}
            {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
          </div>
          <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center text-primary">
            <Icon className="h-4 w-4" />
          </div>
        </div>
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
        loading={la}
      />
      <Stat
        label="Open signals"
        value={String(signals?.length ?? 0)}
        icon={AlertTriangle}
        hint={`${formatUSD(arrAtRisk)} ARR at risk`}
        loading={ls}
      />
      <Stat
        label="Recovery actions"
        value={String(actions?.length ?? 0)}
        icon={Activity}
        hint={`${actions?.filter((a) => a.recovered).length ?? 0} recovered`}
        loading={lr}
      />
      <Stat
        label="Incremental ARR (30d)"
        value={attribution ? formatUSD(attribution.incrementalArrUsd) : "—"}
        icon={DollarSign}
        hint="Attributable to Fidion"
        loading={lt}
      />
    </div>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAttributionWithDollars } from "@/hooks/useAttributionWithDollars";
import { formatPct, formatUSD } from "@/lib/urgency";
import { TrendingUp, Info } from "lucide-react";

export function AttributionAudit() {
  const { data, isLoading } = useAttributionWithDollars();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Attribution Audit
        </CardTitle>
        <CardDescription>Treatment vs. control cohort performance</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && <Skeleton className="h-40 w-full" />}
        {!isLoading && data && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border bg-card p-3">
                <p className="text-xs text-muted-foreground mb-1">Treatment recovery rate</p>
                <p className="text-2xl font-semibold">{formatPct(Number(data.treatment_recovery_rate))}</p>
                <p className="text-[10px] text-muted-foreground mt-1">ARR addressed: {formatUSD(Number(data.treatment_arr_usd))}</p>
              </div>
              <div className="rounded-md border bg-card p-3">
                <p className="text-xs text-muted-foreground mb-1">Control recovery rate</p>
                <p className="text-2xl font-semibold">{formatPct(Number(data.control_recovery_rate))}</p>
                <p className="text-[10px] text-muted-foreground mt-1">ARR addressed: {formatUSD(Number(data.control_arr_usd))}</p>
              </div>
            </div>

            <div className="rounded-md border border-primary/20 bg-primary/5 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">Net lift attributable to Fidion</span>
                <Badge className="bg-primary/15 text-primary border-primary/30 border">
                  +{formatPct(data.liftPct)} lift
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium flex items-center gap-1.5">
                  Estimated incremental ARR recovered
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3 w-3 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs">
                      (treatment recovery rate − control recovery rate) × ARR-at-risk in the treatment cohort. Computed over the last 30 days.
                    </TooltipContent>
                  </Tooltip>
                </span>
                <span className="text-xl font-bold text-primary tabular-nums">
                  {formatUSD(data.incrementalArrUsd)}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground">Last 30 days · {data.period_label}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

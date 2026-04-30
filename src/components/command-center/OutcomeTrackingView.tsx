import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAttributionWithDollars } from "@/hooks/useAttributionWithDollars";
import { useRecoveryActions } from "@/hooks/useRecoveryActions";
import { formatUSD } from "@/lib/urgency";
import { TrendingUp, ChevronRight } from "lucide-react";

const MILESTONES = ["Detected", "Staged", "Approved", "Recovered"];

export function OutcomeTrackingView() {
  const { data: attr, isLoading: aLoading } = useAttributionWithDollars();
  const { data: actions, isLoading: rLoading } = useRecoveryActions();

  return (
    <div className="space-y-4">
      {/* Hero metric */}
      <Card className="border-primary/30 bg-gradient-to-br from-primary-soft/40 to-transparent">
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Incremental ARR Recovered
              </p>
              {aLoading ? (
                <Skeleton className="h-10 w-48 mt-1" />
              ) : (
                <p className="text-4xl font-bold text-primary tabular-nums mt-1">
                  {formatUSD(attr?.incrementalArrUsd ?? 0)}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Net lift attributable to Fidion · last 30 days · {attr?.period_label ?? "—"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recovery Ledger */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recovery Ledger</CardTitle>
          <CardDescription>Every account Fidion touched, with milestones and dollar impact.</CardDescription>
        </CardHeader>
        <CardContent>
          {rLoading && <Skeleton className="h-40 w-full" />}
          {!rLoading && (!actions || actions.length === 0) && (
            <p className="text-sm text-muted-foreground py-6 text-center">No recovery activity yet.</p>
          )}
          {!rLoading && actions && actions.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-[10px] uppercase tracking-wider">Account</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider">Signal Source</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider">Milestones</TableHead>
                  <TableHead className="text-[10px] uppercase tracking-wider text-right">Total ARR Saved</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {actions.map((a: any) => {
                  const acc = a.accounts;
                  const sig = a.signals;
                  const status = (a.status ?? "queued").toLowerCase();
                  const reachedIdx = a.recovered ? 3 : status === "sent" || status === "approved" ? 2 : status === "staged" ? 1 : 0;
                  const arrSaved = a.recovered ? Number(acc?.arr_usd ?? 0) : 0;
                  return (
                    <TableRow key={a.id}>
                      <TableCell className="text-sm font-medium">{acc?.name ?? a.account_id}</TableCell>
                      <TableCell className="text-xs text-muted-foreground capitalize">{sig?.signal_type ?? "—"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 flex-wrap">
                          {MILESTONES.map((m, i) => (
                            <span key={m} className="inline-flex items-center gap-1">
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded border ${
                                  i <= reachedIdx
                                    ? "border-primary/30 bg-primary-soft/40 text-primary"
                                    : "border-border text-muted-foreground/60"
                                }`}
                              >
                                {m}
                              </span>
                              {i < MILESTONES.length - 1 && (
                                <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
                              )}
                            </span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-sm font-semibold tabular-nums text-primary">
                        {arrSaved > 0 ? formatUSD(arrSaved) : <span className="text-muted-foreground">—</span>}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

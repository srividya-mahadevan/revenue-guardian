import { AppLayout } from "@/components/command-center/AppLayout";
import { CohortBadge } from "@/components/command-center/CohortBadge";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccounts } from "@/hooks/useAccounts";
import { formatUSD } from "@/lib/urgency";

const Accounts = () => {
  const { data: accounts, isLoading, isError } = useAccounts();

  return (
    <AppLayout title="Accounts & Cohorts" subtitle="Customer revenue, health, and measurement groups">
      <SectionExplainer title="Why cohorts exist">
        Treatment accounts are monitored by Fidion. Control accounts are used as a comparison group so attribution can estimate what Fidion changed versus what may have happened naturally.
      </SectionExplainer>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Account list</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading && <Skeleton className="h-48 w-full" />}
          {isError && <p className="text-sm text-muted-foreground py-6 text-center">Accounts could not load.</p>}
          {accounts?.map((account) => (
            <div key={account.id} className="grid grid-cols-2 md:grid-cols-5 gap-3 rounded-md border p-3 text-sm">
              <div className="col-span-2 md:col-span-1">
                <p className="font-medium">{account.name}</p>
                <p className="text-xs text-muted-foreground">{account.industry ?? "No industry"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">ARR</p>
                <p className="font-medium tabular-nums">{formatUSD(Number(account.arr_usd))}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Health</p>
                <p className="font-medium tabular-nums">{account.health_score}/100</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">CSM</p>
                <p className="font-medium">{account.csm ?? "—"}</p>
              </div>
              <div className="flex items-center md:justify-end">
                <CohortBadge cohort={account.cohort} />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppLayout>
  );
};

export default Accounts;
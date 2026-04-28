import { AppLayout } from "@/components/command-center/AppLayout";
import { AttributionAudit } from "@/components/command-center/AttributionAudit";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Attribution = () => (
  <AppLayout title="Attribution" subtitle="Estimate revenue recovered because of Fidion">
    <SectionExplainer title="Why attribution matters">
      A recovery dashboard should not only count saved accounts. It should estimate what changed because Fidion acted. This page compares the treatment cohort against a control cohort to calculate incremental ARR.
    </SectionExplainer>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <AttributionAudit />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Formula</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="rounded-md border bg-muted/30 p-3 font-mono text-xs text-foreground">
            Incremental ARR = (Treatment rate - Control rate) × Treatment ARR at risk
          </div>
          <p>
            Treatment means accounts using Fidion. Control means comparable accounts held back for measurement.
          </p>
          <p>
            The difference between those recovery rates is the lift attributed to Fidion.
          </p>
        </CardContent>
      </Card>
    </div>
  </AppLayout>
);

export default Attribution;
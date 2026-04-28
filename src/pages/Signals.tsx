import { AppLayout } from "@/components/command-center/AppLayout";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { SignalsFeed } from "@/components/command-center/SignalsFeed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const Signals = () => (
  <AppLayout title="Live Signals" subtitle="Understand which accounts need attention first">
    <SectionExplainer title="What a signal means">
      A signal is a customer event that may indicate churn, contraction, or renewal risk. Fidion turns these events into a prioritized feed so the team knows where to act first.
    </SectionExplainer>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <SignalsFeed />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">How to read urgency</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex items-center justify-between gap-3">
            <span>Critical signals are fresh, high-severity risks.</span>
            <Badge variant="destructive">Critical</Badge>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span>Warning signals should be handled soon.</span>
            <Badge variant="secondary">Warning</Badge>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span>Info signals are lower-priority context.</span>
            <Badge variant="outline">Info</Badge>
          </div>
          <p className="pt-2 border-t">
            The urgency score decays over time, so recently detected risks stay more prominent than older events.
          </p>
        </CardContent>
      </Card>
    </div>
  </AppLayout>
);

export default Signals;
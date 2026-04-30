import { AppLayout } from "@/components/command-center/AppLayout";
import { AttributionAudit } from "@/components/command-center/AttributionAudit";
import { OutcomeTrackingView } from "@/components/command-center/OutcomeTrackingView";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";

const Attribution = () => (
  <AppLayout title="Outcome Tracking" subtitle="Hard ROI — every dollar Fidion saved, attributed and auditable">
    <SectionExplainer title="The bottom line, front and center">
      A recovery dashboard should not just count touches. It should show the dollars Fidion put back on the table — with an honest treatment-vs-control comparison so the lift is real, not flattering.
    </SectionExplainer>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
      <div className="lg:col-span-2">
        <OutcomeTrackingView />
      </div>
      <div className="lg:col-span-1">
        <AttributionAudit />
      </div>
    </div>
  </AppLayout>
);

export default Attribution;

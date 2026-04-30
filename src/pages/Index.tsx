import { AppLayout } from "@/components/command-center/AppLayout";
import { KpiBar } from "@/components/command-center/KpiBar";
import { SignalsFeed } from "@/components/command-center/SignalsFeed";
import { RecoveryQueue } from "@/components/command-center/RecoveryQueue";
import { AttributionAudit } from "@/components/command-center/AttributionAudit";
import { PlaybookActivity } from "@/components/command-center/PlaybookActivity";
import { OnboardingChecklist } from "@/components/command-center/OnboardingChecklist";

const Index = () => {
  return (
    <AppLayout
      title="Command Center"
      subtitle="Real-time revenue protection across your customer base"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <div className="lg:col-span-2">
          <KpiBar />
        </div>
        <div className="lg:col-span-1">
          <OnboardingChecklist />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SignalsFeed />
        <RecoveryQueue />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AttributionAudit />
        <PlaybookActivity />
      </div>
    </AppLayout>
  );
};

export default Index;

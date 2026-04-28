import { AppLayout } from "@/components/command-center/AppLayout";
import { KpiBar } from "@/components/command-center/KpiBar";
import { SignalsFeed } from "@/components/command-center/SignalsFeed";
import { RecoveryQueue } from "@/components/command-center/RecoveryQueue";
import { AttributionAudit } from "@/components/command-center/AttributionAudit";
import { PlaybookActivity } from "@/components/command-center/PlaybookActivity";

const Index = () => {
  return (
    <AppLayout
      title="Command Center"
      subtitle="Real-time revenue protection across your customer base"
    >
      <KpiBar />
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

import { AppLayout } from "@/components/command-center/AppLayout";
import { LiveOutbox } from "@/components/command-center/LiveOutbox";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const stages = [
  ["Queued", "Draft is ready and waiting for the cool-off window."],
  ["Sent", "Fidion just dispatched the personalized outreach via HubSpot."],
  ["Delivered", "The message reached the recipient's inbox."],
  ["Opened", "The recipient engaged with the message."],
  ["Replied", "The customer or owner responded."],
  ["Recovered", "Risk resolved. ARR counted as protected."],
];

const Recovery = () => (
  <AppLayout title="Recovery Queue" subtitle="Live Outbox — every message Fidion has sent on your behalf">
    <SectionExplainer title="What happens in recovery">
      Each signal becomes a draft. Fidion personalizes it with the right decision maker, sends it through the connected channel, and tracks delivery, opens, and replies in real time. Click any row to expand the full transcript.
    </SectionExplainer>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <LiveOutbox />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Lifecycle</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stages.map(([label, text]) => (
            <div key={label} className="rounded-md border p-3">
              <p className="text-sm font-medium">{label}</p>
              <p className="text-xs text-muted-foreground mt-1">{text}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  </AppLayout>
);

export default Recovery;

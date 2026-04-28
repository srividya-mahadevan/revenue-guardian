import { AppLayout } from "@/components/command-center/AppLayout";
import { RecoveryQueue } from "@/components/command-center/RecoveryQueue";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const stages = [
  ["Queued", "The action is ready and waiting to be sent."],
  ["Delivered", "The message or workflow reached the intended channel."],
  ["Opened", "The recipient engaged with the message."],
  ["Replied", "The customer or owner responded."],
  ["Recovered", "The account risk was resolved and ARR is counted as protected."],
];

const Recovery = () => (
  <AppLayout title="Recovery Queue" subtitle="Track every revenue recovery action">
    <SectionExplainer title="What happens in recovery">
      Fidion connects each signal to a playbook, then tracks the action through delivery, engagement, reply, and recovery. In this demo, the button simulates those downstream events locally.
    </SectionExplainer>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <RecoveryQueue />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Status guide</CardTitle>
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
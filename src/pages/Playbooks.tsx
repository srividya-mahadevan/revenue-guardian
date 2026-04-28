import { AppLayout } from "@/components/command-center/AppLayout";
import { PlaybookActivity } from "@/components/command-center/PlaybookActivity";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlaybooks } from "@/hooks/usePlaybooks";

const Playbooks = () => {
  const { data: playbooks } = usePlaybooks();

  return (
    <AppLayout title="Playbooks" subtitle="Repeatable workflows for each revenue-risk pattern">
      <SectionExplainer title="What playbooks do">
        Playbooks standardize how Fidion reacts to common risk types. Each one defines the trigger, channel, and default bounty used when recovery actions are created.
      </SectionExplainer>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <PlaybookActivity />
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Configured playbooks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {playbooks?.map((pb) => (
              <div key={pb.id} className="rounded-md border p-3">
                <p className="text-sm font-medium">{pb.name}</p>
                <p className="text-xs text-muted-foreground mt-1">Trigger: {pb.trigger_type}</p>
                <p className="text-xs text-muted-foreground">Channel: {pb.channel}</p>
                <p className="text-xs text-muted-foreground">Default bounty: {Number(pb.default_bounty_pct).toFixed(1)}%</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default Playbooks;
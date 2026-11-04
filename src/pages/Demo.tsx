import { AppLayout } from "@/components/command-center/AppLayout";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, MailOpen, Play, Send, Sparkles, Target, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDemoTour } from "@/lib/demoTour";

const storyboard = [
  { title: "Risk detected", text: "Fidion flags Beacon Collaboration — usage drop, owner gone quiet.", icon: Zap },
  { title: "Reasoning streams", text: "Three weighted signals add up to ninety-one percent confidence.", icon: Target },
  { title: "Self-heal fires", text: "It cleans the outdated CRM owner field while you watch.", icon: Sparkles },
  { title: "Outreach drafted", text: "A personalized message — addressed to Daniel, not a template.", icon: Send },
  { title: "Delivery tracked", text: "Sent → delivered → opened, live in the Outbox.", icon: MailOpen },
  { title: "Lift attributed", text: "Treatment cohort outperforms control. Incremental ARR ticks up.", icon: CheckCircle2 },
];

const Demo = () => {
  const navigate = useNavigate();
  const { start, running } = useDemoTour();

  const launch = () => {
    navigate("/dashboard");
    // small wait so the dashboard mounts before step 1 runs
    setTimeout(() => start(), 300);
  };

  return (
    <AppLayout title="Demo Mode" subtitle="A guided, live walkthrough through the actual product">
      <SectionExplainer title="What this demo does">
        Click <span className="font-medium text-foreground">Start guided tour</span> and Fidion will drive the dashboard for you — opening the Agent pane, approving the outreach, advancing the Outbox, landing on Attribution, and looping back. Roughly forty seconds end-to-end. Pause or skip from the narrator at the bottom-right.
      </SectionExplainer>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg">Live walkthrough</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Best viewed full-screen. Tip: append <code className="font-mono text-xs px-1 rounded bg-muted">?demo=1</code> to any URL to auto-start.
            </p>
          </div>
          <Button onClick={launch} disabled={running} size="lg">
            <Play className="h-4 w-4" />
            {running ? "Tour running…" : "Start guided tour"}
          </Button>
        </CardHeader>
        <CardContent>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Storyboard — what you'll see
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {storyboard.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="rounded-md border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <Badge variant="outline">Step {index + 1}</Badge>
                  </div>
                  <p className="font-medium mt-3">{step.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{step.text}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
};

export default Demo;

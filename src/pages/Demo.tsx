import { useState } from "react";
import { AppLayout } from "@/components/command-center/AppLayout";
import { SectionExplainer } from "@/components/command-center/SectionExplainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, MailOpen, Play, Send, Sparkles, Target, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const demoSteps = [
  { title: "Risk detected", text: "A high-value account shows a sharp usage drop.", icon: Zap },
  { title: "Urgency scored", text: "Fidion ranks the account as critical because ARR is high and the signal is fresh.", icon: Target },
  { title: "Playbook selected", text: "The Usage Drop Recovery playbook chooses the right message and channel.", icon: Sparkles },
  { title: "Action delivered", text: "The recovery message reaches the account owner or customer channel.", icon: Send },
  { title: "Engagement tracked", text: "The workflow tracks opened and replied events as the account engages.", icon: MailOpen },
  { title: "ARR recovered", text: "If the risk resolves, the protected ARR contributes to attribution.", icon: CheckCircle2 },
];

const Demo = () => {
  const [activeStep, setActiveStep] = useState(0);

  const runDemo = () => {
    setActiveStep(0);
    demoSteps.forEach((_, index) => {
      setTimeout(() => setActiveStep(index), index * 700);
    });
  };

  return (
    <AppLayout title="Demo Mode" subtitle="A guided walkthrough for first-time viewers">
      <SectionExplainer title="What this demo shows">
        This page turns the dashboard into a simple story: Fidion finds a risk, chooses a recovery playbook, tracks engagement, and estimates the ARR protected by the intervention.
      </SectionExplainer>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="text-lg">Guided recovery walkthrough</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">Use this when showing the product to someone who has not seen the dashboard before.</p>
          </div>
          <Button onClick={runDemo}>
            <Play className="h-4 w-4" />
            Run demo
          </Button>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {demoSteps.map((step, index) => {
            const Icon = step.icon;
            const reached = index <= activeStep;
            return (
              <div
                key={step.title}
                className={cn(
                  "rounded-md border p-4 transition-colors",
                  reached ? "bg-primary/5 border-primary/30" : "bg-card",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <Badge variant={reached ? "default" : "outline"}>Step {index + 1}</Badge>
                </div>
                <p className="font-medium mt-3">{step.title}</p>
                <p className="text-sm text-muted-foreground mt-1">{step.text}</p>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </AppLayout>
  );
};

export default Demo;
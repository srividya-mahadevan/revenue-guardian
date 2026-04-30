import { useEffect, useState } from "react";
import { CheckCircle2, ChevronDown, Circle, Rocket } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "fidion-onboarding-v1";

const STEPS = [
  { id: "crm", label: "Connect CRM" },
  { id: "leak", label: "Review your first leak" },
  { id: "rescue", label: "Approve a Rescue Kit" },
  { id: "slack", label: "Enable Slack alerts" },
];

function loadState(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function OnboardingChecklist() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState(true);

  useEffect(() => setDone(loadState()), []);

  const toggle = (id: string) => {
    const next = { ...done, [id]: !done[id] };
    setDone(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const completed = STEPS.filter((s) => done[s.id]).length;
  const total = STEPS.length;
  const pct = Math.round((completed / total) * 100);

  return (
    <Card className="border-primary/20">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger className="w-full text-left p-4 flex items-center gap-3 hover:bg-accent/30 transition-colors rounded-t-lg">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary-soft text-primary">
            <Rocket className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-none">Get started with Fidion</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {completed} of {total} complete · {pct}%
            </p>
          </div>
          <div className="h-1.5 w-24 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform",
              !open && "-rotate-90",
            )}
          />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 pb-3 space-y-1">
            {STEPS.map((step, i) => {
              const isDone = done[step.id];
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => toggle(step.id)}
                  className="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accent/40 transition-colors text-left"
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground/50 shrink-0" />
                  )}
                  <span className="text-[10px] text-muted-foreground font-mono w-4">
                    {i + 1}.
                  </span>
                  <span
                    className={cn(
                      "text-sm",
                      isDone && "text-muted-foreground line-through",
                    )}
                  >
                    {step.label}
                  </span>
                </button>
              );
            })}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

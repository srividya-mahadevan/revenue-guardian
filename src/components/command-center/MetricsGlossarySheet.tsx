import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const metrics = [
  {
    name: "Active risk signals",
    desc: "Open risk events Fidion is currently monitoring across the customer base.",
    formula: "count(signals where resolved = false)",
  },
  {
    name: "ARR at risk",
    desc: "Annual recurring revenue attached to accounts with at least one open signal.",
    formula: "Σ accounts.arr_usd where signal.resolved = false",
  },
  {
    name: "Urgency score",
    desc: "How urgently an account should be touched. Combines severity and freshness so old criticals decay over time.",
    formula: "severity_weight × recency_decay(detected_at)",
  },
  {
    name: "Recovery rate",
    desc: "Share of recovery actions that successfully prevented churn or contraction.",
    formula: "recovered_actions / total_actions",
  },
  {
    name: "Incremental ARR",
    desc: "ARR saved by Fidion above and beyond what the control cohort would have saved on its own.",
    formula: "(treatment_rate − control_rate) × treatment_arr",
  },
  {
    name: "Bounty",
    desc: "The dollar value of running a single recovery action, used for prioritization.",
    formula: "account.arr_usd × playbook.bounty_pct",
  },
  {
    name: "Cohort",
    desc: "Whether an account is in the Fidion treatment group or the human-only control group.",
    formula: "accounts.cohort ∈ { treatment, control }",
  },
];

export function MetricsGlossarySheet() {
  return (
    <Sheet>
      <Tooltip>
        <TooltipTrigger asChild>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Metrics & math">
              <BookOpen className="h-4 w-4" />
            </Button>
          </SheetTrigger>
        </TooltipTrigger>
        <TooltipContent>Metrics & math</TooltipContent>
      </Tooltip>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Metrics & math</SheetTitle>
          <SheetDescription>
            Every number in the Command Center, defined in plain English with the formula behind it.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-5">
          {metrics.map((m) => (
            <div key={m.name} className="rounded-lg border border-border bg-surface p-4">
              <p className="font-semibold text-sm">{m.name}</p>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
              <pre className="mt-3 rounded-md bg-background border border-border px-3 py-2 text-xs font-mono text-foreground/80 overflow-x-auto">
                {m.formula}
              </pre>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}

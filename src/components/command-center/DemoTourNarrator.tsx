import { Pause, Play, SkipForward, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemoTour } from "@/lib/demoTour";
import { cn } from "@/lib/utils";

export function DemoTourNarrator() {
  const { running, paused, stepIndex, totalSteps, currentStep, pause, resume, skip, stop } = useDemoTour();

  if (!running || !currentStep) return null;

  const progress = ((stepIndex + 1) / totalSteps) * 100;

  return (
    <div
      className={cn(
        "fixed bottom-6 right-6 z-[100] w-[360px] max-w-[calc(100vw-2rem)]",
        "rounded-xl border border-primary/30 bg-background/95 backdrop-blur-md shadow-2xl",
        "animate-fade-in",
      )}
      style={{ boxShadow: "0 20px 60px -10px hsl(var(--primary) / 0.4)" }}
    >
      <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-60 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Live tour · {stepIndex + 1} of {totalSteps}
          </span>
        </div>
        <button
          type="button"
          onClick={stop}
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="End tour"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="px-4 pb-3">
        <p className="text-sm leading-relaxed text-foreground">{currentStep.copy}</p>
      </div>

      <div className="h-1 w-full bg-muted overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="px-3 py-2 flex items-center justify-end gap-1">
        {paused ? (
          <Button variant="ghost" size="sm" onClick={resume} className="h-7 text-xs gap-1">
            <Play className="h-3 w-3" />
            Resume
          </Button>
        ) : (
          <Button variant="ghost" size="sm" onClick={pause} className="h-7 text-xs gap-1">
            <Pause className="h-3 w-3" />
            Pause
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={skip} className="h-7 text-xs gap-1">
          <SkipForward className="h-3 w-3" />
          Skip
        </Button>
      </div>
    </div>
  );
}

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface CohortBadgeProps {
  cohort: string;
  className?: string;
}

export function CohortBadge({ cohort, className }: CohortBadgeProps) {
  const isTreatment = cohort === "treatment";
  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px] uppercase tracking-wide font-medium",
        isTreatment
          ? "border-primary/40 text-primary bg-primary/5"
          : "border-muted-foreground/30 text-muted-foreground",
        className,
      )}
    >
      {isTreatment ? "Treatment" : "Control"}
    </Badge>
  );
}

import { cn } from "@/lib/utils";

interface Props {
  points: Array<{ d: number; v: number }>;
  className?: string;
}

/**
 * The Timeline of Neglect — visualizes how long a risk has been building unattended.
 * Rises from left (older) to right (now). Color shifts from muted to amber/red as risk climbs.
 */
export function NeglectSparkline({ points, className }: Props) {
  if (!points?.length) return null;

  const max = Math.max(...points.map((p) => p.v), 100);
  const w = 120;
  const h = 18;
  const stepX = w / Math.max(points.length - 1, 1);

  const coords = points.map((p, i) => {
    const x = i * stepX;
    const y = h - (p.v / max) * h;
    return { x, y, v: p.v };
  });

  const polyline = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const area = `0,${h} ${polyline} ${w},${h}`;
  const last = coords[coords.length - 1];
  const lastV = last.v;
  const tone = lastV >= 80 ? "text-destructive" : lastV >= 60 ? "text-orange-500" : "text-muted-foreground";

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className={cn("h-4 w-full", tone, className)}
      aria-label="Timeline of neglect"
    >
      <polygon points={area} fill="currentColor" opacity="0.12" />
      <polyline
        points={polyline}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last.x} cy={last.y} r="1.6" fill="currentColor" />
    </svg>
  );
}

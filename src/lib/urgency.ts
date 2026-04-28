export type Severity = "low" | "medium" | "high" | "critical";

export const severityScore: Record<Severity, number> = {
  low: 25,
  medium: 50,
  high: 75,
  critical: 95,
};

export function urgencyLevel(score: number): Severity {
  if (score >= 85) return "critical";
  if (score >= 65) return "high";
  if (score >= 40) return "medium";
  return "low";
}

export function urgencyColor(score: number): string {
  const lvl = urgencyLevel(score);
  switch (lvl) {
    case "critical":
      return "bg-destructive text-destructive-foreground";
    case "high":
      return "bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/30";
    case "medium":
      return "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 border border-yellow-500/30";
    default:
      return "bg-muted text-muted-foreground";
  }
}

export function decayedScore(baseScore: number, detectedAt: string | Date): number {
  const detected = typeof detectedAt === "string" ? new Date(detectedAt) : detectedAt;
  const hours = (Date.now() - detected.getTime()) / 36e5;
  // gentle decay: -1 per 6h, floor at 10
  const decay = Math.floor(hours / 6);
  return Math.max(10, baseScore - decay);
}

export function formatUSD(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(1)}k`;
  }
  return `$${value.toFixed(0)}`;
}

export function formatARR(value: number): string {
  return formatUSD(value);
}

export function formatPct(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function timeAgo(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

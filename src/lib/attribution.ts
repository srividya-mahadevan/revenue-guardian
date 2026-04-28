export interface AttributionInput {
  treatmentRecoveryRate: number; // 0..1
  controlRecoveryRate: number; // 0..1
  treatmentArrUsd: number;
}

export function incrementalARR(input: AttributionInput): number {
  const lift = Math.max(0, input.treatmentRecoveryRate - input.controlRecoveryRate);
  // The treatment ARR represents the ARR-at-risk that was addressed by the treatment cohort.
  // Incremental = lift * ARR-at-risk.
  return lift * input.treatmentArrUsd;
}

export function liftPct(input: AttributionInput): number {
  if (input.controlRecoveryRate <= 0) return 0;
  return (input.treatmentRecoveryRate - input.controlRecoveryRate) / input.controlRecoveryRate;
}

export function confidenceBand(treatmentN: number, controlN: number): "low" | "medium" | "high" {
  const min = Math.min(treatmentN, controlN);
  if (min >= 200) return "high";
  if (min >= 50) return "medium";
  return "low";
}

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { incrementalARR, liftPct } from "@/lib/attribution";

export function useAttributionWithDollars() {
  return useQuery({
    queryKey: ["attribution_metrics", "with_dollars"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attribution_metrics")
        .select("*")
        .order("computed_at", { ascending: false })
        .limit(1);
      if (error) throw error;
      const row = data?.[0];
      if (!row) return null;

      const computedIncremental = incrementalARR({
        treatmentRecoveryRate: Number(row.treatment_recovery_rate),
        controlRecoveryRate: Number(row.control_recovery_rate),
        treatmentArrUsd: Number(row.treatment_arr_usd),
      });

      const lift = liftPct({
        treatmentRecoveryRate: Number(row.treatment_recovery_rate),
        controlRecoveryRate: Number(row.control_recovery_rate),
        treatmentArrUsd: Number(row.treatment_arr_usd),
      });

      // Prefer stored value if present, otherwise computed
      const incrementalArrUsd = Number(row.incremental_arr_usd) || computedIncremental;

      return {
        ...row,
        incrementalArrUsd,
        liftPct: lift,
      };
    },
  });
}

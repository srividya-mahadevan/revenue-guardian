import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { presentSampleSignal } from "@/lib/sampleData";

export function useSignals() {
  return useQuery({
    queryKey: ["signals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("signals")
        .select("*, accounts(name, arr_usd, cohort)")
        .eq("resolved", false)
        .order("urgency_score", { ascending: false })
        .limit(50);
      if (error) throw error;
      return (data ?? []).map((signal) => presentSampleSignal(signal));
    },
  });
}

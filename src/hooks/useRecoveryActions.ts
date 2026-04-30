import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useRecoveryActions() {
  return useQuery({
    queryKey: ["recovery_actions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("recovery_actions")
        .select("*, accounts(name, arr_usd, cohort), playbooks(name, channel), signals(signal_type, severity, description, draft_subject, draft_body, recommended_channel)")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });
}

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useSentLog() {
  return useQuery({
    queryKey: ["sent_log"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sent_log")
        .select("*")
        .order("occurred_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

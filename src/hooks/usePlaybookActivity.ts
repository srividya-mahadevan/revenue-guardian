import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { samplePlaybooks } from "@/lib/sampleData";

export interface PlaybookActivity {
  playbook_id: string;
  name: string;
  channel: string;
  active: boolean;
  queued: number;
  delivered: number;
  opened: number;
  replied: number;
  recovered: number;
  totalActions: number;
}

export function usePlaybookActivity() {
  return useQuery({
    queryKey: ["playbook_activity"],
    queryFn: async (): Promise<PlaybookActivity[]> => {
      const [{ data: playbooks, error: pErr }, { data: actions, error: aErr }, { data: events, error: eErr }] =
        await Promise.all([
          supabase.from("playbooks").select("*"),
          supabase.from("recovery_actions").select("id, playbook_id, status, recovered"),
          supabase.from("sent_log").select("recovery_action_id, event"),
        ]);
      if (pErr) throw pErr;
      if (aErr) throw aErr;
      if (eErr) throw eErr;

      const actionToPlaybook = new Map<string, string | null>();
      (actions ?? []).forEach((a) => actionToPlaybook.set(a.id, a.playbook_id));

      return (playbooks ?? []).map((pb) => {
        const sample = samplePlaybooks.find((item) => item.playbook_id === pb.id);
        if (sample) return sample;
        const pbActions = (actions ?? []).filter((a) => a.playbook_id === pb.id);
        const pbActionIds = new Set(pbActions.map((a) => a.id));
        const pbEvents = (events ?? []).filter((e) => pbActionIds.has(e.recovery_action_id));

        const eventCount = (ev: string) => pbEvents.filter((e) => e.event === ev).length;

        return {
          playbook_id: pb.id,
          name: pb.name,
          channel: pb.channel,
          active: pb.active,
          queued: pbActions.filter((a) => a.status === "queued").length,
          delivered: eventCount("delivered"),
          opened: eventCount("opened"),
          replied: eventCount("replied"),
          recovered: pbActions.filter((a) => a.recovered).length,
          totalActions: pbActions.length,
        };
      });
    },
  });
}

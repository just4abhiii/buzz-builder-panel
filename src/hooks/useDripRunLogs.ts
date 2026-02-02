import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface DripRunLog {
  id: string;
  order_id: string;
  run_number: number;
  quantity_sent: number;
  status: "pending" | "started" | "completed" | "failed";
  provider_response: Record<string, unknown> | null;
  error_message: string | null;
  created_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export const useDripRunLogs = (orderId: string | null) => {
  return useQuery({
    queryKey: ["drip-run-logs", orderId],
    queryFn: async () => {
      if (!orderId) return [];

      const { data, error } = await supabase
        .from("drip_run_logs")
        .select("*")
        .eq("order_id", orderId)
        .order("run_number", { ascending: true });

      if (error) throw error;
      return data as DripRunLog[];
    },
    enabled: !!orderId,
  });
};

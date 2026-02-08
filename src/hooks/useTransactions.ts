import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Transaction {
  id: string;
  user_id: string;
  type: "deposit" | "withdrawal" | "order" | "refund";
  amount: number;
  balance_after: number;
  status: "pending" | "processing" | "completed" | "failed";
  payment_method: string | null;
  payment_reference: string | null;
  order_id: string | null;
  description: string | null;
  created_at: string;
}

export const useTransactions = (limit?: number) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["transactions", user?.id, limit],
    queryFn: async () => {
      if (!user) return [];

      let query = supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) {
        if (error.message?.includes("aborted")) {
          return [];
        }
        throw error;
      }
      return data as Transaction[];
    },
    enabled: !!user,
    staleTime: 60_000, // 1 minute
    gcTime: 300_000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev, // Keep previous data - no loading flash
  });
};

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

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
  const queryClient = useQueryClient();

  // Set up realtime subscription for transaction updates
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`transactions_updates_${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Transaction realtime update:', payload);
          // Invalidate to fetch fresh data
          queryClient.invalidateQueries({ queryKey: ["transactions", user.id, limit] });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Transactions channel subscribed successfully');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, limit, queryClient]);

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
    staleTime: 30_000, // 30 seconds
    gcTime: 300_000, // 5 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
    retry: 1,
    placeholderData: (prev) => prev,
  });
};

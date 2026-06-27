import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

export interface Wallet {
  id: string;
  user_id: string;
  balance: number;
  total_deposited: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
}

export const useWallet = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Set up realtime subscription for wallet updates
  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`wallet_updates_${user.id}_${Math.random().toString(36).slice(2)}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'wallets',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          console.log('Wallet realtime update:', payload);
          // Immediately update the cache with new data
          if (payload.new && payload.eventType !== 'DELETE') {
            queryClient.setQueryData(["wallet", user.id], payload.new as Wallet);
          }
          // Also invalidate to ensure fresh data
          queryClient.invalidateQueries({ queryKey: ["wallet", user.id] });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('Wallet channel subscribed successfully');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, queryClient]);

  return useQuery({
    queryKey: ["wallet", user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from("wallets")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        if (error.message?.includes("aborted")) {
          return null;
        }
        throw error;
      }
      return data as Wallet | null;
    },
    enabled: !!user,
    staleTime: 30_000, // 30 seconds
    gcTime: 300_000, // 5 minutes cache
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
    retry: 1,
    placeholderData: (prev) => prev,
  });
};

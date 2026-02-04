import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export const useOrdersCount = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["orders-count", user?.id],
    queryFn: async () => {
      if (!user) return 0;

      const { count, error } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);

      if (error) {
        if (error.message?.includes("aborted")) {
          return 0;
        }
        throw error;
      }
      return count ?? 0;
    },
    enabled: !!user,
    staleTime: 120_000, // 2 minutes
    gcTime: 300_000, // 5 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev ?? 0, // Keep previous data - no loading flash
  });
};

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Service {
  id: string;
  provider_id: string | null;
  provider_service_id: string | null;
  name: string;
  category: string;
  description: string | null;
  price: number;
  min_quantity: number;
  max_quantity: number;
  speed: "slow" | "medium" | "fast" | "instant";
  quality: "standard" | "premium" | "ultra" | "high" | "low";
  drip_feed_enabled: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  start_time: string | null;
  refill: string | null;
  cancel_allowed: string | null;
  drop_type: string | null;
}

export const useServices = (category?: string) => {
  return useQuery({
    queryKey: ["services", category],
    queryFn: async ({ signal }) => {
      let query = supabase
        .from("services")
        .select("*")
        .eq("is_active", true)
        .order("category")
        .order("name");

      if (category && category !== "all") {
        query = query.ilike("category", category);
      }

      const { data, error } = await query.abortSignal(signal);

      if (error) {
        // Don't throw on abort - just return empty array
        if (error.message?.includes("aborted")) {
          return [];
        }
        throw error;
      }
      return data as Service[];
    },
    staleTime: 300_000, // 5 minutes - services don't change often
    gcTime: 600_000, // 10 minutes cache
    refetchOnWindowFocus: false, // Don't refetch on focus
    refetchOnMount: false, // Use cached data
    retry: 1,
  });
};

export const useService = (id: string) => {
  return useQuery({
    queryKey: ["service", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Service;
    },
    enabled: !!id,
  });
};

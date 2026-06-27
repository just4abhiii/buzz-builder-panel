import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Order {
  id: string;
  order_number: number;
  user_id: string;
  service_id: string | null;
  link: string;
  quantity: number;
  price: number;
  status: "pending" | "processing" | "completed" | "partial" | "failed" | "sleeping" | "cancelled";
  start_count: number;
  remains: number;
  provider_order_id: string | null;
  is_drip_feed: boolean;
  drip_runs: number | null;
  drip_interval: number | null;
  drip_interval_unit: "minutes" | "hours" | "days" | null;
  drip_quantity_per_run: number | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  services?: {
    name: string;
    category: string;
    provider_service_id: string | null;
    drip_feed_enabled: boolean | null;
  } | null;
}

export interface CreateOrderInput {
  service_id: string;
  link: string;
  quantity: number;
  price: number;
  is_drip_feed?: boolean;
  drip_runs?: number;
  drip_interval?: number;
  drip_interval_unit?: "minutes" | "hours" | "days";
  drip_quantity_per_run?: number;
}

export const useOrders = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["orders", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          services (
            name,
            category,
            provider_service_id,
            drip_feed_enabled
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        if (error.message?.includes("aborted")) {
          return [];
        }
        throw error;
      }
      return data as Order[];
    },
    enabled: !!user,
    staleTime: 60_000, // 1 minute
    gcTime: 300_000, // 5 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev ?? [], // Keep previous data - no loading flash
  });
};

export const useCreateOrder = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateOrderInput) => {
      if (!user) throw new Error("Must be logged in");

      // Atomic server-side: locks wallet row, validates balance, blocks duplicates,
      // deducts balance, inserts order + transaction in a single transaction.
      // Safe under heavy concurrent load — no race conditions.
      const { data, error } = await supabase.rpc("place_order_atomic", {
        p_service_id: input.service_id,
        p_link: input.link,
        p_quantity: input.quantity,
        p_price: input.price,
        p_is_drip_feed: input.is_drip_feed ?? false,
        p_drip_runs: input.drip_runs ?? null,
        p_drip_interval: input.drip_interval ?? null,
        p_drip_interval_unit: input.drip_interval_unit ?? null,
        p_drip_quantity_per_run: input.drip_quantity_per_run ?? null,
      });

      if (error) throw new Error(error.message);
      const result = data as { ok: boolean; error?: string; order_id?: string; order_number?: number; new_balance?: number };
      if (!result?.ok) throw new Error(result?.error || "Failed to place order");

      // Optimistic wallet cache update (avoid refetch wait)
      if (typeof result.new_balance === "number") {
        queryClient.setQueryData<{ balance: number; total_spent: number } | undefined>(
          ["wallet", user.id],
          (prev) => prev ? { ...prev, balance: result.new_balance! } : prev
        );
      }

      // Fire-and-forget: send to provider in background
      supabase.functions.invoke("process-order", {
        body: { order_id: result.order_id },
      }).catch((err) => {
        console.error("[useCreateOrder] Background process-order failed:", err);
      });

      return { id: result.order_id, order_number: result.order_number };
    },
    onSuccess: () => {
      // Instant cache invalidation
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Order placed successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

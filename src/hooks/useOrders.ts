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

      // Phase 1: Use cached wallet balance (instant validation)
      const cachedWallet = queryClient.getQueryData<{ balance: number; total_spent: number }>(["wallet", user.id]);
      const walletBalance = cachedWallet?.balance ?? 0;
      
      if (walletBalance < input.price) {
        throw new Error("Insufficient balance");
      }

      // Phase 2: Per-service link blocking (only same service + same link is blocked)
      const { data: existingOrder } = await supabase
        .from("orders")
        .select("id")
        .eq("user_id", user.id)
        .eq("link", input.link)
        .eq("service_id", input.service_id) // Per-service check
        .in("status", ["pending", "processing"])
        .maybeSingle();

      if (existingOrder) {
        throw new Error("You already have an active order for this service on this link.");
      }

      // Phase 3: Deduct balance + insert order in parallel-ish (still need balance first for calculation)
      const newBalance = walletBalance - input.price;
      const newTotalSpent = (cachedWallet?.total_spent ?? 0) + input.price;

      // Update wallet
      const { error: updateWalletError } = await supabase
        .from("wallets")
        .update({ 
          balance: newBalance,
          total_spent: newTotalSpent,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", user.id);

      if (updateWalletError) throw new Error("Failed to deduct balance");

      // Create order immediately
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          service_id: input.service_id,
          link: input.link,
          quantity: input.quantity,
          price: input.price,
           // Mark as processing immediately for a faster UX; backend will still reconcile
           // actual provider state asynchronously.
           status: "processing",
          remains: input.quantity,
          is_drip_feed: input.is_drip_feed || false,
          drip_runs: input.drip_runs,
          drip_interval: input.drip_interval,
          drip_interval_unit: input.drip_interval_unit,
          drip_quantity_per_run: input.drip_quantity_per_run,
        })
        .select()
        .single();

      if (error) {
        // Rollback wallet deduction
        await supabase
          .from("wallets")
          .update({ 
            balance: walletBalance,
            total_spent: cachedWallet?.total_spent ?? 0,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", user.id);
        throw error;
      }

      // Fire-and-forget: Transaction record (don't await)
      supabase
        .from("transactions")
        .insert({
          user_id: user.id,
          type: "order",
          amount: -input.price,
          balance_after: newBalance,
          order_id: order.id,
          description: `Order #${order.order_number}`,
          status: "completed"
        })
        .then(() => undefined);

      // Fire-and-forget: Process order in background
      supabase.functions.invoke("process-order", {
        body: { order_id: order.id },
      }).catch((err) => {
        console.error("[useCreateOrder] Background process-order failed:", err);
      });

      return order;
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

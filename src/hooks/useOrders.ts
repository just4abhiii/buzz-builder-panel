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

      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
    staleTime: 60_000, // 1 minute
    gcTime: 300_000, // 5 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
};

export const useCreateOrder = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const extractProviderError = (rawMessage?: string) => {
    if (!rawMessage) return "Failed to process with provider";
    // Supabase FunctionsHttpError message format often includes JSON at the end:
    // "Edge function returned 400: Error, {\"error\":\"...\"}"
    const jsonMatch = rawMessage.match(/,\s*(\{.*\})\s*$/);
    if (jsonMatch?.[1]) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        if (typeof parsed?.error === "string") return parsed.error;
      } catch {
        // ignore
      }
    }
    return rawMessage;
  };

  return useMutation({
    mutationFn: async (input: CreateOrderInput) => {
      if (!user) throw new Error("Must be logged in");

      // Check for active orders on the same link
      const { data: existingOrders } = await supabase
        .from("orders")
        .select("id, status")
        .eq("user_id", user.id)
        .eq("link", input.link)
        .in("status", ["pending", "processing"])
        .limit(1);

      if (existingOrders && existingOrders.length > 0) {
        throw new Error("You already have an active order on this link. Please wait until it completes.");
      }

      // First, get current wallet balance
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("balance, total_spent")
        .eq("user_id", user.id)
        .single();

      if (walletError) throw new Error("Failed to fetch wallet");
      if (!wallet || wallet.balance < input.price) {
        throw new Error("Insufficient balance");
      }

      // Deduct balance from wallet
      const newBalance = Number(wallet.balance) - input.price;
      const newTotalSpent = Number(wallet.total_spent) + input.price;

      const { error: updateWalletError } = await supabase
        .from("wallets")
        .update({ 
          balance: newBalance,
          total_spent: newTotalSpent,
          updated_at: new Date().toISOString()
        })
        .eq("user_id", user.id);

      if (updateWalletError) throw new Error("Failed to deduct balance");

      // Create the order
      const { data: order, error } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          service_id: input.service_id,
          link: input.link,
          quantity: input.quantity,
          price: input.price,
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
        // Rollback wallet deduction if order creation fails
        await supabase
          .from("wallets")
          .update({ 
            balance: wallet.balance,
            total_spent: wallet.total_spent,
            updated_at: new Date().toISOString()
          })
          .eq("user_id", user.id);
        throw error;
      }

      // Create transaction record
      await supabase
        .from("transactions")
        .insert({
          user_id: user.id,
          type: "order",
          amount: -input.price,
          balance_after: newBalance,
          order_id: order.id,
          description: `Order #${order.order_number}`,
          status: "completed"
        });

      // Send order to provider via edge function
      // If provider fails immediately, we refund wallet + record refund transaction.
      const invokeRes = await supabase.functions.invoke("process-order", {
        body: { order_id: order.id },
      });

      const providerError = invokeRes.error
        ? extractProviderError(invokeRes.error.message)
        : (typeof (invokeRes.data as any)?.error === "string" ? (invokeRes.data as any).error : null);

      if (providerError) {
        // Ensure order has failure reason (edge function also updates, but keep consistent)
        await supabase
          .from("orders")
          .update({ status: "failed", error_message: providerError })
          .eq("id", order.id);

        // Refund wallet (best-effort)
        await supabase
          .from("wallets")
          .update({
            balance: wallet.balance,
            total_spent: wallet.total_spent,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        // Record refund transaction
        await supabase
          .from("transactions")
          .insert({
            user_id: user.id,
            type: "refund",
            amount: input.price,
            balance_after: wallet.balance,
            order_id: order.id,
            description: `Refund for Order #${order.order_number}`,
            status: "completed",
          });

        throw new Error(providerError);
      }

      return order;
    },
    onSuccess: (data) => {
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

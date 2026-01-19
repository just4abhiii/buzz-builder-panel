import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface Order {
  id: string;
  user_id: string;
  service_id: string;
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
  error_message: string | null;
  created_at: string;
  updated_at: string;
  services?: {
    name: string;
    category: string;
  };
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
            category
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Order[];
    },
    enabled: !!user,
  });
};

export const useCreateOrder = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateOrderInput) => {
      if (!user) throw new Error("Must be logged in");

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
        })
        .select()
        .single();

      if (error) throw error;

      // Send order to provider via edge function
      try {
        const { error: processError } = await supabase.functions.invoke('process-order', {
          body: { order_id: order.id }
        });

        if (processError) {
          console.error('Error processing order with provider:', processError);
          // Don't throw - order is created, provider processing failed
        }
      } catch (err) {
        console.error('Failed to call process-order function:', err);
        // Don't throw - order is created, provider processing can retry later
      }

      return order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      toast.success("Order placed successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

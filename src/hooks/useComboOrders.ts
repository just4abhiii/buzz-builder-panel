import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface ComboOrderItem {
  id: string;
  combo_order_id: string;
  order_id: string;
  engagement_type: string;
  quantity: number;
  created_at: string;
  orders?: {
    id: string;
    order_number: number;
    status: string;
    provider_order_id: string | null;
  } | null;
}

export interface ComboOrder {
  id: string;
  combo_order_number: number;
  user_id: string;
  combo_service_id: string;
  link: string;
  base_quantity: number;
  total_price: number;
  status: string;
  created_at: string;
  updated_at: string;
  combo_services?: {
    id: string;
    name: string;
    platform: string;
  } | null;
  combo_order_items?: ComboOrderItem[];
}

export interface ServiceOrderInput {
  service_id: string;
  engagement_type: string;
  quantity: number;
  price: number;
  drip_qty_per_run: number;
  drip_interval: number;
  drip_interval_unit: string;
}

export interface CreateComboOrderInput {
  combo_service_id: string;
  link: string;
  base_quantity: number;
  total_price: number;
  service_items: ServiceOrderInput[];
}

// Fetch user's combo orders
export const useComboOrders = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["combo-orders", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("combo_orders")
        .select(`
          *,
          combo_services (id, name, platform),
          combo_order_items (
            *,
            orders (id, order_number, status, provider_order_id)
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ComboOrder[];
    },
    enabled: !!user,
    staleTime: 60_000,
  });
};

// Create a new combo order
export const useCreateComboOrder = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateComboOrderInput) => {
      if (!user) throw new Error("Must be logged in");

      // Call the edge function to process the combo order
      const { data, error } = await supabase.functions.invoke("process-combo-order", {
        body: {
          user_id: user.id,
          combo_service_id: input.combo_service_id,
          link: input.link,
          base_quantity: input.base_quantity,
          total_price: input.total_price,
          service_items: input.service_items,
        },
      });

      if (error) throw error;
      
      if (!data.success) {
        throw new Error(data.error || "Failed to process combo order");
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["combo-orders"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      toast.success(`${data.orders_count} orders placed successfully!`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

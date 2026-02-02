import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface UpdateOrderInput {
  id: string;
  is_drip_feed?: boolean;
  drip_runs?: number | null;
  drip_interval?: number | null;
  drip_interval_unit?: "minutes" | "hours" | "days" | null;
  drip_quantity_per_run?: number | null;
}

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateOrderInput) => {
      const { id, ...updates } = input;
      
      // First check if order can be edited (pending or processing, and provider hasn't started)
      const { data: order, error: fetchError } = await supabase
        .from("orders")
        .select("status, start_count")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      // Can only edit if pending or if processing but provider hasn't started
      const canEdit = order.status === "pending" || 
        (order.status === "processing" && (order.start_count === 0 || order.start_count === null));

      if (!canEdit) {
        throw new Error("Cannot edit order - already in progress or completed");
      }

      const { data, error } = await supabase
        .from("orders")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order updated successfully!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

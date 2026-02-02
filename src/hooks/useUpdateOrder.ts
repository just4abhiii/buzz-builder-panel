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

  const tryExtractFunctionsErrorMessage = async (err: unknown) => {
    // supabase-js may throw FunctionsHttpError (non-2xx) with a Response in `context`.
    // We try to parse `{ error: string }` from the response body to show a clean message.
    try {
      const anyErr = err as any;
      const res: Response | undefined = anyErr?.context?.response;
      if (!res) return null;

      const text = await res.clone().text();
      if (!text) return null;

      try {
        const json = JSON.parse(text);
        if (typeof json?.error === "string" && json.error.trim()) return json.error;
      } catch {
        // ignore JSON parse
      }

      return text;
    } catch {
      return null;
    }
  };

  return useMutation({
    mutationFn: async (input: UpdateOrderInput) => {
      const { id, is_drip_feed, drip_runs, drip_interval, drip_interval_unit, drip_quantity_per_run } = input;
      
      // First check if order can be edited (pending or processing, and provider hasn't started)
      const { data: order, error: fetchError } = await supabase
        .from("orders")
        .select("status, start_count, provider_order_id, is_drip_feed")
        .eq("id", id)
        .single();

      if (fetchError) throw fetchError;

      // Can only edit if pending or if processing but provider hasn't started
      const canEdit = order.status === "pending" || 
        (order.status === "processing" && (order.start_count === 0 || order.start_count === null));

      if (!canEdit) {
        throw new Error("Cannot edit order - already in progress or completed");
      }

      // If drip-feed settings changed and order has provider_order_id, call edge function
      // to cancel old order and create new one at provider
      if (is_drip_feed && order.provider_order_id) {
        console.log("[useUpdateOrder] Calling update-drip-order edge function...");
        
        let response;
        try {
          response = await supabase.functions.invoke("update-drip-order", {
            body: {
              order_id: id,
              drip_runs,
              drip_interval,
              drip_interval_unit,
              drip_quantity_per_run,
            },
          });
        } catch (invokeError) {
          console.error("[useUpdateOrder] Edge function invoke failed:", invokeError);
          const extracted = await tryExtractFunctionsErrorMessage(invokeError);
          if (extracted) throw new Error(extracted);
          throw new Error("Failed to update order. Please try again.");
        }

        // Extract error from response body first (edge function sends JSON with error field)
        const errorMessage = response?.data?.error;
        if (errorMessage) {
          console.error("[useUpdateOrder] Edge function returned error:", errorMessage);
          throw new Error(errorMessage);
        }

        // Fall back to generic error if invoke itself failed
        if (response?.error) {
          console.error("[useUpdateOrder] Edge function invoke error:", response.error);
          throw new Error("Failed to update order at provider. Please try again.");
        }

        console.log("[useUpdateOrder] Edge function response:", response?.data);
        return response?.data;
      }

      // For orders without provider_order_id or non-drip changes, update locally
      const { data, error } = await supabase
        .from("orders")
        .update({
          is_drip_feed,
          drip_runs,
          drip_interval,
          drip_interval_unit,
          drip_quantity_per_run,
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order updated successfully! Provider order refreshed.");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};


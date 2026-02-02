import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RefillResponse {
  success: boolean;
  refill_id?: string | number;
  message?: string;
  error?: string;
}

interface CancelResponse {
  success: boolean;
  message?: string;
  refunded?: number;
  error?: string;
}

export const useRefillOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      let response;
      try {
        response = await supabase.functions.invoke<RefillResponse>('refill-order', {
          body: { order_id: orderId }
        });
      } catch (invokeError) {
        console.error("[useRefillOrder] invoke failed:", invokeError);
        throw new Error("Network error while requesting refill. Please try again.");
      }

      // Prefer function-returned error payload (we return success:false with an error message)
      const errorMessage = response?.data?.error;
      if (errorMessage) throw new Error(errorMessage);

      // Fall back to invoke error (non-2xx, etc.)
      if (response?.error) throw new Error(response.error.message);
      
      return response?.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success(data?.message || "Refill request submitted successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to refill order");
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      let response;
      try {
        response = await supabase.functions.invoke<CancelResponse>("cancel-order", {
          body: { order_id: orderId },
        });
      } catch (invokeError) {
        console.error("[useCancelOrder] invoke failed:", invokeError);
        throw new Error("Network error while cancelling order. Please try again.");
      }

      // Prefer function-returned error payload (we return success:false with an error message)
      const errorMessage = response?.data?.error;
      if (errorMessage) throw new Error(errorMessage);

      // Fall back to invoke error (non-2xx, etc.)
      if (response?.error) throw new Error(response.error.message);

      return response?.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      
      if (data?.refunded && data.refunded > 0) {
        toast.success(`Order cancelled! $${data.refunded.toFixed(2)} refunded to wallet.`);
      } else {
        toast.success(data?.message || "Order cancelled successfully!");
      }
    },
    onError: (error) => {
      toast.error(error.message || "Failed to cancel order");
    },
  });
};

export const useCheckOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId?: string) => {
      const { data, error } = await supabase.functions.invoke('check-order-status', {
        body: { order_id: orderId }
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to check order status");
    },
  });
};

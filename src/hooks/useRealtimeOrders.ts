import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export const useRealtimeOrders = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`orders-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          // Invalidate orders query to refetch
          queryClient.invalidateQueries({ queryKey: ["orders"] });

          // Show notifications for status changes
          if (payload.eventType === "UPDATE") {
            const newData = payload.new as any;
            const oldData = payload.old as any;

            if (oldData.status !== newData.status) {
              const statusMessages: Record<string, string> = {
                processing: "Your order has started processing",
                completed: "Your order has been completed!",
                partial: "Your order was partially completed",
                failed: "Your order failed",
                cancelled: "Your order was cancelled",
              };

              const message = statusMessages[newData.status];
              if (message) {
                if (newData.status === "completed") {
                  toast.success(message);
                } else if (newData.status === "failed" || newData.status === "cancelled") {
                  toast.error(message);
                } else {
                  toast.info(message);
                }
              }
            }

            // Notify about progress updates
            if (oldData.remains !== newData.remains && newData.remains !== null) {
              const delivered = newData.quantity - newData.remains;
              if (delivered > 0 && delivered !== newData.quantity) {
                toast.info(`Order progress: ${delivered}/${newData.quantity} delivered`);
              }
            }
          }

          if (payload.eventType === "INSERT") {
            toast.success("New order placed successfully!");
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);
};

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Auto-reconcile pending Cashfree deposits when Wallet page loads.
 * Verifies each pending/processing cashfree transaction against the Cashfree API
 * and updates balances automatically if payment is confirmed.
 */
export const useCashfreeReconcile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const hasRunRef = useRef(false);

  useEffect(() => {
    // Only run once per mount
    if (!user || hasRunRef.current) return;
    hasRunRef.current = true;

    const reconcilePendingDeposits = async () => {
      try {
        // Fetch pending/processing cashfree transactions for this user
        const { data: pendingTxs, error } = await supabase
          .from("transactions")
          .select("id, payment_reference, status, created_at")
          .eq("user_id", user.id)
          .eq("payment_method", "cashfree")
          .in("status", ["pending", "processing"])
          .order("created_at", { ascending: false })
          .limit(20);

        if (error || !pendingTxs?.length) return;

        // Verify each pending order
        const results = await Promise.allSettled(
          pendingTxs.map(async (tx) => {
            if (!tx.payment_reference) return null;

            const { data, error: verifyError } = await supabase.functions.invoke(
              "cashfree-verify-order",
              { body: { orderId: tx.payment_reference } }
            );

            if (verifyError) return null;
            return data;
          })
        );

        // Check if any were credited
        const credited = results.some(
          (r) => r.status === "fulfilled" && r.value?.success && r.value?.data?.credited
        );

        if (credited) {
          queryClient.invalidateQueries({ queryKey: ["wallet"] });
          queryClient.invalidateQueries({ queryKey: ["transactions"] });
        }
      } catch (err) {
        console.error("Cashfree reconcile error:", err);
      }
    };

    // Delay slightly to avoid blocking initial render
    const timeout = setTimeout(reconcilePendingDeposits, 1500);
    return () => clearTimeout(timeout);
  }, [user, queryClient]);
};

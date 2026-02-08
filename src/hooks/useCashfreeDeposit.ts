import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { startCashfreeCheckout } from "@/lib/cashfreeCheckout";

interface CashfreeOrder {
  orderId: string;
  paymentSessionId: string;
  orderAmount: number;
  qrCode: string | null;
  expiresAt: string;
  paymentLink: string | null;
}

type PaymentStatus = "idle" | "creating" | "pending" | "polling" | "success" | "failed" | "expired";

export function useCashfreeDeposit() {
  const [status, setStatus] = useState<PaymentStatus>("idle");
  const [order, setOrder] = useState<CashfreeOrder | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const queryClient = useQueryClient();
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pollCountRef = useRef(0);
  const maxPolls = 60; // 5 minutes at 5-second intervals

  // Cleanup function
  const cleanup = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    pollCountRef.current = 0;
  }, []);

  // Reset state
  const reset = useCallback(() => {
    cleanup();
    setStatus("idle");
    setOrder(null);
    setTimeLeft(0);
    setError(null);
  }, [cleanup]);

  // Poll for payment status
  const pollPaymentStatus = useCallback(async (orderId: string) => {
    if (pollCountRef.current >= maxPolls) {
      cleanup();
      setStatus("expired");
      setError("Payment session expired");
      return;
    }

    pollCountRef.current++;
    console.log(`Polling payment status (${pollCountRef.current}/${maxPolls}):`, orderId);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke("cashfree-verify-order", {
        body: { orderId },
      });

      if (invokeError) {
        console.error("Poll error:", invokeError);
        return; // Continue polling on transient errors
      }

      if (data?.success && data?.data) {
        const { status: orderStatus, credited } = data.data;
        
        console.log("Poll result:", orderStatus, "credited:", credited);

        if (orderStatus === "PAID" && credited) {
          cleanup();
          setStatus("success");
          toast.success("Payment successful! Wallet credited.");
          queryClient.invalidateQueries({ queryKey: ["wallet"] });
          queryClient.invalidateQueries({ queryKey: ["transactions"] });
          return;
        }

        if (orderStatus === "EXPIRED" || orderStatus === "FAILED") {
          cleanup();
          setStatus("failed");
          setError(orderStatus === "EXPIRED" ? "Payment expired" : "Payment failed");
          return;
        }
      }
    } catch (err) {
      console.error("Poll exception:", err);
      // Continue polling on errors
    }
  }, [cleanup, queryClient]);

  // Start countdown timer
  const startTimer = useCallback((expiresAt: string) => {
    const updateTimer = () => {
      const now = Date.now();
      const expiry = new Date(expiresAt).getTime();
      const remaining = Math.max(0, Math.floor((expiry - now) / 1000));
      setTimeLeft(remaining);

      if (remaining <= 0) {
        cleanup();
        setStatus("expired");
        setError("Payment session expired");
      }
    };

    updateTimer();
    timerRef.current = setInterval(updateTimer, 1000);
  }, [cleanup]);

  // Create order and get QR
  const createOrder = useCallback(async (amount: number, phone: string) => {
    if (amount < 1) {
      toast.error("Minimum amount is ₹1");
      return;
    }

    cleanup();
    setStatus("creating");
    setError(null);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke("cashfree-create-order", {
        body: { amount, phone },
      });

      if (invokeError) {
        console.error("Create order error:", invokeError);
        setStatus("failed");
        setError("Failed to create payment order");
        toast.error("Failed to create payment order");
        return;
      }

      if (!data?.success) {
        setStatus("failed");
        setError(data?.error || "Failed to create order");
        toast.error(data?.error || "Failed to create order");
        return;
      }

      const orderData = data.data;
      console.log("Order created:", orderData);

      setOrder({
        orderId: orderData.orderId,
        paymentSessionId: orderData.paymentSessionId,
        orderAmount: orderData.orderAmount,
        qrCode: orderData.qrCode,
        expiresAt: orderData.expiresAt,
        paymentLink: orderData.paymentLink || null,
      });

      setStatus("pending");
      startTimer(orderData.expiresAt);

      // Start polling for payment status
      pollCountRef.current = 0;
      pollingRef.current = setInterval(() => {
        pollPaymentStatus(orderData.orderId);
      }, 5000);

      // Immediately check once
      setTimeout(() => pollPaymentStatus(orderData.orderId), 2000);

      // Refresh transactions to show pending
      queryClient.invalidateQueries({ queryKey: ["transactions"] });

      // AUTO-OPEN Cashfree checkout:
      // - Desktop: always auto-open
      // - Mobile: auto-open when QR is NOT available (S2S QR not enabled), otherwise stay in-app and show QR
      const isMobileDevice = window.innerWidth < 768;
      const hasInAppQr = !!orderData.qrCode;

      if (!isMobileDevice || !hasInAppQr) {
        try {
          await startCashfreeCheckout({
            mode: "production",
            paymentSessionId: orderData.paymentSessionId,
            redirectTarget: "_self", // Open in same tab for seamless experience
            returnUrl: `${window.location.origin}/wallet?order_id=${orderData.orderId}`,
          });
        } catch (e) {
          console.error("Failed to auto-open checkout:", e);
          // Fallback: user can still click "Open Payment Page" button
        }
      }
      // If mobile + QR available, CashfreeDepositCard will show QR in-app

    } catch (err) {
      console.error("Create order exception:", err);
      setStatus("failed");
      setError("Something went wrong");
      toast.error("Something went wrong");
    }
  }, [cleanup, startTimer, pollPaymentStatus, queryClient]);

  // Manual verification (fallback)
  const verifyPayment = useCallback(async () => {
    if (!order?.orderId) return;

    setStatus("polling");
    
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("cashfree-verify-order", {
        body: { orderId: order.orderId },
      });

      if (invokeError) {
        toast.error("Verification failed");
        setStatus("pending");
        return;
      }

      if (data?.success && data?.data?.credited) {
        cleanup();
        setStatus("success");
        toast.success("Payment verified! Wallet credited.");
        queryClient.invalidateQueries({ queryKey: ["wallet"] });
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
      } else if (data?.data?.status === "EXPIRED" || data?.data?.status === "FAILED") {
        cleanup();
        setStatus("failed");
        setError("Payment " + data.data.status.toLowerCase());
      } else {
        toast.info("Payment not yet received. Please complete payment.");
        setStatus("pending");
      }
    } catch (err) {
      console.error("Verify error:", err);
      toast.error("Verification failed");
      setStatus("pending");
    }
  }, [order, cleanup, queryClient]);

  // Cleanup on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    status,
    order,
    timeLeft,
    error,
    createOrder,
    verifyPayment,
    reset,
  };
}

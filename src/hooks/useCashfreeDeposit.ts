import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSearchParams } from "react-router-dom";

interface UpiIntentLinks {
  gpay: string;
  phonepe: string;
  paytm: string;
  bhim: string;
  generic: string;
}

interface CashfreeOrder {
  orderId: string;
  paymentSessionId: string;
  orderAmount: number;
  upiQrString: string | null; // Raw UPI string for QR generation
  upiLink: string | null; // Fallback UPI link
  upiIntentLinks: UpiIntentLinks | null; // Deep links for UPI apps
  expiresAt: string;
}

type PaymentStatus = "idle" | "creating" | "pending" | "polling" | "success" | "failed" | "expired" | "verifying";

export function useCashfreeDeposit() {
  const [status, setStatus] = useState<PaymentStatus>("idle");
  const [order, setOrder] = useState<CashfreeOrder | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const pollCountRef = useRef(0);
  const maxPolls = 180; // 15 minutes at 5-second intervals
  const autoVerifyDoneRef = useRef(false);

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

  // Poll for payment status (server-side tracking)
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

  // Create order - returns UPI data for in-app display (NO redirects!)
  const createOrder = useCallback(async (amount: number, phone: string) => {
    if (amount < 10) {
      toast.error("Minimum amount is ₹10");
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

      // Check if we have UPI payment data
      if (!orderData.upiQrString && !orderData.upiLink) {
        console.warn("No UPI payment data available");
        toast.error("UPI payment not available. Please try again later.");
        setStatus("failed");
        setError("UPI payment not available");
        return;
      }

      setOrder({
        orderId: orderData.orderId,
        paymentSessionId: orderData.paymentSessionId,
        orderAmount: orderData.orderAmount,
        upiQrString: orderData.upiQrString,
        upiLink: orderData.upiLink,
        upiIntentLinks: orderData.upiIntentLinks,
        expiresAt: orderData.expiresAt,
      });

      setStatus("pending");
      startTimer(orderData.expiresAt);

      // Start polling for payment status (server-side tracking)
      pollCountRef.current = 0;
      pollingRef.current = setInterval(() => {
        pollPaymentStatus(orderData.orderId);
      }, 5000);

      // Initial check after 3 seconds
      setTimeout(() => pollPaymentStatus(orderData.orderId), 3000);

      // Refresh transactions to show pending
      queryClient.invalidateQueries({ queryKey: ["transactions"] });

      // NO REDIRECTS! User stays on page and scans QR or clicks app button

    } catch (err) {
      console.error("Create order exception:", err);
      setStatus("failed");
      setError("Something went wrong");
      toast.error("Something went wrong");
    }
  }, [cleanup, startTimer, pollPaymentStatus, queryClient]);

  // Manual verification (fallback button)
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

  // Auto-verify on page load if order_id in URL (for page refresh recovery)
  useEffect(() => {
    const returnOrderId = searchParams.get("order_id");
    if (!returnOrderId || autoVerifyDoneRef.current) return;

    autoVerifyDoneRef.current = true;
    console.log("Auto-verifying returned order:", returnOrderId);

    setStatus("verifying");

    (async () => {
      try {
        const { data, error: invokeError } = await supabase.functions.invoke("cashfree-verify-order", {
          body: { orderId: returnOrderId },
        });

        if (invokeError) {
          console.error("Auto-verify error:", invokeError);
          setStatus("idle");
          return;
        }

        if (data?.success && data?.data?.credited) {
          setStatus("success");
          setOrder({
            orderId: returnOrderId,
            paymentSessionId: "",
            orderAmount: data.data.inrAmount || 0,
            upiQrString: null,
            upiLink: null,
            upiIntentLinks: null,
            expiresAt: "",
          });
          toast.success("Payment successful! Wallet credited.");
          queryClient.invalidateQueries({ queryKey: ["wallet"] });
          queryClient.invalidateQueries({ queryKey: ["transactions"] });
        } else if (data?.data?.status === "PAID" && !data?.data?.credited) {
          toast.info("Payment received, processing...");
          setStatus("idle");
        } else if (data?.data?.status === "EXPIRED" || data?.data?.status === "FAILED") {
          setStatus("failed");
          setError("Payment " + data.data.status.toLowerCase());
        } else {
          toast.info("Payment status: " + (data?.data?.status || "checking..."));
          setStatus("idle");
        }
      } catch (err) {
        console.error("Auto-verify exception:", err);
        setStatus("idle");
      }

      // Remove order_id from URL
      searchParams.delete("order_id");
      setSearchParams(searchParams, { replace: true });
    })();
  }, [searchParams, setSearchParams, queryClient]);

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

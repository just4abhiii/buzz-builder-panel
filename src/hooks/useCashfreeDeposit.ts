import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CashfreeOrderResult {
  orderId: string;
  paymentSessionId: string;
  orderAmount: number;
  environment: "sandbox" | "production";
  qrCode?: string | null;
  qrCodeUrl?: string | null;
}

type VerifyOrderResponse =
  | {
      success: true;
      data: {
        orderId: string;
        status: string;
        credited: boolean;
        usdAmount?: number;
      };
    }
  | {
      success: false;
      error: string;
    };

export interface QrOrderData {
  orderId: string;
  paymentSessionId: string;
  amount: number;
  environment: "sandbox" | "production";
  qrCode?: string | null;
  qrCodeUrl?: string | null;
}

export const useCashfreeDeposit = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const queryClient = useQueryClient();
  const pollingRef = useRef(false);

  const createOrder = async (amount: number, phone: string): Promise<CashfreeOrderResult | null> => {
    if (amount < 1) {
      toast.error("Minimum amount is ₹1");
      return null;
    }

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      toast.error("Please enter a valid 10-digit phone number");
      return null;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("cashfree-create-order", {
        body: { amount, phone },
      });

      if (error) {
        console.error("Cashfree order error:", error);
        toast.error("Failed to create payment order");
        return null;
      }

      if (!data?.success) {
        toast.error(data?.error || "Failed to create payment order");
        return null;
      }

      // Show pending row quickly
      queryClient.invalidateQueries({ queryKey: ["transactions"] });

      return data.data as CashfreeOrderResult;
    } catch (err) {
      console.error("Cashfree exception:", err);
      toast.error("Something went wrong. Please try again.");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const verifyOrder = async (orderId: string): Promise<VerifyOrderResponse | null> => {
    try {
      const { data, error } = await supabase.functions.invoke("cashfree-verify-order", {
        body: { orderId },
      });

      if (error) {
        console.error("Cashfree verify error:", error);
        return null;
      }

      return data as VerifyOrderResponse;
    } catch (err) {
      console.error("Cashfree verify exception:", err);
      return null;
    }
  };

  // Create order and return data for QR display
  const createQrOrder = async (amount: number, phone: string): Promise<QrOrderData | null> => {
    const result = await createOrder(amount, phone);
    if (!result) return null;

    return {
      orderId: result.orderId,
      paymentSessionId: result.paymentSessionId,
      amount,
      environment: result.environment,
      qrCode: result.qrCode ?? null,
      qrCodeUrl: result.qrCodeUrl ?? null,
    };
  };

  // Poll for payment completion - returns status
  const pollForPayment = async (
    orderId: string,
    onSuccess: () => void,
    onExpired: () => void
  ): Promise<void> => {
    pollingRef.current = true;
    setIsPolling(true);

    try {
      // Poll for ~5 minutes (100 iterations × 3 seconds)
      for (let i = 0; i < 100; i++) {
        if (!pollingRef.current) break;

        await sleep(3000);

        if (!pollingRef.current) break;

        const res = await verifyOrder(orderId);
        if (!res) continue;

        if (res.success && res.data?.credited) {
          toast.success("Payment received! Balance updated.");
          queryClient.invalidateQueries({ queryKey: ["wallet"] });
          queryClient.invalidateQueries({ queryKey: ["transactions"] });
          onSuccess();
          return;
        }

        if (!res.success) {
          continue;
        }

        if (["EXPIRED", "TERMINATED"].includes(res.data?.status || "")) {
          onExpired();
          return;
        }
      }

      // Timeout after 5 minutes
      toast.info("QR expired. Please try again.");
      onExpired();
    } finally {
      pollingRef.current = false;
      setIsPolling(false);
    }
  };

  const stopPolling = () => {
    pollingRef.current = false;
    setIsPolling(false);
  };

  const pollAndSync = async (orderId: string) => {
    // Webhook kabhi-kabhi delay/miss ho sakta hai, so return ke baad verify/poll.
    for (const waitMs of [6000, 15000, 30000]) {
      await sleep(waitMs);

      const res = await verifyOrder(orderId);
      if (!res) continue;

      if (!res.success) {
        continue;
      }

      if (res.data.credited) {
        toast.success("Deposit credited to your wallet.");
        queryClient.invalidateQueries({ queryKey: ["wallet"] });
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
        return;
      }

      if (["EXPIRED", "TERMINATED"].includes(res.data.status)) {
        toast.error("Payment complete nahi hua. Agar money deduct hua ho to Support me bataye.");
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
        return;
      }
    }

    // Still not credited; user can refresh later.
    toast.info("Payment processing me hai—thoda time lag sakta hai.");
  };

  const initiatePayment = async (amount: number, phone: string) => {
    const result = await createOrder(amount, phone);

    if (!result) return null;

    // Load Cashfree SDK and open checkout
    const { paymentSessionId, environment, orderId } = result;

    try {
      await loadCashfreeSDK();

      const cashfree = (window as any).Cashfree({
        mode: environment === "sandbox" ? "sandbox" : "production",
      });

      cashfree.checkout({
        paymentSessionId,
        redirectTarget: "_modal",
      });

      toast.success("Opening payment window...");

      // Fire-and-forget verification to reduce "draft/pending" loss risk
      void pollAndSync(orderId);

      return result;
    } catch (err) {
      console.error("Failed to open Cashfree checkout:", err);
      toast.error("Failed to open payment window");
      return null;
    }
  };

  return {
    isLoading,
    isPolling,
    createOrder,
    createQrOrder,
    pollForPayment,
    stopPolling,
    initiatePayment,
  };
};

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

// Load Cashfree SDK dynamically
function loadCashfreeSDK(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).Cashfree) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
    document.head.appendChild(script);
  });
}

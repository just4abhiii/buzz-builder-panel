import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface CashfreeOrderResult {
  orderId: string;
  paymentSessionId: string;
  orderAmount: number;
  environment: "sandbox" | "production";
}

export const useCashfreeDeposit = () => {
  const [isLoading, setIsLoading] = useState(false);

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

      if (!data.success) {
        toast.error(data.error || "Failed to create payment order");
        return null;
      }

      return data.data;
    } catch (err) {
      console.error("Cashfree exception:", err);
      toast.error("Something went wrong. Please try again.");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const initiatePayment = async (amount: number, phone: string) => {
    const result = await createOrder(amount, phone);
    
    if (!result) return null;

    // Load Cashfree SDK and open checkout
    const { paymentSessionId, environment } = result;
    
    try {
      // Dynamically load Cashfree SDK
      await loadCashfreeSDK();
      
      const cashfree = (window as any).Cashfree({
        mode: environment === "sandbox" ? "sandbox" : "production",
      });

      // Open checkout
      cashfree.checkout({
        paymentSessionId: paymentSessionId,
        redirectTarget: "_modal", // Opens in modal instead of redirect
      });

      toast.success("Opening payment window...");
      return result;
    } catch (err) {
      console.error("Failed to open Cashfree checkout:", err);
      toast.error("Failed to open payment window");
      return null;
    }
  };

  return {
    isLoading,
    createOrder,
    initiatePayment,
  };
};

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

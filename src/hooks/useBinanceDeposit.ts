import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface BinanceDepositResult {
  checkoutUrl: string;
  prepayId: string;
  merchantTradeNo: string;
}

export const useBinanceDeposit = () => {
  const [isLoading, setIsLoading] = useState(false);

  const createDeposit = async (amount: number): Promise<BinanceDepositResult | null> => {
    if (amount < 1) {
      toast.error("Minimum deposit is $1");
      return null;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("binance-create-order", {
        body: { amount, currency: "USDT" },
      });

      if (error) {
        console.error("Binance deposit error:", error);
        toast.error("Failed to create deposit order");
        return null;
      }

      if (!data.success) {
        toast.error(data.error || "Failed to create deposit order");
        return null;
      }

      return data.data;
    } catch (err) {
      console.error("Binance deposit exception:", err);
      toast.error("Something went wrong. Please try again.");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const initiateDeposit = async (amount: number) => {
    const result = await createDeposit(amount);
    if (result?.checkoutUrl) {
      // Open Binance Pay checkout in new tab
      window.open(result.checkoutUrl, "_blank");
      toast.success("Redirecting to Binance Pay...");
    }
    return result;
  };

  return {
    isLoading,
    createDeposit,
    initiateDeposit,
  };
};

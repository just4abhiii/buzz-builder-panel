import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  currency: string;
  api_key: string | null;
  role: string | null;
  created_at: string;
  updated_at: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  rate_to_usd: number;
  is_active: boolean;
  sort_order: number;
}

export const useProfile = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["profile", user?.id],
    queryFn: async () => {
      if (!user) return null;

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        if (error.message?.includes("aborted")) {
          return null;
        }
        throw error;
      }
      return data as UserProfile | null;
    },
    enabled: !!user,
    staleTime: 300_000, // 5 minutes
    gcTime: 600_000, // 10 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev, // Keep previous data - no loading flash
  });
};

export const useUpdateProfile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<Pick<UserProfile, "full_name" | "currency">>) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("user_id", user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated!");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};

export const useCurrencies = () => {
  return useQuery({
    queryKey: ["currencies"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("currency_settings")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) {
        if (error.message?.includes("aborted")) {
          return [];
        }
        throw error;
      }
      return data as Currency[];
    },
    staleTime: 600_000, // 10 minutes - currencies very rarely change
    gcTime: 1800_000, // 30 minutes cache
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 1,
    placeholderData: (prev) => prev ?? [], // Keep previous data - no loading flash
  });
};

// Currency is fixed to INR across the app
export const useSelectedCurrency = () => {
  const selectedCurrency = {
    code: "INR",
    name: "Indian Rupee",
    symbol: "₹",
    rate_to_usd: 1,
    is_active: true,
    sort_order: 1,
  };

  const formatCurrency = (amount: number, decimals?: number) => {
    const abs = Math.abs(amount);
    let actualDecimals = decimals;
    if (actualDecimals === undefined) {
      if (amount === 0) actualDecimals = 2;
      else if (abs < 0.0000001) actualDecimals = 10;
      else if (abs < 0.000001) actualDecimals = 8;
      else if (abs < 0.00001) actualDecimals = 7;
      else if (abs < 0.0001) actualDecimals = 6;
      else if (abs < 0.001) actualDecimals = 5;
      else if (abs < 0.01) actualDecimals = 4;
      else if (abs < 1) actualDecimals = 3;
      else actualDecimals = 2;
    }
    const formatted = amount.toFixed(actualDecimals);
    if (abs > 0 && abs < 0.01) {
      return `${selectedCurrency.symbol}${formatted}`;
    }
    return `${selectedCurrency.symbol}${amount.toFixed(Math.max(2, actualDecimals))}`;
  };

  return {
    currency: selectedCurrency,
    formatCurrency,
    convertFromUSD: (a: number) => a,
    convertToUSD: (a: number) => a,
  };
};


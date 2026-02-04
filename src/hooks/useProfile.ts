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

// Currency context hook - returns selected currency info
export const useSelectedCurrency = () => {
  const { data: profile } = useProfile();
  const { data: currencies = [] } = useCurrencies();

  const selectedCurrency = currencies.find(c => c.code === (profile?.currency || "USD")) || {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    rate_to_usd: 1,
    is_active: true,
    sort_order: 1,
  };

  // Format amount in selected currency with smart precision for very small amounts
  const formatCurrency = (amountInUSD: number, decimals?: number) => {
    const converted = amountInUSD * selectedCurrency.rate_to_usd;
    const absConverted = Math.abs(converted);
    
    // Smart precision: show more decimals for very small amounts
    let actualDecimals = decimals;
    if (actualDecimals === undefined) {
      if (converted === 0) {
        actualDecimals = 2;
      } else if (absConverted < 0.0000001) {
        actualDecimals = 10; // For extremely tiny amounts like 0.00000001
      } else if (absConverted < 0.000001) {
        actualDecimals = 8; // For very tiny amounts like 0.0000001
      } else if (absConverted < 0.00001) {
        actualDecimals = 7; // For tiny amounts like 0.000001
      } else if (absConverted < 0.0001) {
        actualDecimals = 6; // For small amounts like 0.00001
      } else if (absConverted < 0.001) {
        actualDecimals = 5; // For amounts like 0.0001
      } else if (absConverted < 0.01) {
        actualDecimals = 4; // For amounts like 0.001
      } else if (absConverted < 1) {
        actualDecimals = 3; // For amounts like 0.01
      } else {
        actualDecimals = 2; // For normal amounts
      }
    }
    
    // Remove trailing zeros but keep minimum 2 decimals for readability
    const formatted = converted.toFixed(actualDecimals);
    const trimmed = parseFloat(formatted).toString();
    
    // If it's a very small non-zero number, show full precision
    if (absConverted > 0 && absConverted < 0.01) {
      return `${selectedCurrency.symbol}${formatted}`;
    }
    
    // For larger amounts, use standard 2 decimal formatting
    return `${selectedCurrency.symbol}${converted.toFixed(Math.max(2, actualDecimals))}`;
  };

  // Convert from USD to selected currency
  const convertFromUSD = (amountInUSD: number) => {
    return amountInUSD * selectedCurrency.rate_to_usd;
  };

  // Convert to USD from selected currency
  const convertToUSD = (amountInCurrency: number) => {
    return amountInCurrency / selectedCurrency.rate_to_usd;
  };

  return {
    currency: selectedCurrency,
    formatCurrency,
    convertFromUSD,
    convertToUSD,
  };
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import type { Json } from "@/integrations/supabase/types";

interface ReferralCode {
  id: string;
  user_id: string;
  code: string;
  visits: number;
  created_at: string;
}

interface Referral {
  id: string;
  referrer_id: string;
  referred_user_id: string;
  status: string;
  created_at: string;
}

interface ReferralEarning {
  id: string;
  referrer_id: string;
  referred_user_id: string;
  order_id: string | null;
  amount: number;
  status: string;
  created_at: string;
}

interface ReferralPayout {
  id: string;
  user_id: string;
  amount: number;
  status: string;
  payment_method: string | null;
  payment_details: Record<string, unknown> | null;
  processed_at: string | null;
  created_at: string;
}

interface ReferralSettings {
  id: string;
  commission_rate: number;
  minimum_payout: number;
  is_active: boolean;
}

interface AffiliateStats {
  commissionRate: number;
  minimumPayout: number;
  visits: number;
  registrations: number;
  activeReferrals: number;
  conversionRate: number;
  totalEarnings: number;
  availableEarnings: number;
  referralCode: string;
}

export const useReferralCode = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["referral-code", user?.id],
    queryFn: async () => {
      if (!user) return null;
      
      const { data, error } = await supabase
        .from("referral_codes")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as ReferralCode | null;
    },
    enabled: !!user,
  });
};

export const useReferralSettings = () => {
  return useQuery({
    queryKey: ["referral-settings"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("referral_settings")
        .select("*")
        .eq("is_active", true)
        .maybeSingle();

      if (error) throw error;
      return data as ReferralSettings | null;
    },
  });
};

export const useMyReferrals = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["my-referrals", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("referrals")
        .select("*")
        .eq("referrer_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Referral[];
    },
    enabled: !!user,
  });
};

export const useMyEarnings = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["my-earnings", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("referral_earnings")
        .select("*")
        .eq("referrer_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ReferralEarning[];
    },
    enabled: !!user,
  });
};

export const usePayoutHistory = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["payout-history", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from("referral_payouts")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as ReferralPayout[];
    },
    enabled: !!user,
  });
};

export const useAffiliateStats = (): { data: AffiliateStats | null; isLoading: boolean } => {
  const { data: referralCode, isLoading: codeLoading } = useReferralCode();
  const { data: settings, isLoading: settingsLoading } = useReferralSettings();
  const { data: referrals, isLoading: referralsLoading } = useMyReferrals();
  const { data: earnings, isLoading: earningsLoading } = useMyEarnings();
  const { data: payouts, isLoading: payoutsLoading } = usePayoutHistory();

  const isLoading = codeLoading || settingsLoading || referralsLoading || earningsLoading || payoutsLoading;

  if (isLoading) {
    return { data: null, isLoading: true };
  }

  const visits = referralCode?.visits || 0;
  const registrations = referrals?.length || 0;
  const activeReferrals = referrals?.filter(r => r.status === "active").length || 0;
  const conversionRate = visits > 0 ? (registrations / visits) * 100 : 0;
  
  const totalEarnings = earnings?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
  const paidOutAmount = payouts
    ?.filter(p => p.status === "completed")
    .reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const pendingPayouts = payouts
    ?.filter(p => p.status === "pending" || p.status === "processing")
    .reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const availableEarnings = totalEarnings - paidOutAmount - pendingPayouts;

  return {
    data: {
      commissionRate: settings?.commission_rate || 10,
      minimumPayout: settings?.minimum_payout || 10,
      visits,
      registrations,
      activeReferrals,
      conversionRate,
      totalEarnings,
      availableEarnings: Math.max(0, availableEarnings),
      referralCode: referralCode?.code || "",
    },
    isLoading: false,
  };
};

export const useRequestPayout = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ 
      amount, 
      paymentMethod, 
      paymentDetails 
    }: { 
      amount: number; 
      paymentMethod: string; 
      paymentDetails: Record<string, unknown>;
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("referral_payouts")
        .insert([{
          user_id: user.id,
          amount,
          payment_method: paymentMethod,
          payment_details: paymentDetails as Json,
          status: "pending",
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payout-history"] });
      toast.success("Payout request submitted successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to request payout: ${error.message}`);
    },
  });
};

// Function to link a referral after successful signup
export const linkReferral = async (referredUserId: string, referrerCode: string) => {
  try {
    // Find the referrer by code
    const { data: referralCodeData, error: codeError } = await supabase
      .from("referral_codes")
      .select("user_id")
      .eq("code", referrerCode)
      .maybeSingle();

    if (codeError || !referralCodeData) {
      console.log("Referral code not found:", referrerCode);
      return false;
    }

    // Don't allow self-referral
    if (referralCodeData.user_id === referredUserId) {
      console.log("Self-referral not allowed");
      return false;
    }

    // Create the referral relationship
    const { error: referralError } = await supabase
      .from("referrals")
      .insert({
        referrer_id: referralCodeData.user_id,
        referred_user_id: referredUserId,
        status: "active",
      });

    if (referralError) {
      console.error("Error creating referral:", referralError);
      return false;
    }

    // Clear the stored referrer code
    localStorage.removeItem("referrer_code");
    return true;
  } catch (error) {
    console.error("Error linking referral:", error);
    return false;
  }
};

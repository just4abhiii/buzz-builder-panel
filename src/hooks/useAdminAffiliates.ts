import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { toast } from "sonner";

export const useAdminPayouts = () => {
  return useQuery({
    queryKey: ["admin-payouts"],
    queryFn: async () => {
      // First get all payouts
      const { data: payouts, error: payoutsError } = await supabase
        .from("referral_payouts")
        .select("*")
        .order("created_at", { ascending: false });

      if (payoutsError) throw payoutsError;

      // Get unique user IDs
      const userIds = [...new Set(payouts?.map(p => p.user_id) || [])];
      
      // Fetch profiles for those users
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, full_name, email")
        .in("user_id", userIds);

      if (profilesError) throw profilesError;

      // Create a map for quick lookup
      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      // Merge payouts with profiles
      return payouts?.map(payout => ({
        ...payout,
        profiles: profileMap.get(payout.user_id) || null
      })) || [];
    },
  });
};

export const useProcessPayout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      payoutId, 
      status, 
      adminNotes 
    }: { 
      payoutId: string; 
      status: "completed" | "failed"; 
      adminNotes?: string;
    }) => {
      const updateData: {
        status: string;
        processed_at: string;
        payment_details?: Json;
      } = {
        status,
        processed_at: new Date().toISOString(),
      };

      // Store admin notes in payment_details
      if (adminNotes) {
        const { data: existingPayout } = await supabase
          .from("referral_payouts")
          .select("payment_details")
          .eq("id", payoutId)
          .single();

        updateData.payment_details = {
          ...(existingPayout?.payment_details as Record<string, unknown> || {}),
          admin_notes: adminNotes,
          processed_by: "admin",
          processed_at: new Date().toISOString(),
        };
      }

      const { data, error } = await supabase
        .from("referral_payouts")
        .update(updateData)
        .eq("id", payoutId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
      queryClient.invalidateQueries({ queryKey: ["payout-history"] });
      
      if (variables.status === "completed") {
        toast.success("Payout approved successfully!");
      } else {
        toast.success("Payout rejected.");
      }
    },
    onError: (error) => {
      toast.error(`Failed to process payout: ${error.message}`);
    },
  });
};

// Fetch referral settings for admin
export const useReferralSettingsAdmin = () => {
  return useQuery({
    queryKey: ["referral-settings-admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("referral_settings")
        .select("*")
        .eq("is_active", true)
        .single();

      if (error) throw error;
      return data;
    },
  });
};

// Update referral settings
export const useUpdateReferralSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      commissionRate,
      minimumPayout,
    }: {
      commissionRate: number;
      minimumPayout: number;
    }) => {
      // Get the active settings ID first
      const { data: settings } = await supabase
        .from("referral_settings")
        .select("id")
        .eq("is_active", true)
        .single();

      if (!settings) throw new Error("No active settings found");

      const { data, error } = await supabase
        .from("referral_settings")
        .update({
          commission_rate: commissionRate,
          minimum_payout: minimumPayout,
          updated_at: new Date().toISOString(),
        })
        .eq("id", settings.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["referral-settings-admin"] });
      queryClient.invalidateQueries({ queryKey: ["affiliate-stats"] });
      toast.success("Settings updated successfully!");
    },
    onError: (error) => {
      toast.error(`Failed to update settings: ${error.message}`);
    },
  });
};

// Stats for admin dashboard
export const useAffiliateAdminStats = () => {
  return useQuery({
    queryKey: ["affiliate-admin-stats"],
    queryFn: async () => {
      // Get referral counts
      const { data: referrals, error: referralsError } = await supabase
        .from("referrals")
        .select("id, status");
      
      if (referralsError) throw referralsError;

      // Get total earnings
      const { data: earnings, error: earningsError } = await supabase
        .from("referral_earnings")
        .select("amount, status");

      if (earningsError) throw earningsError;

      // Get payout stats
      const { data: payouts, error: payoutsError } = await supabase
        .from("referral_payouts")
        .select("amount, status");

      if (payoutsError) throw payoutsError;

      const totalReferrals = referrals?.length || 0;
      const activeReferrals = referrals?.filter(r => r.status === "active").length || 0;
      const totalEarnings = earnings?.reduce((sum, e) => sum + Number(e.amount), 0) || 0;
      const pendingPayouts = payouts?.filter(p => p.status === "pending").length || 0;
      const totalPaid = payouts
        ?.filter(p => p.status === "completed")
        .reduce((sum, p) => sum + Number(p.amount), 0) || 0;

      return {
        totalReferrals,
        activeReferrals,
        totalEarnings,
        pendingPayouts,
        totalPaid,
      };
    },
  });
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface WalletWithdrawalRequest {
  id: string;
  user_id: string;
  amount: number;
  status: "pending" | "approved" | "rejected" | "completed";
  payment_method: string;
  payment_details: Record<string, unknown> | null;
  admin_notes: string | null;
  processed_at: string | null;
  created_at: string;
  updated_at: string;
}

export const useWalletWithdrawals = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["wallet-withdrawals", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("wallet_withdrawal_requests")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as WalletWithdrawalRequest[];
    },
    enabled: !!user,
  });
};

export const useCreateWithdrawal = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      amount,
      paymentMethod,
      paymentDetails,
    }: {
      amount: number;
      paymentMethod: string;
      paymentDetails: Record<string, unknown>;
    }) => {
      if (!user) throw new Error("Not authenticated");

      // First check wallet balance
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("balance")
        .eq("user_id", user.id)
        .single();

      if (walletError) throw walletError;
      if (!wallet || wallet.balance < amount) {
        throw new Error("Insufficient balance");
      }

      // Create withdrawal request
      const { data, error } = await supabase
        .from("wallet_withdrawal_requests")
        .insert([{
          user_id: user.id,
          amount,
          payment_method: paymentMethod,
          payment_details: paymentDetails as unknown as Record<string, unknown>,
        }] as never)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet-withdrawals"] });
      toast.success("Withdrawal request submitted! Admin will process it soon.");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to submit withdrawal request");
    },
  });
};

// Admin hooks
export const useAllWithdrawals = () => {
  return useQuery({
    queryKey: ["admin-wallet-withdrawals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallet_withdrawal_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as WalletWithdrawalRequest[];
    },
  });
};

export const useProcessWithdrawal = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      withdrawalId,
      status,
      adminNotes,
    }: {
      withdrawalId: string;
      status: "approved" | "rejected" | "completed";
      adminNotes?: string;
    }) => {
      // Get withdrawal details
      const { data: withdrawal, error: fetchError } = await supabase
        .from("wallet_withdrawal_requests")
        .select("*")
        .eq("id", withdrawalId)
        .single();

      if (fetchError) throw fetchError;

      // If approving/completing, deduct from user's wallet
      if (status === "completed" || status === "approved") {
        const { data: wallet, error: walletError } = await supabase
          .from("wallets")
          .select("balance")
          .eq("user_id", withdrawal.user_id)
          .single();

        if (walletError) throw walletError;
        if (!wallet || wallet.balance < withdrawal.amount) {
          throw new Error("User has insufficient balance");
        }

        // Deduct balance
        const { error: updateError } = await supabase
          .from("wallets")
          .update({ balance: wallet.balance - withdrawal.amount })
          .eq("user_id", withdrawal.user_id);

        if (updateError) throw updateError;

        // Create transaction record
        const { error: txError } = await supabase
          .from("transactions")
          .insert({
            user_id: withdrawal.user_id,
            type: "withdrawal",
            amount: -withdrawal.amount,
            balance_after: wallet.balance - withdrawal.amount,
            status: "completed",
            payment_method: withdrawal.payment_method,
            description: `Wallet withdrawal - ${status}`,
          });

        if (txError) throw txError;
      }

      // Update withdrawal status
      const { data, error } = await supabase
        .from("wallet_withdrawal_requests")
        .update({
          status,
          admin_notes: adminNotes,
          processed_at: new Date().toISOString(),
        })
        .eq("id", withdrawalId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-wallet-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["admin-wallets"] });
      toast.success(`Withdrawal ${variables.status} successfully!`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to process withdrawal");
    },
  });
};

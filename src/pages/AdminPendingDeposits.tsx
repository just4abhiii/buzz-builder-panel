import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  Search,
  ExternalLink,
  Copy,
  Wallet
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface PendingDeposit {
  id: string;
  user_id: string;
  amount: number;
  payment_reference: string | null;
  status: string | null;
  created_at: string;
  description: string | null;
}

interface UserProfile {
  user_id: string;
  email: string | null;
  full_name: string | null;
}

interface WalletData {
  user_id: string;
  balance: number;
  total_deposited: number;
}

export default function AdminPendingDeposits() {
  const [search, setSearch] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: "approve" | "reject";
    deposit: PendingDeposit | null;
  }>({ open: false, type: "approve", deposit: null });

  const queryClient = useQueryClient();

  const { data: pendingDeposits, isLoading } = useQuery({
    queryKey: ["admin-pending-deposits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .eq("type", "deposit")
        .eq("status", "pending")
        .eq("payment_method", "binance_tid")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as PendingDeposit[];
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: profiles } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("user_id, email, full_name");

      if (error) throw error;
      return data as UserProfile[];
    },
  });

  const { data: wallets } = useQuery({
    queryKey: ["admin-wallets"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("wallets")
        .select("user_id, balance, total_deposited");

      if (error) throw error;
      return data as WalletData[];
    },
  });

  const getUserInfo = (userId: string) => {
    const profile = profiles?.find(p => p.user_id === userId);
    const wallet = wallets?.find(w => w.user_id === userId);
    return {
      name: profile?.full_name || "Unknown",
      email: profile?.email || "N/A",
      balance: wallet?.balance || 0,
    };
  };

  const handleApprove = async (deposit: PendingDeposit) => {
    setProcessingId(deposit.id);
    try {
      // Get current wallet
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("balance, total_deposited")
        .eq("user_id", deposit.user_id)
        .single();

      if (walletError) throw walletError;

      const newBalance = (wallet?.balance || 0) + deposit.amount;
      const newTotalDeposited = (wallet?.total_deposited || 0) + deposit.amount;

      // Update wallet
      const { error: updateWalletError } = await supabase
        .from("wallets")
        .update({
          balance: newBalance,
          total_deposited: newTotalDeposited,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", deposit.user_id);

      if (updateWalletError) throw updateWalletError;

      // Update transaction status
      const { error: updateTxError } = await supabase
        .from("transactions")
        .update({
          status: "completed",
          balance_after: newBalance,
        })
        .eq("id", deposit.id);

      if (updateTxError) throw updateTxError;

      // Create notification
      await supabase.from("notifications").insert({
        user_id: deposit.user_id,
        type: "deposit",
        title: "Deposit Approved",
        message: `Your deposit of $${deposit.amount.toFixed(2)} has been approved and added to your wallet.`,
        data: { amount: deposit.amount, reference: deposit.payment_reference },
      });

      toast.success(`Deposit of $${deposit.amount.toFixed(2)} approved!`);
      queryClient.invalidateQueries({ queryKey: ["admin-pending-deposits"] });
      queryClient.invalidateQueries({ queryKey: ["admin-wallets"] });
    } catch (error) {
      console.error("Error approving deposit:", error);
      toast.error("Failed to approve deposit");
    } finally {
      setProcessingId(null);
      setConfirmDialog({ open: false, type: "approve", deposit: null });
    }
  };

  const handleReject = async (deposit: PendingDeposit) => {
    setProcessingId(deposit.id);
    try {
      // Update transaction status to failed
      const { error } = await supabase
        .from("transactions")
        .update({ status: "failed" })
        .eq("id", deposit.id);

      if (error) throw error;

      // Create notification
      await supabase.from("notifications").insert({
        user_id: deposit.user_id,
        type: "deposit",
        title: "Deposit Rejected",
        message: `Your deposit request of $${deposit.amount.toFixed(2)} could not be verified. Please contact support if you believe this is an error.`,
        data: { amount: deposit.amount, reference: deposit.payment_reference },
      });

      toast.success("Deposit rejected");
      queryClient.invalidateQueries({ queryKey: ["admin-pending-deposits"] });
    } catch (error) {
      console.error("Error rejecting deposit:", error);
      toast.error("Failed to reject deposit");
    } finally {
      setProcessingId(null);
      setConfirmDialog({ open: false, type: "reject", deposit: null });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const filteredDeposits = pendingDeposits?.filter(deposit => {
    const user = getUserInfo(deposit.user_id);
    return (
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      deposit.payment_reference?.toLowerCase().includes(search.toLowerCase())
    );
  }) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Pending Deposits</h1>
            <p className="text-muted-foreground">
              Verify and approve Binance T-ID deposit requests
            </p>
          </div>
          <Badge variant={pendingDeposits?.length ? "destructive" : "secondary"} className="w-fit">
            <Clock className="w-4 h-4 mr-1" />
            {pendingDeposits?.length || 0} Pending
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Deposit Verification Queue
            </CardTitle>
            <CardDescription>
              Verify Binance transaction and approve to credit user wallet
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Search */}
            <div className="relative max-w-sm mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by user or Order ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredDeposits.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CheckCircle className="w-12 h-12 text-success mb-4" />
                <h3 className="text-lg font-semibold">All Caught Up!</h3>
                <p className="text-sm text-muted-foreground">No pending deposits to verify</p>
              </div>
            ) : (
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Binance Order ID</TableHead>
                      <TableHead className="hidden md:table-cell">Requested</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDeposits.map((deposit) => {
                      const user = getUserInfo(deposit.user_id);
                      const isProcessing = processingId === deposit.id;

                      return (
                        <TableRow key={deposit.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{user.name}</p>
                              <p className="text-xs text-muted-foreground">{user.email}</p>
                              <p className="text-xs text-muted-foreground">
                                Balance: ${user.balance.toFixed(2)}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono font-bold text-lg text-success">
                              ${deposit.amount.toFixed(2)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <code className="text-xs bg-secondary px-2 py-1 rounded font-mono">
                                {deposit.payment_reference || "N/A"}
                              </code>
                              {deposit.payment_reference && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7"
                                  onClick={() => copyToClipboard(deposit.payment_reference!)}
                                >
                                  <Copy className="w-3 h-3" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="hidden md:table-cell">
                            <span className="text-sm text-muted-foreground">
                              {format(new Date(deposit.created_at), "MMM d, HH:mm")}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-destructive hover:text-destructive"
                                disabled={isProcessing}
                                onClick={() => setConfirmDialog({ 
                                  open: true, 
                                  type: "reject", 
                                  deposit 
                                })}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                className="bg-success hover:bg-success/90"
                                disabled={isProcessing}
                                onClick={() => setConfirmDialog({ 
                                  open: true, 
                                  type: "approve", 
                                  deposit 
                                })}
                              >
                                {isProcessing ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <>
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Approve
                                  </>
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Verification tip */}
            <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-sm font-medium text-primary mb-1">How to Verify:</p>
              <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Open Binance App → Pay → Transaction History</li>
                <li>Search for the Order ID shown above</li>
                <li>Verify the amount matches and status is "Completed"</li>
                <li>Click Approve to credit user's wallet</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      <AlertDialog 
        open={confirmDialog.open} 
        onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmDialog.type === "approve" ? "Approve Deposit?" : "Reject Deposit?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmDialog.type === "approve" ? (
                <>
                  This will add <strong>${confirmDialog.deposit?.amount.toFixed(2)}</strong> to the user's wallet.
                  Make sure you've verified the transaction in Binance.
                </>
              ) : (
                <>
                  This will reject the deposit request. The user will be notified.
                  Only reject if the transaction cannot be verified.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={confirmDialog.type === "approve" ? "bg-success hover:bg-success/90" : "bg-destructive hover:bg-destructive/90"}
              onClick={() => {
                if (confirmDialog.deposit) {
                  if (confirmDialog.type === "approve") {
                    handleApprove(confirmDialog.deposit);
                  } else {
                    handleReject(confirmDialog.deposit);
                  }
                }
              }}
            >
              {confirmDialog.type === "approve" ? "Approve" : "Reject"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}

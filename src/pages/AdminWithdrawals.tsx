import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ArrowDownLeft, Search, Loader2, CheckCircle, XCircle, Clock, Eye } from "lucide-react";
import { format } from "date-fns";
import { useAllWithdrawals, useProcessWithdrawal, WalletWithdrawalRequest } from "@/hooks/useWalletWithdrawal";

interface UserProfile {
  user_id: string;
  email: string | null;
  full_name: string | null;
}

const statusConfig = {
  pending: { label: "Pending", variant: "secondary" as const, icon: Clock },
  approved: { label: "Approved", variant: "default" as const, icon: CheckCircle },
  rejected: { label: "Rejected", variant: "destructive" as const, icon: XCircle },
  completed: { label: "Completed", variant: "default" as const, icon: CheckCircle },
};

export default function AdminWithdrawals() {
  const [search, setSearch] = useState("");
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<WalletWithdrawalRequest | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [adminNotes, setAdminNotes] = useState("");

  const { data: withdrawals = [], isLoading } = useAllWithdrawals();
  const { mutate: processWithdrawal, isPending } = useProcessWithdrawal();

  const { data: profiles = [] } = useQuery({
    queryKey: ["admin-profiles-for-withdrawals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("user_id, email, full_name");

      if (error) throw error;
      return data as UserProfile[];
    },
  });

  const getUserInfo = (userId: string) => {
    const profile = profiles.find(p => p.user_id === userId);
    return {
      name: profile?.full_name || "Unknown",
      email: profile?.email || "No email",
    };
  };

  const handleProcess = (status: "approved" | "rejected" | "completed") => {
    if (!selectedWithdrawal) return;
    
    processWithdrawal(
      { 
        withdrawalId: selectedWithdrawal.id, 
        status, 
        adminNotes: adminNotes.trim() || undefined 
      },
      {
        onSuccess: () => {
          setDetailsOpen(false);
          setSelectedWithdrawal(null);
          setAdminNotes("");
        }
      }
    );
  };

  const openDetails = (withdrawal: WalletWithdrawalRequest) => {
    setSelectedWithdrawal(withdrawal);
    setAdminNotes(withdrawal.admin_notes || "");
    setDetailsOpen(true);
  };

  const filteredWithdrawals = withdrawals.filter(w => {
    const user = getUserInfo(w.user_id);
    return user.name.toLowerCase().includes(search.toLowerCase()) ||
           user.email.toLowerCase().includes(search.toLowerCase());
  });

  const pendingCount = withdrawals.filter(w => w.status === "pending").length;
  const totalPending = withdrawals
    .filter(w => w.status === "pending")
    .reduce((sum, w) => sum + Number(w.amount), 0);

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Wallet Withdrawals</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Manage user withdrawal requests
            </p>
          </div>
          <div className="flex gap-2">
            <Badge variant="secondary" className="text-xs sm:text-sm">
              <Clock className="w-3.5 h-3.5 mr-1" />
              {pendingCount} Pending
            </Badge>
            <Badge variant="outline" className="text-xs sm:text-sm font-mono">
              ${totalPending.toFixed(2)} to process
            </Badge>
          </div>
        </div>

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <ArrowDownLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              Withdrawal Requests
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Review and process wallet withdrawal requests
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            {/* Search */}
            <div className="mb-4">
              <div className="relative w-full sm:max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by user..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-11 sm:h-10 text-base sm:text-sm"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="grid gap-3 sm:hidden">
                  {filteredWithdrawals.length === 0 ? (
                    <div className="text-center py-10 bg-secondary/30 rounded-xl text-muted-foreground">
                      No withdrawal requests found
                    </div>
                  ) : (
                    filteredWithdrawals.map((withdrawal) => {
                      const user = getUserInfo(withdrawal.user_id);
                      const config = statusConfig[withdrawal.status];
                      const StatusIcon = config.icon;
                      return (
                        <div key={withdrawal.id} className="bg-card border border-border rounded-xl p-4 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-foreground truncate">{user.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                            </div>
                            <Badge variant={config.variant} className="text-[10px]">
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {config.label}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="bg-secondary/50 rounded-lg py-2 px-3">
                              <p className="text-[10px] text-muted-foreground uppercase">Amount</p>
                              <p className="text-sm font-bold text-foreground font-mono">
                                ${Number(withdrawal.amount).toFixed(2)}
                              </p>
                            </div>
                            <div className="bg-secondary/50 rounded-lg py-2 px-3">
                              <p className="text-[10px] text-muted-foreground uppercase">Method</p>
                              <p className="text-sm font-medium text-foreground uppercase">
                                {withdrawal.payment_method}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-border">
                            <span className="text-[10px] text-muted-foreground">
                              {format(new Date(withdrawal.created_at), "MMM d, yyyy HH:mm")}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openDetails(withdrawal)}
                              className="h-8 text-xs"
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" />
                              Details
                            </Button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Desktop Table */}
                <div className="rounded-md border overflow-x-auto hidden sm:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredWithdrawals.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            No withdrawal requests found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredWithdrawals.map((withdrawal) => {
                          const user = getUserInfo(withdrawal.user_id);
                          const config = statusConfig[withdrawal.status];
                          const StatusIcon = config.icon;
                          return (
                            <TableRow key={withdrawal.id}>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{user.name}</p>
                                  <p className="text-xs text-muted-foreground">{user.email}</p>
                                </div>
                              </TableCell>
                              <TableCell className="font-mono font-semibold">
                                ${Number(withdrawal.amount).toFixed(2)}
                              </TableCell>
                              <TableCell className="uppercase text-sm">
                                {withdrawal.payment_method}
                              </TableCell>
                              <TableCell>
                                <Badge variant={config.variant}>
                                  <StatusIcon className="w-3 h-3 mr-1" />
                                  {config.label}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {format(new Date(withdrawal.created_at), "MMM d, yyyy")}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openDetails(withdrawal)}
                                >
                                  <Eye className="w-4 h-4 mr-1" />
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Withdrawal Request Details</DialogTitle>
          </DialogHeader>
          
          {selectedWithdrawal && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground">Amount</p>
                  <p className="text-xl font-bold font-mono">${Number(selectedWithdrawal.amount).toFixed(2)}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <p className="text-xs text-muted-foreground">Method</p>
                  <p className="text-xl font-bold uppercase">{selectedWithdrawal.payment_method}</p>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-xs text-muted-foreground mb-2">Payment Details</p>
                <pre className="text-sm font-mono whitespace-pre-wrap break-all">
                  {JSON.stringify(selectedWithdrawal.payment_details, null, 2)}
                </pre>
              </div>

              <div className="p-3 rounded-lg bg-secondary/50">
                <p className="text-xs text-muted-foreground">User</p>
                <p className="font-medium">{getUserInfo(selectedWithdrawal.user_id).name}</p>
                <p className="text-sm text-muted-foreground">{getUserInfo(selectedWithdrawal.user_id).email}</p>
              </div>

              {selectedWithdrawal.status === "pending" && (
                <>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Admin Notes (optional)</p>
                    <Textarea
                      placeholder="Add notes for this withdrawal..."
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      rows={2}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => handleProcess("rejected")}
                      disabled={isPending}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => handleProcess("completed")}
                      disabled={isPending}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Approve & Complete
                    </Button>
                  </div>
                </>
              )}

              {selectedWithdrawal.admin_notes && selectedWithdrawal.status !== "pending" && (
                <div className="p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground">Admin Notes</p>
                  <p className="text-sm">{selectedWithdrawal.admin_notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

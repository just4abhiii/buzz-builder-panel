import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Users, DollarSign, Clock, CheckCircle, XCircle, Search, Eye, Wallet, Bitcoin, CreditCard, Building2, Copy } from "lucide-react";
import { format } from "date-fns";
import { useAdminPayouts, useProcessPayout } from "@/hooks/useAdminAffiliates";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import AffiliateSettingsCard from "@/components/admin/AffiliateSettingsCard";

const AdminAffiliates = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedPayout, setSelectedPayout] = useState<any>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showProcessDialog, setShowProcessDialog] = useState(false);
  const [processAction, setProcessAction] = useState<"completed" | "failed">("completed");
  const [adminNotes, setAdminNotes] = useState("");

  const { data: payouts, isLoading } = useAdminPayouts();
  const { mutate: processPayout, isPending: isProcessing } = useProcessPayout();

  const filteredPayouts = payouts?.filter((payout: any) => {
    const matchesSearch = 
      payout.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payout.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || payout.status === statusFilter;
    return matchesSearch && matchesStatus;
  }) || [];

  const pendingPayouts = payouts?.filter((p: any) => p.status === "pending") || [];
  const totalPendingAmount = pendingPayouts.reduce((sum: number, p: any) => sum + Number(p.amount), 0);
  const completedPayouts = payouts?.filter((p: any) => p.status === "completed") || [];
  const totalPaidAmount = completedPayouts.reduce((sum: number, p: any) => sum + Number(p.amount), 0);

  const handleProcess = (action: "completed" | "failed") => {
    if (!selectedPayout) return;
    
    processPayout(
      { payoutId: selectedPayout.id, status: action, adminNotes },
      {
        onSuccess: () => {
          setShowProcessDialog(false);
          setSelectedPayout(null);
          setAdminNotes("");
        }
      }
    );
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-accent/20 text-accent border-accent/30 text-[10px] sm:text-xs">Completed</Badge>;
      case "processing":
        return <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] sm:text-xs">Processing</Badge>;
      case "pending":
        return <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30 text-[10px] sm:text-xs">Pending</Badge>;
      case "failed":
        return <Badge className="bg-destructive/20 text-destructive border-destructive/30 text-[10px] sm:text-xs">Failed</Badge>;
      default:
        return <Badge variant="outline" className="text-[10px] sm:text-xs">{status}</Badge>;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method) {
      case "upi":
        return <CreditCard className="w-4 h-4 text-primary" />;
      case "bank":
        return <Building2 className="w-4 h-4 text-primary" />;
      case "crypto":
        return <Bitcoin className="w-4 h-4 text-warning" />;
      default:
        return <Wallet className="w-4 h-4" />;
    }
  };

  const getPaymentSummary = (payout: any) => {
    const details = payout.payment_details || {};
    if (payout.payment_method === "upi") {
      return details.upi_id || "N/A";
    } else if (payout.payment_method === "bank") {
      return `${details.bank_name || "Bank"} - ****${(details.account_number || "").slice(-4)}`;
    } else if (payout.payment_method === "crypto") {
      return `${details.network?.toUpperCase() || "USDT"} - ${(details.address || "").slice(0, 8)}...`;
    }
    return "N/A";
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-display font-bold text-foreground">
            Affiliate Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure settings and manage payout requests
          </p>
        </div>

        {/* Settings Card */}
        <AffiliateSettingsCard />

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-1.5 sm:p-2 rounded-lg bg-amber-500/10">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Pending</p>
                  <p className="text-lg sm:text-2xl font-bold">{pendingPayouts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
                  <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Pending Amt</p>
                  <p className="text-lg sm:text-2xl font-bold">${totalPendingAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-1.5 sm:p-2 rounded-lg bg-accent/10">
                  <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Completed</p>
                  <p className="text-lg sm:text-2xl font-bold">{completedPayouts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-3 sm:p-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-1.5 sm:p-2 rounded-lg bg-accent/10">
                  <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-sm text-muted-foreground truncate">Total Paid</p>
                  <p className="text-lg sm:text-2xl font-bold">${totalPaidAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-3 sm:p-4">
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 h-10 sm:h-11 text-sm"
                />
              </div>
              <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                {["all", "pending", "completed", "failed"].map((status) => (
                  <Button
                    key={status}
                    variant={statusFilter === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter(status)}
                    className="capitalize shrink-0 h-8 sm:h-9 text-xs sm:text-sm px-2.5 sm:px-3"
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payouts - Mobile Cards / Desktop Table */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader className="p-3 sm:p-6">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              Payout Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-20 sm:h-16 w-full" />
                ))}
              </div>
            ) : filteredPayouts.length === 0 ? (
              <div className="text-center py-8 sm:py-12">
                <Wallet className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-sm text-muted-foreground">No payout requests found</p>
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="space-y-3 lg:hidden">
                  {filteredPayouts.map((payout: any) => (
                    <div 
                      key={payout.id} 
                      className="p-3 rounded-xl bg-muted/30 border border-border space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{payout.profiles?.full_name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground truncate">{payout.profiles?.email}</p>
                        </div>
                        {getStatusBadge(payout.status)}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getPaymentMethodIcon(payout.payment_method)}
                          <div>
                            <p className="text-xs text-muted-foreground capitalize">{payout.payment_method || "—"}</p>
                            <p className="text-xs font-mono truncate max-w-[150px]">{getPaymentSummary(payout)}</p>
                          </div>
                        </div>
                        <p className="text-lg font-bold text-primary">${Number(payout.amount).toFixed(2)}</p>
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t border-border/50">
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(payout.created_at), "MMM dd, yyyy")}
                        </p>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 px-2"
                            onClick={() => {
                              setSelectedPayout(payout);
                              setShowDetailsDialog(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {payout.status === "pending" && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2 text-accent border-accent/30"
                                onClick={() => {
                                  setSelectedPayout(payout);
                                  setProcessAction("completed");
                                  setShowProcessDialog(true);
                                }}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2 text-destructive border-destructive/30"
                                onClick={() => {
                                  setSelectedPayout(payout);
                                  setProcessAction("failed");
                                  setShowProcessDialog(true);
                                }}
                              >
                                <XCircle className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table */}
                <div className="hidden lg:block overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPayouts.map((payout: any) => (
                        <TableRow key={payout.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{payout.profiles?.full_name || "Unknown"}</p>
                              <p className="text-sm text-muted-foreground">{payout.profiles?.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold text-primary">
                            ${Number(payout.amount).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getPaymentMethodIcon(payout.payment_method)}
                              <span className="capitalize">{payout.payment_method || "—"}</span>
                            </div>
                          </TableCell>
                          <TableCell className="max-w-[200px]">
                            <p className="font-mono text-sm truncate">{getPaymentSummary(payout)}</p>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(payout.status)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {format(new Date(payout.created_at), "MMM dd, yyyy")}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedPayout(payout);
                                  setShowDetailsDialog(true);
                                }}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              {payout.status === "pending" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-accent border-accent/30 hover:bg-accent/10"
                                    onClick={() => {
                                      setSelectedPayout(payout);
                                      setProcessAction("completed");
                                      setShowProcessDialog(true);
                                    }}
                                  >
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-destructive border-destructive/30 hover:bg-destructive/10"
                                    onClick={() => {
                                      setSelectedPayout(payout);
                                      setProcessAction("failed");
                                      setShowProcessDialog(true);
                                    }}
                                  >
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Reject
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Details Dialog */}
        <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
          <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg">Payout Details</DialogTitle>
            </DialogHeader>
            {selectedPayout && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">User</Label>
                    <p className="font-medium text-sm sm:text-base">{selectedPayout.profiles?.full_name}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">{selectedPayout.profiles?.email}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Amount</Label>
                    <p className="text-xl sm:text-2xl font-bold text-primary">${Number(selectedPayout.amount).toFixed(2)}</p>
                  </div>
                </div>
                
                <div>
                  <Label className="text-xs text-muted-foreground">Payment Method</Label>
                  <div className="flex items-center gap-2 mt-1">
                    {getPaymentMethodIcon(selectedPayout.payment_method)}
                    <p className="font-medium capitalize">{selectedPayout.payment_method}</p>
                  </div>
                </div>

                <div className="p-3 sm:p-4 rounded-xl bg-muted/50 space-y-3">
                  <Label className="text-xs text-muted-foreground">Payment Details</Label>
                  
                  {selectedPayout.payment_method === "upi" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-background">
                        <div>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">UPI ID</p>
                          <p className="font-mono font-medium text-sm sm:text-base">{selectedPayout.payment_details?.upi_id}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => copyToClipboard(selectedPayout.payment_details?.upi_id)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {selectedPayout.payment_method === "bank" && (
                    <div className="space-y-2">
                      <div className="p-2 rounded-lg bg-background">
                        <p className="text-[10px] sm:text-xs text-muted-foreground">Account Holder</p>
                        <p className="font-medium text-sm">{selectedPayout.payment_details?.account_holder}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-background">
                        <p className="text-[10px] sm:text-xs text-muted-foreground">Bank Name</p>
                        <p className="font-medium text-sm">{selectedPayout.payment_details?.bank_name}</p>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-background">
                        <div>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">Account Number</p>
                          <p className="font-mono font-medium text-sm">{selectedPayout.payment_details?.account_number}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => copyToClipboard(selectedPayout.payment_details?.account_number)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-background">
                        <div>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">IFSC Code</p>
                          <p className="font-mono font-medium text-sm">{selectedPayout.payment_details?.ifsc_code}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0"
                          onClick={() => copyToClipboard(selectedPayout.payment_details?.ifsc_code)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {selectedPayout.payment_method === "crypto" && (
                    <div className="space-y-2">
                      <div className="p-2 rounded-lg bg-background">
                        <p className="text-[10px] sm:text-xs text-muted-foreground">Network</p>
                        <p className="font-medium text-sm uppercase">{selectedPayout.payment_details?.network} ({selectedPayout.payment_details?.currency || "USDT"})</p>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-background">
                        <div className="min-w-0 flex-1 mr-2">
                          <p className="text-[10px] sm:text-xs text-muted-foreground">Wallet Address</p>
                          <p className="font-mono font-medium text-xs sm:text-sm break-all">{selectedPayout.payment_details?.address}</p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 w-8 p-0 shrink-0"
                          onClick={() => copyToClipboard(selectedPayout.payment_details?.address)}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">Requested On</Label>
                    <p className="text-sm">{format(new Date(selectedPayout.created_at), "MMM dd, yyyy HH:mm")}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedPayout.status)}</div>
                  </div>
                </div>

                {selectedPayout.processed_at && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Processed On</Label>
                    <p className="text-sm">{format(new Date(selectedPayout.processed_at), "MMM dd, yyyy HH:mm")}</p>
                  </div>
                )}

                {selectedPayout.payment_details?.admin_notes && (
                  <div className="p-3 rounded-lg bg-muted/30">
                    <Label className="text-xs text-muted-foreground">Admin Notes</Label>
                    <p className="text-sm mt-1">{selectedPayout.payment_details.admin_notes}</p>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Process Dialog */}
        <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg">
                {processAction === "completed" ? "Approve Payout" : "Reject Payout"}
              </DialogTitle>
            </DialogHeader>
            {selectedPayout && (
              <div className="space-y-4">
                <div className="p-3 sm:p-4 rounded-xl bg-muted/50 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">User:</span>
                    <span className="font-medium text-sm">{selectedPayout.profiles?.full_name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Amount:</span>
                    <span className="font-bold text-lg text-primary">${Number(selectedPayout.amount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Method:</span>
                    <span className="capitalize text-sm">{selectedPayout.payment_method}</span>
                  </div>
                </div>

                {processAction === "completed" && (
                  <div className="p-3 sm:p-4 rounded-xl bg-accent/10 border border-accent/20">
                    <p className="text-xs sm:text-sm text-accent">
                      ✓ Confirm that you have sent ${Number(selectedPayout.amount).toFixed(2)} to the user's {selectedPayout.payment_method?.toUpperCase()} account before approving.
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-sm">Admin Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any notes about this payout..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
            )}
            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setShowProcessDialog(false)} className="text-sm">
                Cancel
              </Button>
              <Button 
                variant={processAction === "completed" ? "default" : "destructive"}
                onClick={() => handleProcess(processAction)}
                disabled={isProcessing}
                className="text-sm"
              >
                {isProcessing ? "Processing..." : processAction === "completed" ? "Confirm Payment" : "Reject Payout"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default AdminAffiliates;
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
import { Users, DollarSign, Clock, CheckCircle, XCircle, Search, Eye, Wallet } from "lucide-react";
import { format } from "date-fns";
import { useAdminPayouts, useProcessPayout } from "@/hooks/useAdminAffiliates";
import { Skeleton } from "@/components/ui/skeleton";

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-accent/20 text-accent border-accent/30">Completed</Badge>;
      case "processing":
        return <Badge className="bg-primary/20 text-primary border-primary/30">Processing</Badge>;
      case "pending":
        return <Badge className="bg-amber-500/20 text-amber-500 border-amber-500/30">Pending</Badge>;
      case "failed":
        return <Badge className="bg-destructive/20 text-destructive border-destructive/30">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentDetails = (payout: any) => {
    const details = payout.payment_details || {};
    if (payout.payment_method === "upi") {
      return `UPI: ${details.upi_id || "N/A"}`;
    } else if (payout.payment_method === "bank") {
      return `Bank: ${details.bank_name || "N/A"} - ${details.account_number || "N/A"}`;
    }
    return "N/A";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
            Affiliate Payouts
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage affiliate payout requests
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10">
                  <Clock className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending Requests</p>
                  <p className="text-2xl font-bold">{pendingPayouts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending Amount</p>
                  <p className="text-2xl font-bold">${totalPendingAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <CheckCircle className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">{completedPayouts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10">
                  <Wallet className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Paid</p>
                  <p className="text-2xl font-bold">${totalPaidAmount.toFixed(2)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex gap-2">
                {["all", "pending", "processing", "completed", "failed"].map((status) => (
                  <Button
                    key={status}
                    variant={statusFilter === status ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter(status)}
                    className="capitalize"
                  >
                    {status}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payouts Table */}
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Payout Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : filteredPayouts.length === 0 ? (
              <div className="text-center py-12">
                <Wallet className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
                <p className="text-muted-foreground">No payout requests found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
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
                        <TableCell className="capitalize">
                          {payout.payment_method || "—"}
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
            )}
          </CardContent>
        </Card>

        {/* Details Dialog */}
        <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Payout Details</DialogTitle>
            </DialogHeader>
            {selectedPayout && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">User</Label>
                    <p className="font-medium">{selectedPayout.profiles?.full_name}</p>
                    <p className="text-sm text-muted-foreground">{selectedPayout.profiles?.email}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Amount</Label>
                    <p className="text-2xl font-bold text-primary">${Number(selectedPayout.amount).toFixed(2)}</p>
                  </div>
                </div>
                
                <div>
                  <Label className="text-muted-foreground">Payment Method</Label>
                  <p className="font-medium capitalize">{selectedPayout.payment_method}</p>
                </div>

                <div className="p-4 rounded-xl bg-muted/50 space-y-2">
                  <Label className="text-muted-foreground">Payment Details</Label>
                  {selectedPayout.payment_method === "upi" ? (
                    <div>
                      <p className="text-sm text-muted-foreground">UPI ID</p>
                      <p className="font-mono font-medium">{selectedPayout.payment_details?.upi_id}</p>
                    </div>
                  ) : selectedPayout.payment_method === "bank" ? (
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-muted-foreground">Account Holder</p>
                        <p className="font-medium">{selectedPayout.payment_details?.account_holder}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Bank Name</p>
                        <p className="font-medium">{selectedPayout.payment_details?.bank_name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Account Number</p>
                        <p className="font-mono font-medium">{selectedPayout.payment_details?.account_number}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">IFSC Code</p>
                        <p className="font-mono font-medium">{selectedPayout.payment_details?.ifsc_code}</p>
                      </div>
                    </div>
                  ) : (
                    <p>No details available</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Requested On</Label>
                    <p>{format(new Date(selectedPayout.created_at), "MMM dd, yyyy HH:mm")}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedPayout.status)}</div>
                  </div>
                </div>

                {selectedPayout.processed_at && (
                  <div>
                    <Label className="text-muted-foreground">Processed On</Label>
                    <p>{format(new Date(selectedPayout.processed_at), "MMM dd, yyyy HH:mm")}</p>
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
              <DialogTitle>
                {processAction === "completed" ? "Approve Payout" : "Reject Payout"}
              </DialogTitle>
            </DialogHeader>
            {selectedPayout && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-muted/50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground">User:</span>
                    <span className="font-medium">{selectedPayout.profiles?.full_name}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-muted-foreground">Amount:</span>
                    <span className="font-bold text-primary">${Number(selectedPayout.amount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Payment:</span>
                    <span>{getPaymentDetails(selectedPayout)}</span>
                  </div>
                </div>

                {processAction === "completed" && (
                  <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
                    <p className="text-sm text-accent">
                      ✓ Confirm that you have sent ${Number(selectedPayout.amount).toFixed(2)} to the user's {selectedPayout.payment_method?.toUpperCase()} account before approving.
                    </p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="notes">Admin Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any notes about this payout..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowProcessDialog(false)}>
                Cancel
              </Button>
              <Button 
                variant={processAction === "completed" ? "default" : "destructive"}
                onClick={() => handleProcess(processAction)}
                disabled={isProcessing}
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

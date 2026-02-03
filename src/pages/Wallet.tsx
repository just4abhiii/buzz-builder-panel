import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Wallet as WalletIcon,
  Plus,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Shield,
  Zap,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/hooks/useWallet";
import { useTransactions } from "@/hooks/useTransactions";
import { format } from "date-fns";
import { toast } from "sonner";
import WithdrawDialog from "@/components/wallet/WithdrawDialog";
import InlineDepositCard from "@/components/wallet/InlineDepositCard";
import { useQueryClient } from "@tanstack/react-query";

const Wallet = () => {
  const [txFilter, setTxFilter] = useState<"all" | "deposit" | "withdrawal" | "order">("all");
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions(10);

  useEffect(() => {
    const status = searchParams.get("status");
    if (status === "success") {
      toast.success("Payment successful! Your balance will be updated shortly.");
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    } else if (status === "cancelled") {
      toast.info("Payment was cancelled");
    }
  }, [searchParams, queryClient]);

  const filteredTransactions = transactions?.filter(tx => {
    if (txFilter === "all") return true;
    return tx.type === txFilter;
  });

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
      case "refund":
        return <ArrowDownRight className="h-4 w-4" />;
      case "withdrawal":
        return <ArrowUpRight className="h-4 w-4" />;
      case "order":
        return <CreditCard className="h-4 w-4" />;
      default:
        return <WalletIcon className="h-4 w-4" />;
    }
  };

  const getTransactionStyles = (type: string) => {
    switch (type) {
      case "deposit":
      case "refund":
        return { iconBg: "bg-success/15 text-success", amountClass: "text-success", prefix: "+" };
      case "withdrawal":
      case "order":
        return { iconBg: "bg-destructive/15 text-destructive", amountClass: "text-destructive", prefix: "-" };
      default:
        return { iconBg: "bg-muted text-muted-foreground", amountClass: "text-foreground", prefix: "" };
    }
  };

  const formatTransactionType = (type: string) => {
    switch (type) {
      case "deposit": return "Deposit";
      case "withdrawal": return "Withdrawal";
      case "order": return "Order Payment";
      case "refund": return "Refund";
      default: return type;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Premium Header */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 border border-primary/20">
            <WalletIcon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Wallet</h1>
            <p className="text-sm text-muted-foreground">Manage your funds securely</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - Balance & Stats */}
          <div className="lg:col-span-2 space-y-4">
            {/* Premium Balance Card - Soft Lavender */}
            <Card className="rounded-2xl border-2 border-primary/20 overflow-hidden relative bg-gradient-to-br from-primary/5 via-purple/5 to-primary/10">
              {/* Soft gradient background */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-primary/8 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple/8 rounded-full blur-2xl" />
              
              <CardContent className="relative p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary/20 to-purple/20 border border-primary/20">
                    <WalletIcon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Available Balance</span>
                </div>

                {walletLoading ? (
                  <Skeleton className="h-14 w-48 mb-6" />
                ) : (
                  <p className="text-5xl font-bold text-foreground mb-6 tracking-tight">
                    ${wallet?.balance?.toFixed(2) || "0.00"}
                  </p>
                )}

                <div className="flex gap-3">
                  <WithdrawDialog 
                    availableBalance={wallet?.balance || 0}
                    trigger={
                      <Button 
                        variant="outline"
                        className="flex-1 h-12 border-2 font-semibold text-base hover:bg-destructive/10 hover:border-destructive/50 hover:text-destructive transition-all rounded-full"
                        disabled={!wallet || wallet.balance < 10}
                      >
                        <Minus className="h-4 w-4 mr-2" />
                        Withdraw
                      </Button>
                    }
                  />
                  <Button 
                    className="flex-1 h-12 font-semibold text-base bg-primary hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 rounded-full"
                    onClick={() => document.getElementById('deposit-section')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Funds
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Stats - Soft styling */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="rounded-xl border-2 border-success/20 bg-success/5 hover:border-success/40 transition-colors group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-2 rounded-lg bg-success/15 group-hover:bg-success/20 transition-colors">
                      <TrendingUp className="h-4 w-4 text-success" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">Deposited</span>
                  </div>
                  {walletLoading ? (
                    <Skeleton className="h-7 w-24" />
                  ) : (
                    <p className="text-2xl font-bold text-success">
                      ${wallet?.total_deposited?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-xl border-2 border-pink/20 bg-pink/5 hover:border-pink/40 transition-colors group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-2 rounded-lg bg-pink/15 group-hover:bg-pink/20 transition-colors">
                      <TrendingDown className="h-4 w-4 text-pink" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">Spent</span>
                  </div>
                  {walletLoading ? (
                    <Skeleton className="h-7 w-24" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground">
                      ${wallet?.total_spent?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Trust Indicators - Soft lavender */}
            <div className="flex items-center justify-center gap-6 p-4 rounded-xl bg-primary/5 border border-primary/10">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Shield className="w-3.5 h-3.5 text-success" />
                <span>Secure</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Zap className="w-3.5 h-3.5 text-warning" />
                <span>Instant</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span>24/7</span>
              </div>
            </div>
          </div>

          {/* Right Column - Deposit & Transactions */}
          <div id="deposit-section" className="lg:col-span-3 space-y-6">
            {/* Inline Deposit Card - Full Width */}
            <div className="w-full">
              <InlineDepositCard />
            </div>

            {/* Premium Transactions */}
            <Card className="rounded-2xl border-2 shadow-xl shadow-black/5">
              <CardHeader className="pb-0">
                <CardTitle className="text-xl font-bold mb-4">Transactions</CardTitle>
                <Tabs value={txFilter} onValueChange={(v) => setTxFilter(v as typeof txFilter)}>
                  <TabsList className="w-full grid grid-cols-4 h-11 bg-muted/50 rounded-xl p-1">
                    <TabsTrigger value="all" className="text-sm font-medium rounded-lg data-[state=active]:shadow-md">All</TabsTrigger>
                    <TabsTrigger value="deposit" className="text-sm font-medium rounded-lg data-[state=active]:shadow-md">Deposits</TabsTrigger>
                    <TabsTrigger value="withdrawal" className="text-sm font-medium rounded-lg data-[state=active]:shadow-md">Withdrawals</TabsTrigger>
                    <TabsTrigger value="order" className="text-sm font-medium rounded-lg data-[state=active]:shadow-md">Orders</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              
              <CardContent className="p-0 mt-4">
                {transactionsLoading ? (
                  <div className="p-5 space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-11 w-11 rounded-xl" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-24" />
                        </div>
                        <Skeleton className="h-6 w-20" />
                      </div>
                    ))}
                  </div>
                ) : filteredTransactions && filteredTransactions.length > 0 ? (
                  <div className="divide-y divide-border/50">
                    {filteredTransactions.map((tx) => {
                      const styles = getTransactionStyles(tx.type);
                      return (
                        <div key={tx.id} className="flex items-center gap-4 p-5 hover:bg-muted/20 transition-colors">
                          <div className={cn("p-2.5 rounded-xl", styles.iconBg)}>
                            {getTransactionIcon(tx.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-foreground truncate">
                              {formatTransactionType(tx.type)}
                              {tx.payment_method && <span className="text-muted-foreground font-normal"> • {tx.payment_method}</span>}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {format(new Date(tx.created_at), "MMM dd, h:mm a")}
                            </p>
                          </div>
                          <div className="text-right flex flex-col items-end gap-1">
                            <p className={cn("font-bold text-base", styles.amountClass)}>
                              {styles.prefix}${Math.abs(tx.amount).toFixed(2)}
                            </p>
                            <Badge variant="outline" className={cn("text-[10px] px-2 py-0",
                              tx.status === "completed" ? "bg-success/10 text-success border-success/20" 
                              : tx.status === "pending" ? "bg-warning/10 text-warning border-warning/20"
                              : "bg-destructive/10 text-destructive border-destructive/20"
                            )}>
                              {tx.status}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-16 text-center">
                    <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4">
                      <WalletIcon className="h-10 w-10 text-muted-foreground/50" />
                    </div>
                    <p className="text-base font-medium text-muted-foreground">No transactions yet</p>
                    <p className="text-sm text-muted-foreground/70 mt-1">Add funds to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Wallet;

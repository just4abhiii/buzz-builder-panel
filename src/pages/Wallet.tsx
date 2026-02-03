import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import BinanceDepositDialog from "@/components/wallet/BinanceDepositDialog";
import { useQueryClient } from "@tanstack/react-query";

const quickAmounts = [5, 10, 25, 50, 100];

const Wallet = () => {
  const [amount, setAmount] = useState("");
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
            {/* Premium Balance Card */}
            <Card className="rounded-2xl border-2 overflow-hidden relative">
              {/* Gradient background */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10" />
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl" />
              
              <CardContent className="relative p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary to-purple-600 shadow-lg shadow-primary/25">
                    <WalletIcon className="h-5 w-5 text-white" />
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
                        className="flex-1 h-12 border-2 font-semibold text-base hover:bg-destructive/10 hover:border-destructive/50 hover:text-destructive transition-all"
                        disabled={!wallet || wallet.balance < 10}
                      >
                        <Minus className="h-4 w-4 mr-2" />
                        Withdraw
                      </Button>
                    }
                  />
                  <BinanceDepositDialog
                    trigger={
                      <Button className="flex-1 h-12 font-semibold text-base bg-gradient-to-r from-primary to-purple-600 hover:opacity-90 transition-opacity shadow-lg shadow-primary/25">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Funds
                      </Button>
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Stats */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="rounded-xl border-2 hover:border-success/30 transition-colors group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-2 rounded-lg bg-success/10 group-hover:bg-success/20 transition-colors">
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

              <Card className="rounded-xl border-2 hover:border-pink/30 transition-colors group">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2.5 mb-3">
                    <div className="p-2 rounded-lg bg-pink/10 group-hover:bg-pink/20 transition-colors">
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

            {/* Trust Indicators */}
            <div className="flex items-center justify-center gap-6 p-4 rounded-xl bg-muted/30 border border-border/50">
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
          <div className="lg:col-span-3 space-y-6">
            {/* Premium Add Funds */}
            <Card className="rounded-2xl border-2 shadow-xl shadow-black/5">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl font-bold">Add Funds</CardTitle>
                  <Badge className="bg-success/10 text-success border border-success/20 px-3 py-1">
                    0% Fee
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Amount (USD)</Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-muted-foreground font-medium">$</span>
                    <Input
                      type="number"
                      min="1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="h-14 pl-10 text-2xl font-bold border-2 rounded-xl focus:border-primary/50 transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {quickAmounts.map((value) => (
                    <button
                      key={value}
                      onClick={() => setAmount(value.toString())}
                      className={cn(
                        "px-5 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all",
                        amount === value.toString()
                          ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/25"
                          : "bg-card border-border hover:border-primary/50 hover:bg-primary/5"
                      )}
                    >
                      ${value}
                    </button>
                  ))}
                </div>

                <BinanceDepositDialog
                  trigger={
                    <Button 
                      disabled={!amount || parseFloat(amount) < 1}
                      className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary via-purple-600 to-primary bg-[length:200%_100%] hover:bg-[position:100%_0] transition-all duration-500 rounded-xl shadow-lg shadow-primary/25"
                    >
                      <Plus className="h-5 w-5 mr-2" />
                      Deposit ${amount || "0"} via USDT
                    </Button>
                  }
                  prefilledAmount={amount}
                />
                
                <p className="text-xs text-center text-muted-foreground">
                  Minimum $1 • USDT BEP-20 only
                </p>
              </CardContent>
            </Card>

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

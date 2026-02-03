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
  Shield,
  Zap,
  Clock,
  Sparkles,
  CreditCard,
  ChevronRight,
  Crown,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/hooks/useWallet";
import { useTransactions } from "@/hooks/useTransactions";
import { format } from "date-fns";
import { toast } from "sonner";
import WithdrawDialog from "@/components/wallet/WithdrawDialog";
import BinanceDepositDialog from "@/components/wallet/BinanceDepositDialog";
import { useQueryClient } from "@tanstack/react-query";

const quickAmounts = [5, 10, 25, 50, 100, 250];

const Wallet = () => {
  const [amount, setAmount] = useState("");
  const [txFilter, setTxFilter] = useState<"all" | "deposit" | "withdrawal" | "order">("all");
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions(10);

  // Handle return from payment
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

  const handleQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  const filteredTransactions = transactions?.filter(tx => {
    if (txFilter === "all") return true;
    return tx.type === txFilter;
  });

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <ArrowDownRight className="h-4 w-4" />;
      case "withdrawal":
        return <ArrowUpRight className="h-4 w-4" />;
      case "order":
        return <CreditCard className="h-4 w-4" />;
      case "refund":
        return <ArrowDownRight className="h-4 w-4" />;
      default:
        return <WalletIcon className="h-4 w-4" />;
    }
  };

  const getTransactionStyles = (type: string) => {
    switch (type) {
      case "deposit":
        return {
          iconBg: "bg-success/15 text-success",
          amountClass: "text-success",
          prefix: "+"
        };
      case "withdrawal":
        return {
          iconBg: "bg-destructive/15 text-destructive",
          amountClass: "text-destructive",
          prefix: "-"
        };
      case "order":
        return {
          iconBg: "bg-primary/15 text-primary",
          amountClass: "text-destructive",
          prefix: "-"
        };
      case "refund":
        return {
          iconBg: "bg-warning/15 text-warning",
          amountClass: "text-success",
          prefix: "+"
        };
      default:
        return {
          iconBg: "bg-muted text-muted-foreground",
          amountClass: "text-foreground",
          prefix: ""
        };
    }
  };

  const formatTransactionType = (type: string) => {
    switch (type) {
      case "deposit":
        return "Deposit";
      case "withdrawal":
        return "Withdrawal";
      case "order":
        return "Order Payment";
      case "refund":
        return "Refund";
      default:
        return type;
    }
  };

  return (
    <DashboardLayout>
      <div className="min-h-screen relative overflow-hidden">
        {/* Floating Background Decorative Blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute top-40 right-20 w-96 h-96 rounded-full bg-purple/10 blur-3xl" />
          <div className="absolute bottom-40 left-1/4 w-80 h-80 rounded-full bg-cyan/10 blur-3xl" />
          <div className="absolute bottom-20 right-1/3 w-64 h-64 rounded-full bg-pink/10 blur-3xl" />
        </div>

        <div className="relative z-10 space-y-6">
          {/* Premium Header */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary via-purple to-pink blur-lg opacity-50" />
              <div className="relative p-3 rounded-xl bg-card border border-border">
                <WalletIcon className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground flex items-center gap-2">
                My Wallet
                <Crown className="h-5 w-5 text-warning" />
              </h1>
              <p className="text-sm text-muted-foreground">Manage your funds securely</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left Column - Balance & Stats */}
            <div className="lg:col-span-2 space-y-6">
              {/* Premium Balance Card */}
              <div className="relative group">
                {/* Animated gradient border effect */}
                <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-primary via-purple to-pink opacity-75 blur group-hover:opacity-100" />
                
                <Card className="relative rounded-2xl border-0 overflow-hidden">
                  {/* Inner gradient background */}
                  <div className="absolute inset-0 bg-gradient-to-br from-card via-card to-secondary/50" />
                  
                  {/* Decorative floating orbs */}
                  <div className="absolute top-4 right-4 w-20 h-20 rounded-full bg-primary/20 blur-2xl" />
                  <div className="absolute bottom-4 left-4 w-16 h-16 rounded-full bg-purple/20 blur-2xl" />
                  
                  <CardContent className="relative p-6 sm:p-8">
                    {/* Wallet branding */}
                    <div className="flex items-center gap-2 mb-6">
                      <div className="p-2 rounded-lg bg-gradient-to-r from-primary/20 to-purple/20 border border-primary/20">
                        <Sparkles className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm font-medium text-muted-foreground">Digital Fame Wallet</span>
                      <Badge variant="secondary" className="ml-auto text-xs bg-success/15 text-success border-success/30">
                        Active
                      </Badge>
                    </div>

                    {/* Balance Display */}
                    <div className="space-y-2 mb-8">
                      <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Available Balance</p>
                      {walletLoading ? (
                        <Skeleton className="h-14 w-48" />
                      ) : (
                        <div className="flex items-baseline gap-1">
                          <span className="text-4xl sm:text-5xl font-bold text-foreground">
                            ${wallet?.balance?.toFixed(2) || "0.00"}
                          </span>
                          <span className="text-lg text-muted-foreground">USD</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <WithdrawDialog 
                        availableBalance={wallet?.balance || 0}
                        trigger={
                          <Button 
                            variant="outline"
                            className="flex-1 h-12 border-2 border-border hover:border-primary hover:bg-primary/5 font-semibold"
                            disabled={!wallet || wallet.balance < 10}
                          >
                            <Minus className="h-4 w-4 mr-2" />
                            Withdraw
                          </Button>
                        }
                      />
                      <Button 
                        onClick={() => document.getElementById('deposit-section')?.scrollIntoView({ behavior: 'smooth' })}
                        className="flex-1 h-12 bg-gradient-to-r from-primary to-purple hover:opacity-90 font-semibold"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Funds
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-4">
                {/* Total Deposited */}
                <div className="relative group">
                  <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-success/50 to-cyan/50 opacity-0 group-hover:opacity-50 blur" />
                  <Card className="relative rounded-xl border-2 border-border hover:border-success/30 overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-success to-cyan" />
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-success/15">
                          <TrendingUp className="h-4 w-4 text-success" />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Deposited</span>
                      </div>
                      {walletLoading ? (
                        <Skeleton className="h-7 w-24" />
                      ) : (
                        <p className="text-xl sm:text-2xl font-bold text-foreground">
                          ${wallet?.total_deposited?.toFixed(2) || "0.00"}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Total Spent */}
                <div className="relative group">
                  <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-r from-pink/50 to-orange/50 opacity-0 group-hover:opacity-50 blur" />
                  <Card className="relative rounded-xl border-2 border-border hover:border-pink/30 overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink to-orange" />
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-pink/15">
                          <TrendingDown className="h-4 w-4 text-pink" />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Spent</span>
                      </div>
                      {walletLoading ? (
                        <Skeleton className="h-7 w-24" />
                      ) : (
                        <p className="text-xl sm:text-2xl font-bold text-foreground">
                          ${wallet?.total_spent?.toFixed(2) || "0.00"}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-card border border-border">
                  <Shield className="h-5 w-5 text-success" />
                  <span className="text-xs text-muted-foreground text-center font-medium">Secure</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-card border border-border">
                  <Zap className="h-5 w-5 text-warning" />
                  <span className="text-xs text-muted-foreground text-center font-medium">Instant</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-card border border-border">
                  <Clock className="h-5 w-5 text-primary" />
                  <span className="text-xs text-muted-foreground text-center font-medium">24/7</span>
                </div>
              </div>
            </div>

            {/* Right Column - Deposit Form & Transactions */}
            <div className="lg:col-span-3 space-y-6">
              {/* Add Funds Section */}
              <Card id="deposit-section" className="rounded-xl border-2 border-border overflow-hidden">
                <CardHeader className="pb-4 bg-gradient-to-r from-primary/5 to-purple/5 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/15">
                        <Plus className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold">Add Funds</CardTitle>
                        <p className="text-sm text-muted-foreground">Deposit via USDT (BEP-20)</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-success/15 text-success border-success/30">
                      0% Fee
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6 space-y-6">
                  {/* Step 1: Amount */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                        1
                      </div>
                      <Label className="font-medium">Enter Amount (USD)</Label>
                    </div>
                    
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-semibold text-muted-foreground">$</span>
                      <Input
                        type="number"
                        min="1"
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="h-14 pl-10 text-2xl font-bold border-2 focus:border-primary focus:ring-primary/20"
                      />
                    </div>

                    {/* Quick Amount Chips */}
                    <div className="flex flex-wrap gap-2">
                      {quickAmounts.map((value) => (
                        <button
                          key={value}
                          onClick={() => handleQuickAmount(value)}
                          className={cn(
                            "px-4 py-2 rounded-full text-sm font-semibold border-2",
                            amount === value.toString()
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-card border-border text-foreground hover:border-primary hover:bg-primary/5"
                          )}
                        >
                          ${value}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Step 2: Payment Method */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                        2
                      </div>
                      <Label className="font-medium">Payment Method</Label>
                    </div>

                    <div className="p-4 rounded-xl border-2 border-primary bg-primary/5">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-warning/15">
                          <span className="text-2xl">🔶</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-foreground">USDT (Tether)</p>
                          <p className="text-sm text-muted-foreground">BEP-20 Network (Binance Smart Chain)</p>
                        </div>
                        <Star className="h-5 w-5 text-warning fill-warning" />
                      </div>
                    </div>
                  </div>

                  {/* Deposit Button */}
                  <BinanceDepositDialog
                    trigger={
                      <Button 
                        disabled={!amount || parseFloat(amount) <= 0}
                        className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-purple hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <span className="flex items-center gap-2">
                          Deposit ${amount || "0.00"}
                          <ChevronRight className="h-5 w-5" />
                        </span>
                      </Button>
                    }
                    prefilledAmount={amount}
                  />

                  {/* Trust indicators */}
                  <div className="flex items-center justify-center gap-6 pt-2">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Shield className="h-3 w-3 text-success" />
                      <span>Encrypted</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Zap className="h-3 w-3 text-warning" />
                      <span>Instant Credit</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 text-primary" />
                      <span>24/7 Support</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Transaction History */}
              <Card className="rounded-xl border-2 border-border overflow-hidden">
                <CardHeader className="pb-0 border-b border-border">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                      <Clock className="h-5 w-5 text-primary" />
                      Transaction History
                    </CardTitle>
                  </div>
                  
                  {/* Filter Tabs */}
                  <Tabs value={txFilter} onValueChange={(v) => setTxFilter(v as typeof txFilter)} className="w-full">
                    <TabsList className="w-full grid grid-cols-4 h-10 bg-muted/50">
                      <TabsTrigger value="all" className="text-xs sm:text-sm font-medium">All</TabsTrigger>
                      <TabsTrigger value="deposit" className="text-xs sm:text-sm font-medium">Deposits</TabsTrigger>
                      <TabsTrigger value="withdrawal" className="text-xs sm:text-sm font-medium">Withdrawals</TabsTrigger>
                      <TabsTrigger value="order" className="text-xs sm:text-sm font-medium">Orders</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardHeader>
                
                <CardContent className="p-0">
                  {transactionsLoading ? (
                    <div className="p-6 space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-4">
                          <Skeleton className="h-10 w-10 rounded-lg" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                          <Skeleton className="h-6 w-20" />
                        </div>
                      ))}
                    </div>
                  ) : filteredTransactions && filteredTransactions.length > 0 ? (
                    <div className="divide-y divide-border">
                      {filteredTransactions.map((tx) => {
                        const styles = getTransactionStyles(tx.type);
                        return (
                          <div 
                            key={tx.id} 
                            className="flex items-center gap-4 p-4 hover:bg-muted/30"
                          >
                            <div className={cn("p-2.5 rounded-lg", styles.iconBg)}>
                              {getTransactionIcon(tx.type)}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">
                                {formatTransactionType(tx.type)}
                                {tx.payment_method && (
                                  <span className="text-muted-foreground font-normal"> via {tx.payment_method}</span>
                                )}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {format(new Date(tx.created_at), "MMM dd, yyyy • h:mm a")}
                              </p>
                            </div>
                            
                            <div className="text-right">
                              <p className={cn("font-bold", styles.amountClass)}>
                                {styles.prefix}${Math.abs(tx.amount).toFixed(2)}
                              </p>
                              <Badge 
                                variant="secondary" 
                                className={cn(
                                  "text-xs",
                                  tx.status === "completed" 
                                    ? "bg-success/15 text-success" 
                                    : tx.status === "pending"
                                    ? "bg-warning/15 text-warning"
                                    : "bg-destructive/15 text-destructive"
                                )}
                              >
                                {tx.status}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <div className="p-4 rounded-full bg-muted mb-4">
                        <WalletIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <p className="font-medium text-foreground mb-1">No transactions yet</p>
                      <p className="text-sm text-muted-foreground">
                        Your transaction history will appear here
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Wallet;

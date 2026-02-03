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
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Wallet</h1>
          <p className="text-sm text-muted-foreground">Manage your funds</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - Balance & Stats */}
          <div className="lg:col-span-2 space-y-4">
            {/* Balance Card */}
            <Card className="rounded-xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-purple/5">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-primary/15">
                    <WalletIcon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium text-muted-foreground">Available Balance</span>
                </div>

                {walletLoading ? (
                  <Skeleton className="h-12 w-40 mb-6" />
                ) : (
                  <p className="text-4xl font-bold text-foreground mb-6">
                    ${wallet?.balance?.toFixed(2) || "0.00"}
                  </p>
                )}

                <div className="flex gap-3">
                  <WithdrawDialog 
                    availableBalance={wallet?.balance || 0}
                    trigger={
                      <Button 
                        variant="outline"
                        className="flex-1 h-11 border-2 font-medium"
                        disabled={!wallet || wallet.balance < 10}
                      >
                        <Minus className="h-4 w-4 mr-2" />
                        Withdraw
                      </Button>
                    }
                  />
                  <BinanceDepositDialog
                    trigger={
                      <Button className="flex-1 h-11 font-medium">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Funds
                      </Button>
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <Card className="rounded-xl">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-success" />
                    <span className="text-xs text-muted-foreground">Deposited</span>
                  </div>
                  {walletLoading ? (
                    <Skeleton className="h-6 w-20" />
                  ) : (
                    <p className="text-xl font-bold text-success">
                      ${wallet?.total_deposited?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-xl">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown className="h-4 w-4 text-pink" />
                    <span className="text-xs text-muted-foreground">Spent</span>
                  </div>
                  {walletLoading ? (
                    <Skeleton className="h-6 w-20" />
                  ) : (
                    <p className="text-xl font-bold text-foreground">
                      ${wallet?.total_spent?.toFixed(2) || "0.00"}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Column - Deposit & Transactions */}
          <div className="lg:col-span-3 space-y-6">
            {/* Add Funds */}
            <Card className="rounded-xl">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Add Funds</CardTitle>
                  <Badge variant="secondary" className="bg-success/15 text-success">0% Fee</Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Amount (USD)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-muted-foreground">$</span>
                    <Input
                      type="number"
                      min="1"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="h-12 pl-8 text-xl font-semibold"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {quickAmounts.map((value) => (
                    <button
                      key={value}
                      onClick={() => setAmount(value.toString())}
                      className={cn(
                        "px-4 py-2 rounded-lg text-sm font-medium border",
                        amount === value.toString()
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border hover:border-primary"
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
                      className="w-full h-12 text-base font-semibold"
                    >
                      <Plus className="h-4 w-4 mr-2" />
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

            {/* Transactions */}
            <Card className="rounded-xl">
              <CardHeader className="pb-0">
                <CardTitle className="text-lg mb-3">Transactions</CardTitle>
                <Tabs value={txFilter} onValueChange={(v) => setTxFilter(v as typeof txFilter)}>
                  <TabsList className="w-full grid grid-cols-4 h-9">
                    <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
                    <TabsTrigger value="deposit" className="text-xs">Deposits</TabsTrigger>
                    <TabsTrigger value="withdrawal" className="text-xs">Withdrawals</TabsTrigger>
                    <TabsTrigger value="order" className="text-xs">Orders</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              
              <CardContent className="p-0">
                {transactionsLoading ? (
                  <div className="p-4 space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-9 w-9 rounded-lg" />
                        <div className="flex-1 space-y-1">
                          <Skeleton className="h-4 w-28" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                        <Skeleton className="h-5 w-16" />
                      </div>
                    ))}
                  </div>
                ) : filteredTransactions && filteredTransactions.length > 0 ? (
                  <div className="divide-y divide-border">
                    {filteredTransactions.map((tx) => {
                      const styles = getTransactionStyles(tx.type);
                      return (
                        <div key={tx.id} className="flex items-center gap-3 p-4 hover:bg-muted/30">
                          <div className={cn("p-2 rounded-lg", styles.iconBg)}>
                            {getTransactionIcon(tx.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-foreground truncate">
                              {formatTransactionType(tx.type)}
                              {tx.payment_method && <span className="text-muted-foreground font-normal"> • {tx.payment_method}</span>}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(tx.created_at), "MMM dd, h:mm a")}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={cn("font-semibold", styles.amountClass)}>
                              {styles.prefix}${Math.abs(tx.amount).toFixed(2)}
                            </p>
                            <Badge variant="secondary" className={cn("text-xs",
                              tx.status === "completed" ? "bg-success/15 text-success" 
                              : tx.status === "pending" ? "bg-warning/15 text-warning"
                              : "bg-destructive/15 text-destructive"
                            )}>
                              {tx.status}
                            </Badge>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <WalletIcon className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No transactions yet</p>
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

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/hooks/useWallet";
import { useTransactions } from "@/hooks/useTransactions";
import { format } from "date-fns";

import InlineDepositCard from "@/components/wallet/InlineDepositCard";
import CashfreeDepositCard from "@/components/wallet/CashfreeDepositCard";
import PaymentMethodTabs, { type PaymentMethod } from "@/components/wallet/PaymentMethodTabs";

const Wallet = () => {
  const [txFilter, setTxFilter] = useState<"all" | "deposit" | "withdrawal" | "order">("all");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  
  const { data: wallet, isLoading: walletLoading } = useWallet();
  // No limit - show full transaction history
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions();

  // Only show completed transactions
  const filteredTransactions = transactions?.filter(tx => {
    if (tx.status !== "completed") return false;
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

  // Format amount with proper precision
  const formatAmount = (amount: number) => {
    const absAmount = Math.abs(amount);
    if (absAmount === 0) return "0.00";
    if (absAmount < 0.0000001) return absAmount.toFixed(10);
    if (absAmount < 0.000001) return absAmount.toFixed(8);
    if (absAmount < 0.00001) return absAmount.toFixed(7);
    if (absAmount < 0.0001) return absAmount.toFixed(6);
    if (absAmount < 0.001) return absAmount.toFixed(5);
    if (absAmount < 0.01) return absAmount.toFixed(4);
    if (absAmount < 1) return absAmount.toFixed(3);
    return absAmount.toFixed(2);
  };

  // Extract INR amount from description for UPI deposits
  const extractInrAmount = (description: string | null): number | null => {
    if (!description) return null;
    // Match ₹ followed by numbers (e.g., ₹100, ₹1000)
    const match = description.match(/₹(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : null;
  };

  // Get display amount based on payment method
  // Cashfree/UPI = show INR (₹), Binance/USDT = show USD ($)
  const getDisplayAmount = (tx: typeof filteredTransactions[0]) => {
    const isCashfreeDeposit = tx.payment_method === "cashfree" && tx.type === "deposit";
    
    // For Cashfree/UPI deposits - ALWAYS show INR amount
    if (isCashfreeDeposit) {
      const inrAmount = extractInrAmount(tx.description);
      if (inrAmount) {
        return { amount: inrAmount.toFixed(0), currency: "₹", isInr: true };
      }
    }
    
    // For Binance/USDT deposits and everything else - show USD
    return { amount: formatAmount(tx.amount), currency: "$", isInr: false };
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Payment Method Selection */}
        <div id="deposit-section" className="space-y-4">
          <PaymentMethodTabs value={paymentMethod} onChange={setPaymentMethod} />
          
          {/* Render selected payment method */}
          {paymentMethod === "upi" ? (
            <CashfreeDepositCard />
          ) : (
            <InlineDepositCard />
          )}
        </div>

        {/* Transactions */}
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
                    const displayAmount = getDisplayAmount(tx);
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
                            {styles.prefix}{displayAmount.currency}{displayAmount.amount}
                          </p>
                          <Badge variant="outline" className={cn("text-[10px] px-2 py-0",
                            tx.status === "completed" ? "bg-success/10 text-success border-success/20" 
                            : tx.status === "pending" || tx.status === "processing" ? "bg-warning/10 text-warning border-warning/20"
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
    </DashboardLayout>
  );
};

export default Wallet;

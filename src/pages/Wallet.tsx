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
  Wrench,
} from "lucide-react";
import { Card as InfoCard } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useWallet } from "@/hooks/useWallet";
import { useTransactions } from "@/hooks/useTransactions";
import { format } from "date-fns";

const Wallet = () => {
  const [txFilter, setTxFilter] = useState<"all" | "deposit" | "withdrawal" | "order">("all");
  
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions();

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

  const formatAmount = (amount: number) => Math.abs(amount).toFixed(2);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Add Funds — Under Maintenance */}
        <Card className="rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-50 to-orange-50/50 shadow-xl shadow-amber-500/10">
          <CardContent className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Wrench className="w-8 h-8 text-white" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">Add Funds — Under Maintenance</h2>
              <p className="text-sm text-muted-foreground max-w-md">
                Our payment system is currently under maintenance. To add funds, please contact our support team and we'll credit your wallet manually.
              </p>
            </div>
            <a
              href="/support"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold shadow-lg shadow-amber-500/25 hover:opacity-90 transition-opacity"
            >
              Contact Support
            </a>
          </CardContent>
        </Card>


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
                            {styles.prefix}₹{formatAmount(tx.amount)}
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

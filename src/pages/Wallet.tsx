import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Wallet as WalletIcon,
  Bitcoin,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle,
  Clock,
  XCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/hooks/useWallet";
import { useTransactions } from "@/hooks/useTransactions";
import { format } from "date-fns";
import { toast } from "sonner";
import WithdrawDialog from "@/components/wallet/WithdrawDialog";
import { useBinanceDeposit } from "@/hooks/useBinanceDeposit";
import { useQueryClient } from "@tanstack/react-query";

const paymentMethods = [
  { id: "binance", name: "Binance Pay", icon: <Bitcoin className="w-5 h-5" />, fee: "0%", available: true },
];

const quickAmounts = [10, 25, 50, 100, 250, 500];

const statusIcons = {
  completed: <CheckCircle className="w-4 h-4 text-success" />,
  pending: <Clock className="w-4 h-4 text-warning" />,
  failed: <XCircle className="w-4 h-4 text-destructive" />,
};

const Wallet = () => {
  const [amount, setAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("binance");
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions(10);
  const { isLoading: depositLoading, initiateDeposit } = useBinanceDeposit();

  // Handle return from Binance Pay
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

  const handleAddFunds = async () => {
    if (!amount || parseFloat(amount) < 5) {
      toast.error("Minimum deposit is $5");
      return;
    }
    await initiateDeposit(parseFloat(amount));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            Wallet
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage your funds and view transaction history.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Balance Card - Vibrant Gradient */}
          <div className="lg:col-span-1">
            <div className="rounded-xl sm:rounded-2xl gradient-purple-pink p-4 sm:p-6 text-white shadow-lg relative overflow-hidden">
              {/* Decorative Elements */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6 sm:mb-8">
                  <div className="p-2.5 sm:p-3 rounded-lg sm:rounded-xl bg-white/20 backdrop-blur-sm">
                    <WalletIcon className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium opacity-90">Digital Fame</span>
                </div>
                <p className="text-xs sm:text-sm opacity-80 mb-1">Available Balance</p>
                {walletLoading ? (
                  <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin" />
                ) : (
                  <p className="text-3xl sm:text-4xl font-bold mb-4 sm:mb-6">
                    ${wallet?.balance?.toFixed(2) || "0.00"}
                  </p>
                )}
                <div className="flex gap-2 sm:gap-3">
                  <WithdrawDialog 
                    availableBalance={wallet?.balance || 0}
                    trigger={
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 h-9 text-xs sm:text-sm touch-manipulation"
                        disabled={!wallet || wallet.balance < 10}
                      >
                        <ArrowDownLeft className="w-4 h-4 mr-1" />
                        Withdraw
                      </Button>
                    }
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex-1 bg-white text-purple hover:bg-white/90 border-0 h-9 text-xs sm:text-sm touch-manipulation font-semibold"
                    onClick={handleAddFunds}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Funds
                  </Button>
                </div>
              </div>
            </div>

            {/* Stats - Colorful Cards */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
              <div className="rounded-lg sm:rounded-xl bg-card p-3 sm:p-4 border border-border relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 gradient-success" />
                <p className="text-xs sm:text-sm text-muted-foreground">Total Deposited</p>
                <p className="text-lg sm:text-xl font-semibold text-success">
                  ${wallet?.total_deposited?.toFixed(2) || "0.00"}
                </p>
              </div>
              <div className="rounded-lg sm:rounded-xl bg-card p-3 sm:p-4 border border-border relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 gradient-accent" />
                <p className="text-xs sm:text-sm text-muted-foreground">Total Spent</p>
                <p className="text-lg sm:text-xl font-semibold text-accent">
                  ${wallet?.total_spent?.toFixed(2) || "0.00"}
                </p>
              </div>
            </div>
          </div>

          {/* Add Funds Form */}
          <div className="lg:col-span-2 rounded-lg sm:rounded-xl bg-card p-4 sm:p-6 border border-border shadow-sm">
            <h2 className="text-base sm:text-lg font-semibold text-foreground mb-4 sm:mb-6">
              Add Funds
            </h2>

            <div className="space-y-4 sm:space-y-6">
              {/* Amount Input */}
              <div className="space-y-2">
                <Label htmlFor="amount" className="text-sm">Amount (USD)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-8 text-base sm:text-lg h-11 touch-manipulation"
                  />
                </div>
              </div>

              {/* Quick Amounts */}
              <div className="flex flex-wrap gap-2">
                {quickAmounts.map((qa) => (
                  <Button
                    key={qa}
                    variant={amount === qa.toString() ? "default" : "outline"}
                    size="sm"
                    onClick={() => setAmount(qa.toString())}
                    className="h-9 px-3 text-sm touch-manipulation"
                  >
                    ${qa}
                  </Button>
                ))}
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <Label className="text-sm">Payment Method</Label>
                <div className="grid grid-cols-1 gap-2 sm:gap-3">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={cn(
                        "p-4 sm:p-5 rounded-lg sm:rounded-xl border text-left transition-all touch-manipulation",
                        selectedMethod === method.id
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border hover:border-primary/50 active:scale-[0.98]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
                            {method.icon}
                          </div>
                          <div>
                            <span className="font-medium text-sm sm:text-base text-foreground">
                              {method.name}
                            </span>
                            <p className="text-xs text-muted-foreground">
                              Pay with USDT (BEP20/TRC20)
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-success bg-success/10 px-2 py-1 rounded">
                          {method.fee} Fee
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <Button 
                variant="gradient" 
                size="lg" 
                className="w-full h-11 sm:h-12 touch-manipulation" 
                onClick={handleAddFunds}
                disabled={depositLoading || !amount || parseFloat(amount) < 5}
              >
                {depositLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5 mr-2" />
                    Add ${amount || "0.00"} via Binance Pay
                  </>
                )}
              </Button>
              
              <p className="text-xs text-muted-foreground text-center">
                Minimum deposit: $5 • Instant credit after payment confirmation
              </p>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="rounded-lg sm:rounded-xl bg-card p-4 sm:p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-base sm:text-lg font-semibold text-foreground">
              Transaction History
            </h2>
            <Button variant="ghost" size="sm" className="text-xs sm:text-sm h-8 touch-manipulation">
              View All
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {transactionsLoading ? (
            <div className="flex items-center justify-center py-8 sm:py-12">
              <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin text-primary" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-8 sm:py-12">
              <p className="text-sm text-muted-foreground">No transactions yet.</p>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-3 sm:p-4 rounded-lg bg-secondary/30"
                >
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    <div
                      className={cn(
                        "p-2 rounded-lg shrink-0",
                        tx.type === "deposit" || tx.type === "refund"
                          ? "bg-success/10 text-success"
                          : "bg-primary/10 text-primary"
                      )}
                    >
                      {tx.type === "deposit" || tx.type === "refund" ? (
                        <ArrowDownLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm sm:text-base text-foreground capitalize truncate">
                        {tx.type} {tx.payment_method && `via ${tx.payment_method}`}
                      </p>
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {format(new Date(tx.created_at), "MMM dd, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <div className="text-right">
                      <p
                        className={cn(
                          "font-semibold text-sm sm:text-base",
                          tx.amount > 0 ? "text-success" : "text-foreground"
                        )}
                      >
                        {tx.amount > 0 ? "+" : ""}${Math.abs(Number(tx.amount)).toFixed(2)}
                      </p>
                      <div className="flex items-center justify-end gap-1 text-[10px] sm:text-xs text-muted-foreground">
                        {statusIcons[tx.status as keyof typeof statusIcons]}
                        <span className="capitalize hidden xs:inline">{tx.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Wallet;

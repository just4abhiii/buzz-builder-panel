import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import {
  Wallet as WalletIcon,
  CreditCard,
  Bitcoin,
  Smartphone,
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

const paymentMethods = [
  { id: "stripe", name: "Credit Card", icon: <CreditCard className="w-5 h-5" />, fee: "2.9%" },
  { id: "paypal", name: "PayPal", icon: <CreditCard className="w-5 h-5" />, fee: "3.5%" },
  { id: "crypto", name: "Crypto", icon: <Bitcoin className="w-5 h-5" />, fee: "0%" },
  { id: "upi", name: "UPI", icon: <Smartphone className="w-5 h-5" />, fee: "0%" },
];

const quickAmounts = [10, 25, 50, 100, 250, 500];

const statusIcons = {
  completed: <CheckCircle className="w-4 h-4 text-success" />,
  pending: <Clock className="w-4 h-4 text-warning" />,
  failed: <XCircle className="w-4 h-4 text-destructive" />,
};

const Wallet = () => {
  const [amount, setAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("stripe");
  
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions = [], isLoading: transactionsLoading } = useTransactions(10);

  const handleAddFunds = () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    toast.info("Payment integration coming soon! For now, contact support to add funds.");
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Wallet
          </h1>
          <p className="text-muted-foreground">
            Manage your funds and view transaction history.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Balance Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1"
          >
            <div className="rounded-2xl bg-gradient-to-br from-primary to-accent p-6 text-primary-foreground shadow-xl">
              <div className="flex items-center justify-between mb-8">
                <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm">
                  <WalletIcon className="w-6 h-6" />
                </div>
                <span className="text-sm font-medium opacity-80">SMM Pro</span>
              </div>
              <p className="text-sm opacity-80 mb-1">Available Balance</p>
              {walletLoading ? (
                <Loader2 className="w-8 h-8 animate-spin" />
              ) : (
                <p className="text-4xl font-display font-bold mb-6">
                  ${wallet?.balance?.toFixed(2) || "0.00"}
                </p>
              )}
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0"
                >
                  <ArrowDownLeft className="w-4 h-4 mr-1" />
                  Withdraw
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1 bg-white text-primary hover:bg-white/90 border-0"
                  onClick={handleAddFunds}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Funds
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="rounded-xl bg-card p-4 border border-border">
                <p className="text-sm text-muted-foreground">Total Deposited</p>
                <p className="text-xl font-semibold text-foreground">
                  ${wallet?.total_deposited?.toFixed(2) || "0.00"}
                </p>
              </div>
              <div className="rounded-xl bg-card p-4 border border-border">
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-xl font-semibold text-foreground">
                  ${wallet?.total_spent?.toFixed(2) || "0.00"}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Add Funds Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 rounded-xl bg-card p-6 border border-border shadow-md"
          >
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Add Funds
            </h2>

            <div className="space-y-6">
              {/* Amount Input */}
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (USD)</Label>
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
                    className="pl-8 text-lg"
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
                  >
                    ${qa}
                  </Button>
                ))}
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={cn(
                        "p-4 rounded-xl border text-left transition-all",
                        selectedMethod === method.id
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        {method.icon}
                        <span className="font-medium text-sm text-foreground">
                          {method.name}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Fee: {method.fee}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <Button variant="gradient" size="lg" className="w-full" onClick={handleAddFunds}>
                <Plus className="w-5 h-5 mr-2" />
                Add ${amount || "0.00"} to Wallet
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Transaction History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl bg-card p-6 border border-border shadow-md"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">
              Transaction History
            </h2>
            <Button variant="ghost" size="sm">
              View All
              <ArrowUpRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          {transactionsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No transactions yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "p-2 rounded-lg",
                        tx.type === "deposit" || tx.type === "refund"
                          ? "bg-success/10 text-success"
                          : "bg-primary/10 text-primary"
                      )}
                    >
                      {tx.type === "deposit" || tx.type === "refund" ? (
                        <ArrowDownLeft className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-foreground capitalize">
                        {tx.type} {tx.payment_method && `via ${tx.payment_method}`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(tx.created_at), "MMM dd, yyyy HH:mm")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p
                        className={cn(
                          "font-semibold",
                          tx.amount > 0 ? "text-success" : "text-foreground"
                        )}
                      >
                        {tx.amount > 0 ? "+" : ""}${Math.abs(Number(tx.amount)).toFixed(2)}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        {statusIcons[tx.status as keyof typeof statusIcons]}
                        <span className="capitalize">{tx.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Wallet;

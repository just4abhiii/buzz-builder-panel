import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, QrCode, CheckCircle2, Copy, ExternalLink, Wallet, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import binanceQR from "@/assets/binance-qr.jpeg";
import usdtBep20QR from "@/assets/usdt-bep20-qr.png";

// Payment details
const BINANCE_PAY_ID = "204aborux";
const USDT_BEP20_ADDRESS = "0xA07b34C582F31e70110C59faD70C0395a5BD339f";

interface BinanceDepositDialogProps {
  trigger: React.ReactNode;
  prefilledAmount?: string;
}

export default function BinanceDepositDialog({ trigger, prefilledAmount }: BinanceDepositDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"info" | "verify">("info");
  const [paymentMethod, setPaymentMethod] = useState<"binance" | "usdt">("binance");
  const [txId, setTxId] = useState("");
  const [amount, setAmount] = useState(prefilledAmount || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(`${label} copied!`);
    setTimeout(() => setCopied(false), 2000);
  };

  // USDT BEP20 - Automatic verification via BSCScan
  const handleUsdtVerification = async () => {
    if (!txId.trim()) {
      toast.error("Please enter Transaction Hash");
      return;
    }
    if (!user) {
      toast.error("Please login to continue");
      return;
    }

    const cleanTxHash = txId.trim();
    if (!/^0x[a-f0-9]{64}$/i.test(cleanTxHash)) {
      toast.error("Invalid transaction hash format. It should start with 0x followed by 64 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-usdt-deposit", {
        body: { txHash: cleanTxHash },
      });

      if (error) {
        console.error("Edge function error:", error);
        toast.error("Verification failed. Please try again.");
        return;
      }

      if (!data.success) {
        toast.error(data.error || "Verification failed");
        return;
      }

      toast.success(data.message || `$${data.amount?.toFixed(2)} added to your wallet!`);
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error verifying USDT deposit:", error);
      toast.error("Failed to verify deposit");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Binance Pay - Manual submission (instant credit)
  const handleBinanceVerification = async () => {
    if (!txId.trim()) {
      toast.error("Please enter Order ID");
      return;
    }
    if (!amount || parseFloat(amount) < 5) {
      toast.error("Minimum deposit amount is $5");
      return;
    }
    if (!user) {
      toast.error("Please login to continue");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("balance, total_deposited")
        .eq("user_id", user.id)
        .single();

      if (walletError) throw walletError;

      const depositAmount = parseFloat(amount);
      const newBalance = (wallet?.balance || 0) + depositAmount;
      const newTotalDeposited = (wallet?.total_deposited || 0) + depositAmount;

      const { error: updateWalletError } = await supabase
        .from("wallets")
        .update({
          balance: newBalance,
          total_deposited: newTotalDeposited,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);

      if (updateWalletError) throw updateWalletError;

      const { error: txError } = await supabase.from("transactions").insert({
        user_id: user.id,
        type: "deposit",
        amount: depositAmount,
        balance_after: newBalance,
        payment_method: "binance_pay",
        payment_reference: txId.trim(),
        status: "completed",
        description: `Binance Pay deposit - Order: ${txId.trim()}`,
      });

      if (txError) throw txError;

      toast.success(`$${depositAmount.toFixed(2)} added to your wallet!`);
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Error submitting deposit:", error);
      toast.error("Failed to process deposit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitVerification = () => {
    if (paymentMethod === "usdt") {
      handleUsdtVerification();
    } else {
      handleBinanceVerification();
    }
  };

  const resetForm = () => {
    setStep("info");
    setTxId("");
    if (!prefilledAmount) setAmount("");
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) resetForm();
  };

  const quickAmounts = [10, 25, 50, 100];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Deposit Funds
          </DialogTitle>
          <DialogDescription>
            {step === "info" 
              ? "Choose your preferred payment method"
              : "Enter transaction details to verify"
            }
          </DialogDescription>
        </DialogHeader>

        {step === "info" ? (
          <div className="space-y-4">
            <Tabs value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as "binance" | "usdt")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="binance" className="text-xs sm:text-sm">
                  <QrCode className="w-4 h-4 mr-1.5" />
                  Binance Pay
                </TabsTrigger>
                <TabsTrigger value="usdt" className="text-xs sm:text-sm">
                  <Wallet className="w-4 h-4 mr-1.5" />
                  USDT BEP20
                </TabsTrigger>
              </TabsList>

              <TabsContent value="binance" className="space-y-4 mt-4">
                {/* Binance Pay QR */}
                <div className="flex flex-col items-center p-4 bg-white rounded-xl">
                  <img 
                    src={binanceQR} 
                    alt="Binance Pay QR" 
                    className="w-40 h-40 rounded-lg object-cover"
                  />
                  <p className="mt-2 text-xs text-gray-500">Scan with Binance App</p>
                </div>

                {/* Pay ID */}
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Or use Pay ID</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 p-3 bg-secondary rounded-lg font-mono text-sm truncate">
                      {BINANCE_PAY_ID}
                    </div>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => handleCopy(BINANCE_PAY_ID, "Pay ID")}
                    >
                      {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="usdt" className="space-y-4 mt-4">
                {/* Auto-verification badge */}
                <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded-lg border border-green-500/20">
                  <ShieldCheck className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                    Automatic Verification via Blockchain
                  </span>
                </div>

                {/* USDT BEP20 QR */}
                <div className="flex flex-col items-center p-4 bg-white rounded-xl">
                  <img 
                    src={usdtBep20QR} 
                    alt="USDT BEP20 QR" 
                    className="w-40 h-40 rounded-lg object-contain"
                  />
                  <p className="mt-2 text-xs text-gray-500">BNB Smart Chain (BEP20)</p>
                </div>

                {/* Wallet Address */}
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Wallet Address</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 p-3 bg-secondary rounded-lg font-mono text-xs break-all">
                      {USDT_BEP20_ADDRESS}
                    </div>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => handleCopy(USDT_BEP20_ADDRESS, "Address")}
                    >
                      {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-destructive font-medium">
                    ⚠️ Only send USDT on BNB Smart Chain. Other assets will be lost!
                  </p>
                </div>
              </TabsContent>
            </Tabs>

            {/* Quick Amounts - Only for Binance Pay */}
            {paymentMethod === "binance" && (
              <>
                <div className="space-y-2">
                  <Label className="text-sm text-muted-foreground">Quick Select</Label>
                  <div className="grid grid-cols-4 gap-2">
                    {quickAmounts.map((amt) => (
                      <Button
                        key={amt}
                        variant={amount === amt.toString() ? "default" : "outline"}
                        size="sm"
                        onClick={() => setAmount(amt.toString())}
                      >
                        ${amt}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Amount - Only for Binance Pay */}
                <div className="space-y-2">
                  <Label htmlFor="deposit-amount">Amount (USDT)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input
                      id="deposit-amount"
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="pl-8"
                      min="5"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Minimum: $5</p>
                </div>
              </>
            )}

            {/* Instructions */}
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-sm font-medium text-primary mb-1">Instructions:</p>
              <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                {paymentMethod === "binance" ? (
                  <>
                    <li>Open Binance App → Pay → Send</li>
                    <li>Scan QR or enter Pay ID</li>
                    <li>Send the exact amount</li>
                    <li>Note the Order ID after payment</li>
                  </>
                ) : (
                  <>
                    <li>Copy the wallet address above</li>
                    <li>Send USDT via BNB Smart Chain (BEP20)</li>
                    <li>Wait for blockchain confirmation (~15 seconds)</li>
                    <li>Copy the Transaction Hash from your wallet</li>
                    <li>Amount will be auto-detected from blockchain</li>
                  </>
                )}
              </ol>
            </div>

            <Button 
              className="w-full" 
              onClick={() => setStep("verify")}
              disabled={paymentMethod === "binance" && (!amount || parseFloat(amount) < 5)}
            >
              I've Made the Payment
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Auto-verification badge for USDT */}
            {paymentMethod === "usdt" && (
              <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded-lg border border-green-500/20">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                  Amount will be auto-detected from blockchain
                </span>
              </div>
            )}

            {/* Transaction ID Input */}
            <div className="space-y-2">
              <Label htmlFor="tx-id">
                {paymentMethod === "binance" ? "Binance Order ID" : "Transaction Hash"}
              </Label>
              <Input
                id="tx-id"
                placeholder={paymentMethod === "binance" ? "Enter Order ID" : "0x..."}
                value={txId}
                onChange={(e) => setTxId(e.target.value)}
                className={paymentMethod === "usdt" ? "font-mono text-sm" : ""}
              />
              <p className="text-xs text-muted-foreground">
                {paymentMethod === "binance" 
                  ? "Find in Binance Pay → Transaction History"
                  : "Find in your wallet's transaction history or BSCScan"
                }
              </p>
            </div>

            {/* Amount - Only for Binance Pay */}
            {paymentMethod === "binance" && (
              <div className="space-y-2">
                <Label htmlFor="confirm-amount">Amount Sent (USDT)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    id="confirm-amount"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="pl-8"
                    min="5"
                  />
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setStep("info")}
                disabled={isSubmitting}
              >
                Back
              </Button>
              <Button 
                className="flex-1"
                onClick={handleSubmitVerification}
                disabled={isSubmitting || !txId.trim() || (paymentMethod === "binance" && !amount)}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {paymentMethod === "usdt" ? "Verifying..." : "Processing..."}
                  </>
                ) : (
                  <>
                    {paymentMethod === "usdt" ? (
                      <>
                        <ShieldCheck className="w-4 h-4 mr-2" />
                        Verify & Add Balance
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Add Balance
                      </>
                    )}
                  </>
                )}
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              {paymentMethod === "usdt" 
                ? "Transaction will be verified on the blockchain"
                : "Balance will be added instantly"
              }
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

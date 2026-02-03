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
import { Loader2, QrCode, CheckCircle2, Copy, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import binanceQR from "@/assets/binance-qr.jpeg";

// Admin's Binance Pay ID
const BINANCE_PAY_ID = "204aborux";

interface BinanceDepositDialogProps {
  trigger: React.ReactNode;
  prefilledAmount?: string;
}

export default function BinanceDepositDialog({ trigger, prefilledAmount }: BinanceDepositDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"info" | "verify">("info");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState(prefilledAmount || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const handleCopyId = () => {
    navigator.clipboard.writeText(BINANCE_PAY_ID);
    setCopied(true);
    toast.success("Binance Pay ID copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitVerification = async () => {
    if (!orderId.trim()) {
      toast.error("Please enter the Order ID from Binance");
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
      // Get current wallet balance
      const { data: wallet, error: walletError } = await supabase
        .from("wallets")
        .select("balance, total_deposited")
        .eq("user_id", user.id)
        .single();

      if (walletError) throw walletError;

      const depositAmount = parseFloat(amount);
      const newBalance = (wallet?.balance || 0) + depositAmount;
      const newTotalDeposited = (wallet?.total_deposited || 0) + depositAmount;

      // Update wallet balance
      const { error: updateWalletError } = await supabase
        .from("wallets")
        .update({
          balance: newBalance,
          total_deposited: newTotalDeposited,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id);

      if (updateWalletError) throw updateWalletError;

      // Create completed transaction record
      const { error: txError } = await supabase.from("transactions").insert({
        user_id: user.id,
        type: "deposit",
        amount: depositAmount,
        balance_after: newBalance,
        payment_method: "binance_tid",
        payment_reference: orderId.trim(),
        status: "completed",
        description: `Binance Pay deposit - Order: ${orderId.trim()}`,
      });

      if (txError) throw txError;

      toast.success(`$${depositAmount.toFixed(2)} added to your wallet!`);
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setOpen(false);
      setStep("info");
      setOrderId("");
      setAmount("");
    } catch (error) {
      console.error("Error submitting deposit:", error);
      toast.error("Failed to submit deposit request");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) {
      setStep("info");
      setOrderId("");
      if (!prefilledAmount) setAmount("");
    }
  };

  const quickAmounts = [10, 25, 50, 100];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-primary" />
            Binance Pay Deposit
          </DialogTitle>
          <DialogDescription>
            {step === "info" 
              ? "Scan the QR code or use Pay ID to send USDT"
              : "Enter the transaction details for verification"
            }
          </DialogDescription>
        </DialogHeader>

        {step === "info" ? (
          <div className="space-y-4">
            {/* QR Code */}
            <div className="flex flex-col items-center p-4 bg-white rounded-xl">
              <img 
                src={binanceQR} 
                alt="Binance Pay QR Code" 
                className="w-48 h-48 rounded-lg object-cover"
              />
              <p className="mt-2 text-xs text-gray-500">Scan with Binance App</p>
            </div>

            {/* Pay ID */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Or use Binance Pay ID</Label>
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-secondary rounded-lg font-mono text-sm">
                  {BINANCE_PAY_ID}
                </div>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={handleCopyId}
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Quick Amount Buttons */}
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

            {/* Amount */}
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

            {/* Instructions */}
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-sm font-medium text-primary mb-1">Instructions:</p>
              <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Open Binance App → Pay → Send</li>
                <li>Scan QR or enter Pay ID: <strong>{BINANCE_PAY_ID}</strong></li>
                <li>Enter amount in USDT and complete payment</li>
                <li>Note down the Order ID after payment</li>
              </ol>
            </div>

            <Button 
              className="w-full" 
              onClick={() => setStep("verify")}
              disabled={!amount || parseFloat(amount) < 5}
            >
              I've Made the Payment
              <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Order ID Input */}
            <div className="space-y-2">
              <Label htmlFor="order-id">Binance Order ID</Label>
              <Input
                id="order-id"
                placeholder="Enter Order ID from Binance"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Find this in Binance Pay → Transaction History
              </p>
            </div>

            {/* Amount Confirmation */}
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

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setStep("info")}
              >
                Back
              </Button>
              <Button 
                className="flex-1"
                onClick={handleSubmitVerification}
                disabled={isSubmitting || !orderId.trim() || !amount}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Add Balance
                  </>
                )}
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              Balance will be added instantly after verification
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

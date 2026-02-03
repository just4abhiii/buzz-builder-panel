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
import { Loader2, CheckCircle2, Copy, Wallet, ShieldCheck, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import usdtBep20QR from "@/assets/usdt-bep20-qr.png";

const USDT_BEP20_ADDRESS = "0xA07b34C582F31e70110C59faD70C0395a5BD339f";

interface BinanceDepositDialogProps {
  trigger: React.ReactNode;
  prefilledAmount?: string;
}

export default function BinanceDepositDialog({ trigger }: BinanceDepositDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"payment" | "verify">("payment");
  const [txHash, setTxHash] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const handleCopy = () => {
    navigator.clipboard.writeText(USDT_BEP20_ADDRESS);
    setCopied(true);
    toast.success("Address copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerification = async () => {
    if (!txHash.trim()) {
      toast.error("Please enter Transaction Hash");
      return;
    }
    if (!user) {
      toast.error("Please login to continue");
      return;
    }

    const cleanTxHash = txHash.trim();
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

  const resetForm = () => {
    setStep("payment");
    setTxHash("");
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen) resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Deposit USDT (BEP20)
          </DialogTitle>
          <DialogDescription>
            {step === "payment" 
              ? "Send USDT to the address below via BNB Smart Chain"
              : "Enter your transaction hash to verify"
            }
          </DialogDescription>
        </DialogHeader>

        {step === "payment" ? (
          <div className="space-y-4">
            {/* Auto-verification badge */}
            <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded-lg border border-green-500/20">
              <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                Automatic Verification • Amount Auto-Detected
              </span>
            </div>

            {/* QR Code */}
            <div className="flex flex-col items-center p-4 bg-white rounded-xl border">
              <img 
                src={usdtBep20QR} 
                alt="USDT BEP20 QR" 
                className="w-44 h-44 rounded-lg object-contain"
              />
              <div className="mt-2 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-medium">
                BNB Smart Chain (BEP20)
              </div>
            </div>

            {/* Wallet Address */}
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">Wallet Address</Label>
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-secondary rounded-lg font-mono text-xs break-all select-all">
                  {USDT_BEP20_ADDRESS}
                </div>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={handleCopy}
                  className="flex-shrink-0"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Warning */}
            <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/20">
              <p className="text-xs text-destructive font-medium">
                ⚠️ Only send USDT on BNB Smart Chain (BEP20). Other networks or tokens will be lost forever!
              </p>
            </div>

            {/* Instructions */}
            <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
              <p className="text-sm font-medium text-primary mb-2">How it works:</p>
              <ol className="text-xs text-muted-foreground space-y-1.5 list-decimal list-inside">
                <li>Copy the wallet address above</li>
                <li>Send USDT (minimum $1) via BNB Smart Chain</li>
                <li>Wait for blockchain confirmation (~15 sec)</li>
                <li>Click below and paste your Transaction Hash</li>
                <li>Amount will be auto-detected & credited instantly</li>
              </ol>
            </div>

            <Button 
              className="w-full" 
              onClick={() => setStep("verify")}
            >
              I've Made the Payment
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Auto-verification badge */}
            <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded-lg border border-green-500/20">
              <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
              <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                Amount will be automatically detected from blockchain
              </span>
            </div>

            {/* Transaction Hash Input */}
            <div className="space-y-2">
              <Label htmlFor="tx-hash">Transaction Hash</Label>
              <Input
                id="tx-hash"
                placeholder="0x..."
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                className="font-mono text-sm"
              />
              <p className="text-xs text-muted-foreground">
                Find in your wallet's transaction history or on BSCScan
              </p>
            </div>

            {/* Example format */}
            <div className="p-2 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground">
                <span className="font-medium">Format:</span> 0x followed by 64 characters
              </p>
              <p className="text-xs font-mono text-muted-foreground/70 mt-1 break-all">
                e.g. 0x1234abcd...5678efgh
              </p>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setStep("payment")}
                disabled={isSubmitting}
              >
                Back
              </Button>
              <Button 
                className="flex-1"
                onClick={handleVerification}
                disabled={isSubmitting || !txHash.trim()}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 mr-2" />
                    Verify & Credit
                  </>
                )}
              </Button>
            </div>

            <p className="text-xs text-center text-muted-foreground">
              Transaction will be verified on the blockchain. Minimum deposit: $1
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

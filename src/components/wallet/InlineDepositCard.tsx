import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle2, Copy, ShieldCheck, Wallet, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import usdtBep20QR from "@/assets/usdt-bep20-qr.png";

const USDT_BEP20_ADDRESS = "0xA07b34C582F31e70110C59faD70C0395a5BD339f";

export default function InlineDepositCard() {
  const [amount, setAmount] = useState("");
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
    const parsedAmount = parseFloat(amount);
    
    if (!parsedAmount || parsedAmount < 1) {
      toast.error("Enter amount you paid (minimum $1)");
      return;
    }
    
    if (!txHash.trim()) {
      toast.error("Enter your Transaction Hash");
      return;
    }
    
    if (!user) {
      toast.error("Please login to continue");
      return;
    }

    const cleanTxHash = txHash.trim();
    if (!/^0x[a-f0-9]{64}$/i.test(cleanTxHash)) {
      toast.error("Invalid transaction hash. It should start with 0x followed by 64 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("verify-usdt-deposit", {
        body: { txHash: cleanTxHash, claimedAmount: parsedAmount },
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
      
      // Reset form
      setAmount("");
      setTxHash("");
    } catch (error) {
      console.error("Error verifying USDT deposit:", error);
      toast.error("Failed to verify deposit");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="rounded-2xl border-2 border-primary/20 shadow-xl bg-gradient-to-br from-primary/5 to-card">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/15">
              <Wallet className="w-5 h-5 text-primary" />
            </div>
            Add Funds
          </CardTitle>
          <Badge className="bg-success/15 text-success border border-success/20 px-3 py-1 rounded-full">
            0% Fee
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-5">
        {/* QR Code & Address - Soft lavender */}
        <div className="flex flex-col sm:flex-row gap-4 items-center p-4 bg-gradient-to-br from-primary/8 via-primary/5 to-transparent rounded-xl border border-primary/15">
          <div className="flex-shrink-0 p-2 bg-white rounded-xl shadow-sm">
            <img 
              src={usdtBep20QR} 
              alt="USDT BEP20 QR" 
              className="w-28 h-28 rounded-lg object-contain"
            />
          </div>
          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 rounded-full text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              BNB Smart Chain (BEP20)
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 p-2.5 bg-background rounded-lg text-xs font-mono break-all border select-all">
                {USDT_BEP20_ADDRESS}
              </code>
              <Button 
                variant="outline" 
                size="icon"
                onClick={handleCopy}
                className="flex-shrink-0 h-9 w-9"
              >
                {copied ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Instructions - Soft styling */}
        <div className="p-3 bg-primary/8 rounded-xl border border-primary/15">
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Scan QR or copy address above</li>
            <li>Send USDT (min $1) via <strong className="text-foreground">BNB Smart Chain only</strong></li>
            <li>Enter the exact amount you sent below</li>
            <li>Paste your Transaction Hash & click Verify</li>
          </ol>
        </div>

        {/* Warning */}
        <div className="flex items-start gap-2 p-2.5 bg-destructive/10 rounded-lg border border-destructive/20">
          <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
          <p className="text-xs text-destructive font-medium">
            Only send USDT on BNB Smart Chain (BEP20). Other networks will be lost!
          </p>
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Amount You Paid (USD)</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-muted-foreground font-medium">$</span>
            <Input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter exact amount"
              className="h-12 pl-8 text-lg font-semibold border-2 rounded-xl"
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Transaction Hash Input */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Transaction Hash</Label>
          <Input
            placeholder="0x..."
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            className="h-12 font-mono text-sm border-2 rounded-xl"
            disabled={isSubmitting}
          />
          <p className="text-xs text-muted-foreground">
            Find in your wallet app or on BSCScan after sending
          </p>
        </div>

        {/* Verify Button - Clean primary */}
        <Button 
          className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 transition-all rounded-full shadow-lg shadow-primary/20"
          onClick={handleVerification}
          disabled={isSubmitting || !amount || parseFloat(amount) < 1 || !txHash.trim()}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying on Blockchain...
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 mr-2" />
              Verify & Add Funds
            </>
          )}
        </Button>
        
        {/* Auto verification badge */}
        <div className="flex items-center justify-center gap-2 p-2 bg-success/10 rounded-full border border-success/15">
          <ShieldCheck className="w-3.5 h-3.5 text-success" />
          <span className="text-xs text-success font-medium">
            Amount auto-verified from blockchain • Mismatch = No credit
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

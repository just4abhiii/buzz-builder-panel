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
import usdtQR from "@/assets/usdt-qr-new.jpeg";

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

  const steps = [
    { num: 1, text: "Scan QR or copy address above" },
    { num: 2, text: "Send USDT (min $1) via BNB Smart Chain only" },
    { num: 3, text: "Enter the exact amount you sent below" },
    { num: 4, text: "Paste Transaction Hash & click Verify" },
  ];

  return (
    <Card className="rounded-2xl border border-border shadow-sm bg-card">
      <CardHeader className="pb-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Wallet className="w-4 h-4 text-primary" />
            </div>
            <CardTitle className="text-lg font-bold">Add Funds</CardTitle>
          </div>
          <Badge className="bg-success/10 text-success border-0 px-3 py-1 text-xs font-semibold">
            0% Fee
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="p-5 space-y-5">
        {/* Header with USDT and Network Badge */}
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold text-foreground">USDT</span>
          <Badge variant="outline" className="bg-muted/50 text-muted-foreground border-border font-medium">
            BNB Smart Chain
          </Badge>
        </div>

        {/* Address with Copy */}
        <div className="flex items-center gap-2">
          <code className="flex-1 p-3 bg-muted/50 rounded-lg text-xs font-mono break-all text-muted-foreground select-all">
            {USDT_BEP20_ADDRESS}
          </code>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleCopy}
            className="flex-shrink-0 h-10 w-10 rounded-lg"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>

        {/* Big QR Code - Centered */}
        <div className="flex justify-center py-4">
          <div className="p-4 bg-white rounded-xl border border-border shadow-sm">
            <img 
              src={usdtQR} 
              alt="USDT BEP20 QR Code" 
              className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
            />
          </div>
        </div>

        {/* Warning */}
        <div className="text-center text-sm text-muted-foreground">
          Only send <span className="font-semibold text-foreground">BNB Smart Chain</span> network assets to this address. Other assets will be lost forever.
        </div>

        {/* Numbered Instructions */}
        <div className="space-y-2 p-4 bg-muted/30 rounded-xl border border-border">
          <h4 className="font-semibold text-sm text-foreground mb-3">Instructions</h4>
          {steps.map((step) => (
            <div key={step.num} className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 rounded-md bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                {step.num}
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>

        {/* Amount Input */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-foreground">AMOUNT</Label>
          <Input
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter the amount"
            className="h-12 text-base border-border rounded-lg bg-background"
            disabled={isSubmitting}
          />
        </div>

        {/* Transaction Hash Input */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-foreground">TRANSACTION ID</Label>
          <Input
            placeholder="TXXXXXXXXXXX"
            value={txHash}
            onChange={(e) => setTxHash(e.target.value)}
            className="h-12 font-mono text-sm border-border rounded-lg bg-background"
            disabled={isSubmitting}
          />
        </div>

        {/* Verify Button */}
        <Button 
          className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90 transition-all rounded-xl shadow-lg shadow-primary/20"
          onClick={handleVerification}
          disabled={isSubmitting || !amount || parseFloat(amount) < 1 || !txHash.trim()}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4 mr-2" />
              Verify & Add Funds
            </>
          )}
        </Button>
        
        {/* Auto verification notice */}
        <div className="flex items-center justify-center gap-2 p-3 bg-success/5 rounded-xl border border-success/15">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span className="text-xs text-success font-medium">
            Amount auto-verified from blockchain • Mismatch = No credit
          </span>
        </div>

        {/* Support notice */}
        <div className="text-center pt-2">
          <p className="text-sm font-semibold text-foreground mb-1">Payment Not Added?</p>
          <p className="text-xs text-muted-foreground">
            Reach out to us — our support team is available 24×7<br />to help you resolve any problem quickly.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CheckCircle2, Copy, ShieldCheck, Wallet } from "lucide-react";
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
    <Card className="rounded-2xl border border-border shadow-sm bg-card overflow-hidden">
      <CardContent className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold text-primary">USDT</span>
          <Badge variant="outline" className="bg-muted/50 text-muted-foreground border-border font-medium px-3 py-1">
            BNB Smart Chain
          </Badge>
        </div>

        {/* Address with Copy - More Prominent */}
        <div className="flex items-center gap-3 p-2 bg-muted/40 rounded-xl border-2 border-border">
          <code className="flex-1 px-4 py-3 text-base font-mono text-foreground break-all select-all">
            {USDT_BEP20_ADDRESS}
          </code>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleCopy}
            className="flex-shrink-0 h-12 w-12 rounded-xl border-2 hover:bg-primary/10 hover:border-primary"
          >
            {copied ? <CheckCircle2 className="w-5 h-5 text-success" /> : <Copy className="w-5 h-5" />}
          </Button>
        </div>

        {/* Centered QR Card - Bigger */}
        <div className="flex justify-center py-8">
          <div className="bg-card rounded-2xl border-2 border-border shadow-xl p-8">
            {/* QR Card Header */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">USDT</p>
                <p className="text-sm text-muted-foreground">BNB Smart Chain</p>
              </div>
            </div>

            {/* Address in card */}
            <p className="text-xs font-mono text-muted-foreground text-center mb-6 break-all px-4 max-w-[280px]">
              {USDT_BEP20_ADDRESS}
            </p>

            {/* QR Code - Bigger */}
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-white rounded-2xl shadow-inner">
                <img 
                  src={usdtQR} 
                  alt="USDT BEP20 QR Code" 
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
                />
              </div>
            </div>

            {/* QR Card Footer */}
            <p className="text-xs text-center text-muted-foreground max-w-[280px] mx-auto">
              Only send <span className="font-semibold text-primary">BNB Smart Chain</span> network assets to this address. Other assets will be lost forever.
            </p>
          </div>
        </div>

        {/* Warning Text */}
        <p className="text-sm text-center text-muted-foreground">
          Only send <span className="font-semibold text-primary">BNB Smart Chain</span> network assets to this address. Other assets will be lost forever.
        </p>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Verification Section */}
        <div className="space-y-4">
          <h3 className="font-semibold text-foreground">Verify Your Payment</h3>
          
          {/* Amount Input */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">Amount (USD)</Label>
            <Input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter the amount you sent"
              className="h-12 text-base border-border rounded-xl bg-background"
              disabled={isSubmitting}
            />
          </div>

          {/* Transaction Hash Input */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">Transaction Hash</Label>
            <Input
              placeholder="0x..."
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              className="h-12 font-mono text-sm border-border rounded-xl bg-background"
              disabled={isSubmitting}
            />
          </div>

          {/* Verify Button */}
          <Button 
            className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 transition-all rounded-xl"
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
              Amount auto-verified from blockchain
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

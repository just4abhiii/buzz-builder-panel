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

        {/* Verification Section - Separate Card */}
        <div className="bg-gradient-to-br from-primary/5 via-background to-purple-500/5 rounded-2xl border-2 border-primary/20 p-6 space-y-5">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shadow-lg shadow-primary/25">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-foreground">Verify Your Payment</h3>
              <p className="text-xs text-muted-foreground">Enter details to credit your wallet</p>
            </div>
          </div>
          
          {/* Amount Input */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">1</span>
              Amount (USD)
            </Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">$</span>
              <Input
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="h-14 text-lg font-semibold pl-9 border-2 border-border hover:border-primary/40 focus:border-primary rounded-xl bg-background transition-colors"
                disabled={isSubmitting}
              />
            </div>
            <p className="text-xs text-muted-foreground pl-1">Minimum deposit: $1.00</p>
          </div>

          {/* Transaction Hash Input */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center font-bold">2</span>
              Transaction Hash
            </Label>
            <Input
              placeholder="0x..."
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              className="h-14 font-mono text-sm border-2 border-border hover:border-primary/40 focus:border-primary rounded-xl bg-background transition-colors"
              disabled={isSubmitting}
            />
            <p className="text-xs text-muted-foreground pl-1">Find this in your wallet's transaction history</p>
          </div>

          {/* Verify Button */}
          <Button 
            className="w-full h-14 text-base font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 hover:opacity-90 transition-all rounded-xl shadow-lg shadow-primary/25 border-0"
            onClick={handleVerification}
            disabled={isSubmitting || !amount || parseFloat(amount) < 1 || !txHash.trim()}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Verifying on Blockchain...
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5 mr-2" />
                Verify & Add Funds
              </>
            )}
          </Button>
          
          {/* Auto verification notice */}
          <div className="flex items-center justify-center gap-2 p-4 bg-success/10 rounded-xl border border-success/20">
            <CheckCircle2 className="w-5 h-5 text-success" />
            <span className="text-sm text-success font-medium">
              Amount auto-verified from blockchain
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

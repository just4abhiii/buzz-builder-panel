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

    // 🚀 INSTANT: Show verifying state but don't block UI
    setIsSubmitting(true);
    
    // Clear form immediately for better UX
    const savedAmount = amount;
    const savedTxHash = cleanTxHash;
    setAmount("");
    setTxHash("");
    
    // Process verification in background
    supabase.functions.invoke("verify-usdt-deposit", {
      body: { txHash: savedTxHash, claimedAmount: parsedAmount },
    }).then(({ data, error }) => {
      setIsSubmitting(false);
      
      if (error) {
        console.error("Edge function error:", error);
        toast.error("Verification failed. Please try again.");
        // Restore form values on error
        setAmount(savedAmount);
        setTxHash(savedTxHash);
        return;
      }

      if (!data.success) {
        toast.error(data.error || "Verification failed");
        // Restore form values on error
        setAmount(savedAmount);
        setTxHash(savedTxHash);
        return;
      }

      toast.success(data.message || `$${data.amount?.toFixed(2)} added to your wallet!`);
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    }).catch((error) => {
      setIsSubmitting(false);
      console.error("Error verifying USDT deposit:", error);
      toast.error("Failed to verify deposit");
      // Restore form values on error
      setAmount(savedAmount);
      setTxHash(savedTxHash);
    });
  };

  return (
    <Card className="rounded-2xl border-2 border-border shadow-xl bg-card overflow-hidden">
      <CardContent className="p-0">
        {/* Hero Header with Gradient */}
        <div className="relative bg-gradient-to-br from-primary/10 via-purple-500/5 to-pink-500/5 p-6 pb-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_hsl(var(--primary)/0.15),_transparent_50%)]" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shadow-lg shadow-primary/30">
                <Wallet className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Add Funds</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-primary font-bold">USDT</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-medium text-xs">
                    BNB Smart Chain (BEP20)
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Address Section */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">1</span>
              Send USDT to this address
            </Label>
            <div className="flex items-center gap-2 p-1 bg-muted/30 rounded-2xl border-2 border-border">
              <code className="flex-1 px-4 py-4 text-sm sm:text-base font-mono text-foreground break-all select-all bg-background rounded-xl">
                {USDT_BEP20_ADDRESS}
              </code>
              <Button 
                variant={copied ? "default" : "outline"}
                size="icon"
                onClick={handleCopy}
                className={`flex-shrink-0 h-12 w-12 sm:h-14 sm:w-14 rounded-xl transition-all ${
                  copied 
                    ? "bg-success hover:bg-success text-white" 
                    : "border-2 hover:bg-primary hover:text-primary-foreground hover:border-primary"
                }`}
              >
                {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </Button>
            </div>
          </div>

          {/* QR Code Section */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">2</span>
              Or scan QR code
            </Label>
            
            <div className="flex justify-center">
              <div className="relative bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-3xl border-2 border-border p-6 sm:p-8">
                {/* Inner QR Container */}
                <div className="bg-white rounded-2xl p-4 shadow-xl shadow-black/5">
                  <img 
                    src={usdtQR} 
                    alt="USDT BEP20 QR Code" 
                    className="w-44 h-44 sm:w-52 sm:h-52 object-contain"
                  />
                </div>
                
                {/* Network Badge under QR */}
                <div className="flex items-center justify-center gap-2 mt-4 px-4 py-2 bg-primary/10 rounded-full">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                  <span className="text-xs font-semibold text-primary">BNB Smart Chain Network</span>
                </div>
              </div>
            </div>
          </div>

          {/* Warning Notice */}
          <div className="flex items-start gap-3 p-4 bg-warning/5 rounded-xl border border-warning/20">
            <div className="w-8 h-8 rounded-lg bg-warning/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <ShieldCheck className="w-4 h-4 text-warning" />
            </div>
            <p className="text-sm text-muted-foreground">
              Only send <span className="font-bold text-foreground">USDT on BNB Smart Chain (BEP20)</span> to this address. Sending other tokens or using a different network will result in permanent loss of funds.
            </p>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t-2 border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-card px-4 text-sm font-semibold text-muted-foreground">After Payment</span>
            </div>
          </div>
        </div>

        {/* Verification Section - Separate Card */}
        <div className="p-6 pt-0">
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
        </div>
      </CardContent>
    </Card>
  );
}

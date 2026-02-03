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
import { Loader2, QrCode, ExternalLink } from "lucide-react";
import { useBinanceDeposit } from "@/hooks/useBinanceDeposit";
import binanceQR from "@/assets/binance-qr.jpeg";

interface BinanceDepositDialogProps {
  trigger: React.ReactNode;
  prefilledAmount?: string;
}

export default function BinanceDepositDialog({ trigger, prefilledAmount }: BinanceDepositDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(prefilledAmount || "");
  const { isLoading, initiateDeposit } = useBinanceDeposit();

  const handleDeposit = async () => {
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum < 5) return;
    
    const result = await initiateDeposit(amountNum);
    if (result) {
      setOpen(false);
      setAmount("");
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (!isOpen && !prefilledAmount) {
      setAmount("");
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
            Quick and secure deposit via Binance Pay
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* QR Code Preview */}
          <div className="flex flex-col items-center p-4 bg-gradient-to-br from-secondary/50 to-muted rounded-xl">
            <img 
              src={binanceQR} 
              alt="Binance Pay QR Code" 
              className="w-32 h-32 rounded-lg object-cover opacity-50"
            />
            <p className="mt-2 text-xs text-muted-foreground text-center">
              You'll be redirected to Binance Pay checkout
            </p>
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

          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="deposit-amount">Custom Amount (USDT)</Label>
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

          {/* Info Box */}
          <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-primary">🔒 Secure & Fast:</span> You'll be redirected to Binance Pay. 
              Balance updates automatically after payment.
            </p>
          </div>

          {/* Action Button */}
          <Button 
            className="w-full" 
            onClick={handleDeposit}
            disabled={isLoading || !amount || parseFloat(amount) < 5}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Order...
              </>
            ) : (
              <>
                <ExternalLink className="w-4 h-4 mr-2" />
                Pay with Binance (${amount || '0'})
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

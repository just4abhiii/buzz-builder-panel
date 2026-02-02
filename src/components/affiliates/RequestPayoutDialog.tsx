import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Wallet, CreditCard, Building2, ArrowDownCircle, Bitcoin, AlertCircle, CheckCircle } from "lucide-react";
import { useRequestPayout } from "@/hooks/useAffiliates";

interface RequestPayoutDialogProps {
  availableEarnings: number;
  minimumPayout: number;
}

const RequestPayoutDialog = ({ availableEarnings, minimumPayout }: RequestPayoutDialogProps) => {
  const [open, setOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("upi");
  const [amount, setAmount] = useState<string>("");
  
  // UPI fields
  const [upiId, setUpiId] = useState<string>("");
  
  // Bank fields
  const [bankName, setBankName] = useState<string>("");
  const [accountNumber, setAccountNumber] = useState<string>("");
  const [ifscCode, setIfscCode] = useState<string>("");
  const [accountHolder, setAccountHolder] = useState<string>("");
  
  // Crypto fields
  const [cryptoNetwork, setCryptoNetwork] = useState<string>("trc20");
  const [cryptoAddress, setCryptoAddress] = useState<string>("");

  const { mutate: requestPayout, isPending } = useRequestPayout();

  const canRequestPayout = availableEarnings >= minimumPayout;
  const requestedAmount = parseFloat(amount) || 0;
  const isValidAmount = requestedAmount >= minimumPayout && requestedAmount <= availableEarnings;

  const isFormValid = () => {
    if (!isValidAmount) return false;
    
    if (paymentMethod === "upi") {
      return upiId.trim().length > 0 && upiId.includes("@");
    } else if (paymentMethod === "bank") {
      return bankName.trim().length > 0 && 
             accountNumber.trim().length > 0 && 
             ifscCode.trim().length > 0 &&
             accountHolder.trim().length > 0;
    } else if (paymentMethod === "crypto") {
      return cryptoAddress.trim().length > 20;
    }
    return false;
  };

  const handleSubmit = () => {
    if (!isFormValid()) return;

    let paymentDetails: Record<string, unknown>;
    
    if (paymentMethod === "upi") {
      paymentDetails = { upi_id: upiId.trim() };
    } else if (paymentMethod === "bank") {
      paymentDetails = { 
        bank_name: bankName.trim(), 
        account_number: accountNumber.trim(), 
        ifsc_code: ifscCode.trim().toUpperCase(),
        account_holder: accountHolder.trim()
      };
    } else {
      paymentDetails = {
        network: cryptoNetwork,
        address: cryptoAddress.trim(),
        currency: "USDT"
      };
    }

    requestPayout(
      { 
        amount: requestedAmount, 
        paymentMethod, 
        paymentDetails 
      },
      {
        onSuccess: () => {
          setOpen(false);
          resetForm();
        }
      }
    );
  };

  const resetForm = () => {
    setAmount("");
    setUpiId("");
    setBankName("");
    setAccountNumber("");
    setIfscCode("");
    setAccountHolder("");
    setCryptoNetwork("trc20");
    setCryptoAddress("");
    setPaymentMethod("upi");
  };

  const setMaxAmount = () => {
    setAmount(availableEarnings.toFixed(2));
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        <Button 
          className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2 w-full sm:w-auto"
          disabled={!canRequestPayout}
        >
          <ArrowDownCircle className="w-4 h-4" />
          Withdraw Earnings
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Request Payout
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 sm:space-y-5 py-2 sm:py-4">
          {/* Available Balance */}
          <div className="p-3 sm:p-4 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Available Balance</p>
            <p className="text-xl sm:text-2xl font-bold text-primary">${availableEarnings.toFixed(2)}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">Minimum payout: ${minimumPayout.toFixed(2)}</p>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-xs sm:text-sm font-semibold">Withdrawal Amount ($)</Label>
            <div className="flex gap-2">
              <Input
                id="amount"
                type="number"
                placeholder={`Min $${minimumPayout.toFixed(2)}`}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min={minimumPayout}
                max={availableEarnings}
                step="0.01"
                className="h-10 sm:h-11 text-sm sm:text-base"
              />
              <Button 
                type="button" 
                variant="outline" 
                onClick={setMaxAmount}
                className="shrink-0 h-10 sm:h-11 text-xs sm:text-sm"
              >
                MAX
              </Button>
            </div>
            {amount && !isValidAmount && (
              <p className="text-[10px] sm:text-xs text-destructive flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Amount must be between ${minimumPayout.toFixed(2)} and ${availableEarnings.toFixed(2)}
              </p>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-2 sm:space-y-3">
            <Label className="text-xs sm:text-sm font-semibold">Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-3 gap-2 sm:gap-3">
              <div>
                <RadioGroupItem value="upi" id="upi" className="peer sr-only" />
                <Label
                  htmlFor="upi"
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-2.5 sm:p-4 hover:bg-accent/10 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                >
                  <CreditCard className="mb-1 sm:mb-2 h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="text-[10px] sm:text-sm font-medium">UPI</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="bank" id="bank" className="peer sr-only" />
                <Label
                  htmlFor="bank"
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-2.5 sm:p-4 hover:bg-accent/10 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                >
                  <Building2 className="mb-1 sm:mb-2 h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="text-[10px] sm:text-sm font-medium">Bank</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="crypto" id="crypto" className="peer sr-only" />
                <Label
                  htmlFor="crypto"
                  className="flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover p-2.5 sm:p-4 hover:bg-accent/10 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                >
                  <Bitcoin className="mb-1 sm:mb-2 h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="text-[10px] sm:text-sm font-medium">USDT</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Payment Details - UPI */}
          {paymentMethod === "upi" && (
            <div className="space-y-2 p-3 sm:p-4 rounded-xl bg-muted/30 border border-border">
              <Label htmlFor="upiId" className="text-xs sm:text-sm font-semibold">UPI ID</Label>
              <Input
                id="upiId"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="h-10 sm:h-11 text-sm"
              />
              <p className="text-[10px] sm:text-xs text-muted-foreground">Enter your UPI ID (e.g., name@paytm, name@gpay)</p>
            </div>
          )}

          {/* Payment Details - Bank */}
          {paymentMethod === "bank" && (
            <div className="space-y-3 p-3 sm:p-4 rounded-xl bg-muted/30 border border-border">
              <div className="space-y-1.5">
                <Label htmlFor="accountHolder" className="text-xs sm:text-sm font-semibold">Account Holder Name</Label>
                <Input
                  id="accountHolder"
                  placeholder="John Doe"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="h-10 sm:h-11 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bankName" className="text-xs sm:text-sm font-semibold">Bank Name</Label>
                <Input
                  id="bankName"
                  placeholder="HDFC Bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="h-10 sm:h-11 text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="accountNumber" className="text-xs sm:text-sm font-semibold">Account Number</Label>
                <Input
                  id="accountNumber"
                  placeholder="1234567890"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="h-10 sm:h-11 text-sm font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ifscCode" className="text-xs sm:text-sm font-semibold">IFSC Code</Label>
                <Input
                  id="ifscCode"
                  placeholder="HDFC0001234"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  className="h-10 sm:h-11 text-sm font-mono uppercase"
                />
              </div>
            </div>
          )}

          {/* Payment Details - Crypto */}
          {paymentMethod === "crypto" && (
            <div className="space-y-3 p-3 sm:p-4 rounded-xl bg-muted/30 border border-border">
              <div className="space-y-1.5">
                <Label className="text-xs sm:text-sm font-semibold">Network</Label>
                <RadioGroup value={cryptoNetwork} onValueChange={setCryptoNetwork} className="grid grid-cols-2 gap-2">
                  <div>
                    <RadioGroupItem value="trc20" id="trc20" className="peer sr-only" />
                    <Label
                      htmlFor="trc20"
                      className="flex items-center justify-center rounded-lg border-2 border-muted bg-popover p-2 sm:p-3 hover:bg-accent/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                    >
                      <span className="text-xs sm:text-sm font-medium">TRC20 (Tron)</span>
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="bep20" id="bep20" className="peer sr-only" />
                    <Label
                      htmlFor="bep20"
                      className="flex items-center justify-center rounded-lg border-2 border-muted bg-popover p-2 sm:p-3 hover:bg-accent/10 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                    >
                      <span className="text-xs sm:text-sm font-medium">BEP20 (BSC)</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cryptoAddress" className="text-xs sm:text-sm font-semibold">USDT Wallet Address</Label>
                <Input
                  id="cryptoAddress"
                  placeholder={cryptoNetwork === "trc20" ? "T..." : "0x..."}
                  value={cryptoAddress}
                  onChange={(e) => setCryptoAddress(e.target.value)}
                  className="h-10 sm:h-11 text-xs sm:text-sm font-mono"
                />
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  Make sure you enter the correct {cryptoNetwork.toUpperCase()} network address
                </p>
              </div>
            </div>
          )}

          {/* Validation Summary */}
          {isValidAmount && isFormValid() && (
            <div className="flex items-center gap-2 p-2.5 sm:p-3 rounded-lg bg-accent/10 border border-accent/20">
              <CheckCircle className="w-4 h-4 text-accent shrink-0" />
              <p className="text-[11px] sm:text-xs text-accent">
                Ready to request ${requestedAmount.toFixed(2)} via {paymentMethod.toUpperCase()}
              </p>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            className="w-full h-11 sm:h-12 text-sm sm:text-base font-semibold" 
            onClick={handleSubmit}
            disabled={!isFormValid() || isPending}
          >
            {isPending ? "Processing..." : `Request $${requestedAmount.toFixed(2)} Payout`}
          </Button>

          <p className="text-[10px] sm:text-xs text-center text-muted-foreground px-2">
            Payouts are processed within 24-48 hours. You'll receive a notification once your payment is processed.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RequestPayoutDialog;
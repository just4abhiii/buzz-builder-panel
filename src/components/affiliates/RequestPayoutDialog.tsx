import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Wallet, CreditCard, Building2, ArrowDownCircle } from "lucide-react";
import { useRequestPayout } from "@/hooks/useAffiliates";

interface RequestPayoutDialogProps {
  availableEarnings: number;
  minimumPayout: number;
}

const RequestPayoutDialog = ({ availableEarnings, minimumPayout }: RequestPayoutDialogProps) => {
  const [open, setOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("upi");
  const [amount, setAmount] = useState<string>("");
  const [upiId, setUpiId] = useState<string>("");
  const [bankName, setBankName] = useState<string>("");
  const [accountNumber, setAccountNumber] = useState<string>("");
  const [ifscCode, setIfscCode] = useState<string>("");
  const [accountHolder, setAccountHolder] = useState<string>("");

  const { mutate: requestPayout, isPending } = useRequestPayout();

  const canRequestPayout = availableEarnings >= minimumPayout;
  const requestedAmount = parseFloat(amount) || 0;
  const isValidAmount = requestedAmount >= minimumPayout && requestedAmount <= availableEarnings;

  const isFormValid = () => {
    if (!isValidAmount) return false;
    if (paymentMethod === "upi") {
      return upiId.trim().length > 0;
    } else if (paymentMethod === "bank") {
      return bankName.trim().length > 0 && 
             accountNumber.trim().length > 0 && 
             ifscCode.trim().length > 0 &&
             accountHolder.trim().length > 0;
    }
    return false;
  };

  const handleSubmit = () => {
    if (!isFormValid()) return;

    const paymentDetails: Record<string, unknown> = paymentMethod === "upi" 
      ? { upi_id: upiId }
      : { 
          bank_name: bankName, 
          account_number: accountNumber, 
          ifsc_code: ifscCode,
          account_holder: accountHolder
        };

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
    setPaymentMethod("upi");
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        <Button 
          className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
          disabled={!canRequestPayout}
        >
          <ArrowDownCircle className="w-4 h-4" />
          Withdraw Earnings
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Request Payout
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Available Balance */}
          <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
            <p className="text-sm text-muted-foreground mb-1">Available Balance</p>
            <p className="text-2xl font-bold text-primary">${availableEarnings.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">Minimum payout: ${minimumPayout.toFixed(2)}</p>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount">Withdrawal Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              placeholder={`Min $${minimumPayout.toFixed(2)}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min={minimumPayout}
              max={availableEarnings}
              step="0.01"
            />
            {amount && !isValidAmount && (
              <p className="text-xs text-destructive">
                Amount must be between ${minimumPayout.toFixed(2)} and ${availableEarnings.toFixed(2)}
              </p>
            )}
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <Label>Payment Method</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-2 gap-3">
              <div>
                <RadioGroupItem value="upi" id="upi" className="peer sr-only" />
                <Label
                  htmlFor="upi"
                  className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent/10 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                >
                  <CreditCard className="mb-2 h-6 w-6" />
                  <span className="text-sm font-medium">UPI</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="bank" id="bank" className="peer sr-only" />
                <Label
                  htmlFor="bank"
                  className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent/10 hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all"
                >
                  <Building2 className="mb-2 h-6 w-6" />
                  <span className="text-sm font-medium">Bank Transfer</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Payment Details */}
          {paymentMethod === "upi" ? (
            <div className="space-y-2">
              <Label htmlFor="upiId">UPI ID</Label>
              <Input
                id="upiId"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="accountHolder">Account Holder Name</Label>
                <Input
                  id="accountHolder"
                  placeholder="John Doe"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  placeholder="HDFC Bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountNumber">Account Number</Label>
                <Input
                  id="accountNumber"
                  placeholder="1234567890"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ifscCode">IFSC Code</Label>
                <Input
                  id="ifscCode"
                  placeholder="HDFC0001234"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            className="w-full" 
            onClick={handleSubmit}
            disabled={!isFormValid() || isPending}
          >
            {isPending ? "Processing..." : `Request $${requestedAmount.toFixed(2)} Payout`}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Payouts are processed within 3-5 business days. You'll receive a notification once your payment is processed.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RequestPayoutDialog;

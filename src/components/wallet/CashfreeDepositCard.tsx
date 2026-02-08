import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, CreditCard, Smartphone, Building2, Wallet, ShieldCheck, QrCode } from "lucide-react";
import { useCashfreeDeposit, QrOrderData } from "@/hooks/useCashfreeDeposit";
import { useQueryClient } from "@tanstack/react-query";
import UpiQrView from "./UpiQrView";

const QUICK_AMOUNTS = [100, 500, 1000, 2500, 5000, 10000];

type PaymentMode = "qr" | "other";

export default function CashfreeDepositCard() {
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMode, setPaymentMode] = useState<PaymentMode>("qr");
  const [qrOrderData, setQrOrderData] = useState<QrOrderData | null>(null);
  const { isLoading, isPolling, initiatePayment, createQrOrder, pollForPayment, stopPolling } = useCashfreeDeposit();
  const queryClient = useQueryClient();

  const handleQuickAmount = (value: number) => {
    setAmount(value.toString());
  };

  const handlePayment = async () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount < 1) return;

    // Save form values
    const savedAmount = amount;
    const savedPhone = phone;
    
    // Clear form immediately for optimistic UX
    setAmount("");
    setPhone("");

    const result = await initiatePayment(parsedAmount, savedPhone);
    
    if (!result) {
      // Restore form values on error
      setAmount(savedAmount);
      setPhone(savedPhone);
    } else {
      // Refresh wallet after short delay (webhook should process)
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ["wallet"] });
        queryClient.invalidateQueries({ queryKey: ["transactions"] });
      }, 5000);
    }
  };

  const handleQrPayment = async () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount < 1) return;

    const savedAmount = amount;
    const savedPhone = phone;

    const result = await createQrOrder(parsedAmount, savedPhone);
    
    if (result) {
      setQrOrderData(result);
      // Clear form after QR is generated
      setAmount("");
      setPhone("");
    }
  };

  const handleQrSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ["wallet"] });
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
  };

  const handleQrExpired = () => {
    // Stay on QR view to show expired message
  };

  const handleQrCancel = () => {
    setQrOrderData(null);
    stopPolling();
  };

  const parsedAmount = parseFloat(amount) || 0;

  // Show QR View if order is created
  if (qrOrderData) {
    return (
      <Card className="rounded-2xl border-2 border-border shadow-xl bg-card overflow-hidden">
        <CardContent className="p-0">
          <UpiQrView
            orderData={qrOrderData}
            onSuccess={handleQrSuccess}
            onExpired={handleQrExpired}
            onCancel={handleQrCancel}
            pollForPayment={pollForPayment}
            stopPolling={stopPolling}
            isPolling={isPolling}
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-2 border-border shadow-xl bg-card overflow-hidden">
      <CardContent className="p-0">
        {/* Hero Header */}
        <div className="relative bg-gradient-to-br from-primary/10 via-blue-500/5 to-cyan-500/5 p-6 pb-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_hsl(var(--primary)/0.15),_transparent_50%)]" />
          
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center shadow-lg shadow-primary/30">
                <Wallet className="w-7 h-7 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Add Funds</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-primary font-bold">INR</span>
                  <Badge className="bg-primary/10 text-primary border-primary/20 font-medium text-xs">
                    UPI • Cards • Net Banking
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Payment Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-secondary/50 rounded-xl">
            <Button
              type="button"
              variant={paymentMode === "qr" ? "default" : "ghost"}
              size="sm"
              onClick={() => setPaymentMode("qr")}
              className={`rounded-lg ${paymentMode === "qr" ? "" : "hover:bg-secondary"}`}
            >
              <QrCode className="w-4 h-4 mr-2" />
              Scan QR
            </Button>
            <Button
              type="button"
              variant={paymentMode === "other" ? "default" : "ghost"}
              size="sm"
              onClick={() => setPaymentMode("other")}
              className={`rounded-lg ${paymentMode === "other" ? "" : "hover:bg-secondary"}`}
            >
              <CreditCard className="w-4 h-4 mr-2" />
              Other Methods
            </Button>
          </div>

          {/* Payment Methods Icons */}
          <div className="flex items-center justify-center gap-6">
            {paymentMode === "qr" ? (
              <>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <Smartphone className="w-6 h-6 text-green-500" />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">Any UPI App</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                    <Smartphone className="w-6 h-6 text-green-500" />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">UPI</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-blue-500" />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">Cards</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-purple-500" />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">Net Banking</span>
                </div>
              </>
            )}
          </div>

          {/* Amount Input */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">1</span>
              Enter Amount (INR)
            </Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">₹</span>
              <Input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="h-14 text-lg font-semibold pl-9 border-2 border-border hover:border-primary/40 focus:border-primary rounded-xl bg-background transition-colors"
                disabled={isLoading}
              />
            </div>
            <p className="text-xs text-muted-foreground pl-1">Minimum: ₹1</p>
          </div>

          {/* Quick Amount Buttons */}
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((value) => (
              <Button
                key={value}
                type="button"
                variant={parsedAmount === value ? "default" : "outline"}
                size="sm"
                onClick={() => handleQuickAmount(value)}
                className="flex-1 min-w-[70px] rounded-xl border-2"
                disabled={isLoading}
              >
                ₹{value.toLocaleString()}
              </Button>
            ))}
          </div>

          {/* Phone Number Input */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">2</span>
              Phone Number
            </Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-foreground">+91</span>
              <Input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="9876543210"
                className="h-14 text-lg font-semibold pl-14 border-2 border-border hover:border-primary/40 focus:border-primary rounded-xl bg-background transition-colors"
                disabled={isLoading}
              />
            </div>
            <p className="text-xs text-muted-foreground pl-1">For payment receipt & OTP</p>
          </div>

          {/* Pay Button */}
          {paymentMode === "qr" ? (
            <Button 
              className="w-full h-14 text-base font-bold bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 hover:opacity-90 transition-all rounded-xl shadow-lg shadow-green-500/25 border-0"
              onClick={handleQrPayment}
              disabled={isLoading || parsedAmount < 1 || !phone || phone.length < 10}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Generating QR...
                </>
              ) : (
                <>
                  <QrCode className="w-5 h-5 mr-2" />
                  Generate QR Code
                </>
              )}
            </Button>
          ) : (
            <Button 
              className="w-full h-14 text-base font-bold bg-gradient-to-r from-primary via-blue-500 to-cyan-500 hover:opacity-90 transition-all rounded-xl shadow-lg shadow-primary/25 border-0"
              onClick={handlePayment}
              disabled={isLoading || parsedAmount < 1 || !phone || phone.length < 10}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Creating Payment...
                </>
              ) : (
                <>
                  <CreditCard className="w-5 h-5 mr-2" />
                  Pay ₹{parsedAmount > 0 ? parsedAmount.toLocaleString() : "0"}
                </>
              )}
            </Button>
          )}

          {/* Security Notice */}
          <div className="flex items-center justify-center gap-2 p-4 bg-success/10 rounded-xl border border-success/20">
            <ShieldCheck className="w-5 h-5 text-success" />
            <span className="text-sm text-success font-medium">
              Secured by Cashfree Payments
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

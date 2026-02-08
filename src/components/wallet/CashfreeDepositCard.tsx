import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Wallet,
  Smartphone,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  ArrowLeft,
  QrCode,
} from "lucide-react";
import { toast } from "sonner";
import { useCashfreeDeposit } from "@/hooks/useCashfreeDeposit";
import { startCashfreeCheckout } from "@/lib/cashfreeCheckout";
import { useIsMobile } from "@/hooks/use-mobile";

// UPI App icons for display
const UPI_APPS = [
  { name: "Google Pay", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Google_Pay_Logo_%282020%29.svg/1200px-Google_Pay_Logo_%282020%29.svg.png" },
  { name: "PhonePe", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.svg/1200px-PhonePe_Logo.svg.png" },
  { name: "Paytm", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Paytm_Logo_%28standalone%29.svg/1200px-Paytm_Logo_%28standalone%29.svg.png" },
  { name: "BHIM", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png" },
];

export default function CashfreeDepositCard() {
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const isMobile = useIsMobile();
  
  const { 
    status, 
    order, 
    timeLeft, 
    error, 
    createOrder, 
    verifyPayment, 
    reset 
  } = useCashfreeDeposit();

  const handleCreateOrder = () => {
    const parsedAmount = parseInt(amount);
    if (!parsedAmount || parsedAmount < 10) return;
    createOrder(parsedAmount, phone || "9999999999");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Success Screen
  if (status === "success") {
    return (
      <Card className="rounded-2xl border-2 border-success/30 shadow-xl bg-card overflow-hidden">
        <CardContent className="p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10 text-success" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Payment Successful!</h2>
            <p className="text-muted-foreground mt-2">₹{order?.orderAmount} has been credited to your wallet</p>
          </div>
          <Button onClick={reset} className="w-full h-12 font-semibold">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Make Another Deposit
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Failed/Expired Screen
  if (status === "failed" || status === "expired") {
    return (
      <Card className="rounded-2xl border-2 border-destructive/30 shadow-xl bg-card overflow-hidden">
        <CardContent className="p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <XCircle className="w-10 h-10 text-destructive" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              {status === "expired" ? "Payment Expired" : "Payment Failed"}
            </h2>
            <p className="text-muted-foreground mt-2">{error || "Please try again"}</p>
          </div>
          <Button onClick={reset} className="w-full h-12 font-semibold">
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Pending/Polling - Show simple waiting state (checkout opens automatically)
  if (status === "pending" || status === "polling") {
    return (
      <Card className="rounded-2xl border-2 shadow-xl bg-card overflow-hidden">
        <CardContent className="p-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/10 via-purple-500/5 to-pink-500/5 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={reset} className="rounded-xl">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h2 className="text-xl font-bold">Pay ₹{order?.orderAmount}</h2>
                  <p className="text-sm text-muted-foreground">Complete payment in Cashfree</p>
                </div>
              </div>
              <Badge 
                variant={timeLeft > 60 ? "default" : "destructive"} 
                className="text-sm font-mono px-3 py-1"
              >
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                {formatTime(timeLeft)}
              </Badge>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Mobile: Show In-App QR Code */}
            {isMobile && order?.qrCode ? (
              <div className="flex flex-col items-center gap-4">
                <div className="relative p-3 bg-white rounded-2xl shadow-lg border-2 border-primary/20">
                  <img 
                    src={order.qrCode} 
                    alt="UPI QR Code"
                    className="w-52 h-52 rounded-lg"
                  />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    ₹{order.orderAmount}
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="font-semibold text-lg flex items-center justify-center gap-2">
                    <QrCode className="w-5 h-5" />
                    Scan with any UPI App
                  </p>
                  <p className="text-sm text-muted-foreground">
                    GPay, PhonePe, Paytm, BHIM, etc.
                  </p>
                </div>
                
                {/* UPI App Buttons for Mobile */}
                <div className="w-full space-y-2">
                  <p className="text-xs text-center text-muted-foreground">Or pay directly with:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {UPI_APPS.slice(0, 4).map((app) => (
                      <Button
                        key={app.name}
                        variant="outline"
                        className="h-12 font-semibold border-2 hover:border-primary hover:bg-primary/5"
                        onClick={() => {
                          // Open Cashfree checkout for UPI app selection
                          if (order?.paymentSessionId) {
                            startCashfreeCheckout({
                              mode: "production",
                              paymentSessionId: order.paymentSessionId,
                              redirectTarget: "_self",
                              returnUrl: `${window.location.origin}/wallet?order_id=${order.orderId}`,
                            }).catch(console.error);
                          }
                        }}
                      >
                        <img 
                          src={app.icon} 
                          alt={app.name}
                          className="w-5 h-5 mr-2 object-contain"
                        />
                        {app.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Desktop: Show waiting status */
              <div className="flex flex-col items-center justify-center gap-4 py-8">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
                <div className="text-center">
                  <p className="font-semibold text-lg">
                    {status === "polling" ? "Verifying payment..." : "Waiting for payment..."}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Complete payment in the Cashfree window
                  </p>
                </div>
              </div>
            )}

            {/* Re-open checkout button (Desktop only) */}
            {!isMobile && (
              <Button 
                className="w-full h-12 font-bold bg-gradient-to-r from-primary to-purple-500"
                onClick={async () => {
                  if (!order?.paymentSessionId) {
                    toast.error("Payment session not available. Please try again.");
                    return;
                  }

                  try {
                    await startCashfreeCheckout({
                      mode: "production",
                      paymentSessionId: order.paymentSessionId,
                      redirectTarget: "_self",
                      returnUrl: `${window.location.origin}/wallet?order_id=${order.orderId}`,
                    });
                  } catch (e) {
                    console.error("Cashfree checkout error:", e);
                    toast.error("Unable to open payment checkout. Please try again.");
                  }
                }}
              >
                <Wallet className="w-4 h-4 mr-2" />
                Open Payment Page
              </Button>
            )}

            {/* Manual Verify Button */}
            <Button 
              variant="outline" 
              onClick={verifyPayment}
              disabled={status === "polling"}
              className="w-full h-12 font-semibold border-2"
            >
              {status === "polling" ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  I've Made Payment
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Initial Form
  return (
    <Card className="rounded-2xl border-2 shadow-xl bg-card overflow-hidden">
      <CardContent className="p-0">
        {/* Hero Header */}
        <div className="relative bg-gradient-to-br from-primary/10 via-purple-500/5 to-pink-500/5 p-6 pb-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_hsl(var(--primary)/0.15),_transparent_50%)]" />
          
          <div className="relative flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shadow-lg shadow-primary/30">
              <Smartphone className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Add Funds</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-primary font-bold">UPI</span>
                <Badge className="bg-primary/10 text-primary border-primary/20 font-medium text-xs">
                  Instant Credit
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Amount Input */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Amount (INR)</Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">₹</span>
              <Input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="100"
                className="h-14 text-lg font-semibold pl-9 border-2 rounded-xl"
                disabled={status === "creating"}
              />
            </div>
            <p className="text-xs text-muted-foreground">Minimum: ₹10 • Maximum: ₹10,000</p>
          </div>

          {/* Phone Input (Optional) */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Phone Number (Optional)</Label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="h-12 border-2 rounded-xl"
              disabled={status === "creating"}
              maxLength={10}
            />
          </div>

          {/* Quick Amount Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {[100, 500, 1000, 2000].map((val) => (
              <Button
                key={val}
                variant="outline"
                size="sm"
                onClick={() => setAmount(val.toString())}
                className="h-10 font-semibold border-2 hover:border-primary hover:bg-primary/5"
                disabled={status === "creating"}
              >
                ₹{val}
              </Button>
            ))}
          </div>

          {/* Conversion Preview */}
          {amount && parseInt(amount) >= 1 && (
            <div className="p-4 bg-muted/30 rounded-xl space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">You pay</span>
                <span className="font-semibold">₹{parseInt(amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">You get (approx)</span>
                <span className="font-semibold text-success">
                  ${(parseInt(amount) * 0.012).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {/* Pay Button */}
          <Button 
            className="w-full h-14 text-base font-bold bg-gradient-to-r from-primary via-purple-500 to-pink-500 hover:opacity-90 rounded-xl shadow-lg shadow-primary/25"
            onClick={handleCreateOrder}
            disabled={status === "creating" || !amount || parseInt(amount) < 10}
          >
            {status === "creating" ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating QR...
              </>
            ) : (
              <>
                <Wallet className="w-5 h-5 mr-2" />
                Pay with UPI
              </>
            )}
          </Button>

          {/* Supported Apps */}
          <div className="flex items-center justify-center gap-3 pt-2">
            <span className="text-xs text-muted-foreground">Supported:</span>
            <div className="flex gap-2">
              {UPI_APPS.slice(0, 4).map((app) => (
                <div 
                  key={app.name}
                  className="w-7 h-7 rounded-lg border bg-white flex items-center justify-center p-1"
                  title={app.name}
                >
                  <img 
                    src={app.icon} 
                    alt={app.name}
                    className="w-5 h-5 object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

import { useState, useCallback, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { QRCodeSVG } from "qrcode.react";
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
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { useCashfreeDeposit } from "@/hooks/useCashfreeDeposit";
import { useIsMobile } from "@/hooks/use-mobile";

// UPI App configs
const UPI_APPS = [
  { name: "Google Pay", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Google_Pay_Logo_%282020%29.svg/1200px-Google_Pay_Logo_%282020%29.svg.png" },
  { name: "PhonePe", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.svg/1200px-PhonePe_Logo.svg.png" },
  { name: "Paytm", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Paytm_Logo_%28standalone%29.svg/1200px-Paytm_Logo_%28standalone%29.svg.png" },
  { name: "BHIM", icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png" },
];

// Load Cashfree SDK for hosted checkout
let sdkLoadPromise: Promise<void> | null = null;
function loadCashfreeSdk(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as any).Cashfree) return Promise.resolve();
  if (sdkLoadPromise) return sdkLoadPromise;

  sdkLoadPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

function CashfreeDepositCard() {
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [sdkLoaded, setSdkLoaded] = useState(false);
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

  // Preload SDK
  useEffect(() => {
    loadCashfreeSdk()
      .then(() => setSdkLoaded(true))
      .catch(() => console.warn("Cashfree SDK prefetch failed"));
  }, []);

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

  // Open Cashfree hosted checkout (fallback when S2S not available)
  const openHostedCheckout = useCallback(async () => {
    if (!order?.paymentSessionId) {
      toast.error("Payment session not available");
      return;
    }

    try {
      await loadCashfreeSdk();
      
      const Cashfree = (window as any).Cashfree;
      if (!Cashfree) {
        throw new Error("Cashfree SDK not available");
      }

      const cashfree = Cashfree({ mode: "production" });
      const returnUrl = `${window.location.origin}/wallet?order_id=${order.orderId}`;
      
      await cashfree.checkout({
        paymentSessionId: order.paymentSessionId,
        returnUrl,
        redirectTarget: "_self",
      });
    } catch (e) {
      console.error("Checkout error:", e);
      toast.error("Unable to open payment page");
    }
  }, [order]);

  // Handle UPI app click (when S2S is enabled)
  const handleUpiAppClick = useCallback(() => {
    if (!order?.upiQrString) {
      toast.error("UPI payment not available");
      return;
    }
    window.location.href = order.upiQrString;
  }, [order]);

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

  // Payment Pending Screen
  if (status === "pending" || status === "polling" || status === "verifying") {
    const hasDirectUpi = order?.s2sEnabled && order?.upiQrString;

    return (
      <Card className="rounded-2xl border-2 shadow-xl bg-card overflow-hidden">
        <CardContent className="p-0">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary/10 via-purple-500/5 to-pink-500/5 p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={reset} className="rounded-xl">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold">Pay ₹{order?.orderAmount}</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {hasDirectUpi ? "Scan QR or use UPI app" : "Complete payment via UPI"}
                  </p>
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

          <div className="p-4 sm:p-6 space-y-6">
            {/* If S2S is enabled - Show QR Code */}
            {hasDirectUpi && order.upiQrString && (
              <div className="flex flex-col items-center gap-4">
                <div className="relative p-4 bg-white rounded-2xl shadow-lg border-2 border-primary/20">
                  <QRCodeSVG 
                    value={order.upiQrString}
                    size={200}
                    level="H"
                    includeMargin
                    className="rounded-lg"
                  />
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-sm font-bold px-4 py-1.5 rounded-full shadow-lg">
                    ₹{order?.orderAmount}
                  </div>
                </div>
                <div className="text-center space-y-1">
                  <p className="font-semibold text-base sm:text-lg flex items-center justify-center gap-2">
                    <QrCode className="w-5 h-5" />
                    Scan with any UPI App
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    GPay, PhonePe, Paytm, BHIM, or any UPI app
                  </p>
                </div>

                {/* Open UPI App Button (mobile) */}
                {isMobile && (
                  <Button 
                    className="w-full h-12 font-bold"
                    onClick={handleUpiAppClick}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open UPI App
                  </Button>
                )}
              </div>
            )}

            {/* If S2S NOT enabled - Show Hosted Checkout Button */}
            {!hasDirectUpi && (
              <div className="flex flex-col items-center gap-4 py-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Smartphone className="w-8 h-8 text-primary" />
                </div>
                <div className="text-center space-y-2">
                  <p className="font-semibold text-lg">Ready to Pay</p>
                  <p className="text-sm text-muted-foreground">
                    Click below to open the payment page
                  </p>
                </div>

                <Button 
                  className="w-full h-14 font-bold bg-gradient-to-r from-primary to-purple-500"
                  onClick={openHostedCheckout}
                >
                  <Wallet className="w-5 h-5 mr-2" />
                  Pay ₹{order?.orderAmount} with UPI
                </Button>

                {/* Supported Apps */}
                <div className="flex items-center justify-center gap-3 pt-2">
                  <span className="text-xs text-muted-foreground">Supported:</span>
                  <div className="flex gap-2">
                    {UPI_APPS.map((app) => (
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
            )}

            {/* Manual Verify Button */}
            <div className="pt-2 space-y-2">
              <Button 
                variant="outline"
                onClick={verifyPayment}
                disabled={status === "polling" || status === "verifying"}
                className="w-full h-12 font-semibold border-2"
              >
                {status === "polling" || status === "verifying" ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Checking payment...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    I've Made Payment
                  </>
                )}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Payment auto-verifies every 5 seconds
              </p>
            </div>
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
                min="10"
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
          {amount && parseInt(amount) >= 10 && (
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
                Creating payment...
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
              {UPI_APPS.map((app) => (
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

export default CashfreeDepositCard;

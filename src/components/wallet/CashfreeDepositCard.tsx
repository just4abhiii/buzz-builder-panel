import { useState, useCallback } from "react";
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

// UPI App configs with intent handling
const UPI_APPS = [
  { 
    name: "Google Pay", 
    key: "gpay",
    icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Google_Pay_Logo_%282020%29.svg/1200px-Google_Pay_Logo_%282020%29.svg.png",
    color: "from-blue-500 to-green-500",
  },
  { 
    name: "PhonePe", 
    key: "phonepe",
    icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/PhonePe_Logo.svg/1200px-PhonePe_Logo.svg.png",
    color: "from-purple-600 to-purple-400",
  },
  { 
    name: "Paytm", 
    key: "paytm",
    icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Paytm_Logo_%28standalone%29.svg/1200px-Paytm_Logo_%28standalone%29.svg.png",
    color: "from-blue-600 to-blue-400",
  },
  { 
    name: "Any UPI App", 
    key: "generic",
    icon: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png",
    color: "from-green-600 to-emerald-400",
  },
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

  // Handle UPI app button click
  const handleUpiAppClick = useCallback((appKey: string) => {
    if (!order?.upiIntentLinks && !order?.upiQrString) {
      toast.error("UPI payment not available");
      return;
    }

    let intentUrl: string | null = null;

    // Use intent links if available
    if (order.upiIntentLinks) {
      intentUrl = order.upiIntentLinks[appKey as keyof typeof order.upiIntentLinks];
    } else if (order.upiQrString) {
      // Fallback to raw UPI string
      intentUrl = order.upiQrString;
    }

    if (!intentUrl) {
      toast.error("Unable to open UPI app");
      return;
    }

    console.log(`Opening ${appKey} with:`, intentUrl.substring(0, 50) + "...");

    // Open UPI app via intent
    try {
      window.location.href = intentUrl;
    } catch (e) {
      console.error("Failed to open UPI app:", e);
      toast.error("Could not open UPI app. Please scan the QR code instead.");
    }
  }, [order]);

  // Copy UPI ID to clipboard (if available in QR string)
  const copyUpiString = useCallback(() => {
    if (order?.upiQrString) {
      navigator.clipboard.writeText(order.upiQrString);
      toast.success("UPI link copied!");
    }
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

  // Payment Pending - Show QR + UPI App Buttons (NO external redirects!)
  if (status === "pending" || status === "polling" || status === "verifying") {
    const upiString = order?.upiQrString || order?.upiLink;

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
                  <p className="text-xs sm:text-sm text-muted-foreground">Scan QR or use UPI app</p>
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
            {/* QR Code Section - Works on BOTH PC and Mobile */}
            {upiString && (
              <div className="flex flex-col items-center gap-4">
                <div className="relative p-4 bg-white rounded-2xl shadow-lg border-2 border-primary/20">
                  <QRCodeSVG 
                    value={upiString}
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

                {/* Copy UPI Link Button */}
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={copyUpiString}
                  className="text-xs"
                >
                  <ExternalLink className="w-3 h-3 mr-1.5" />
                  Copy UPI Link
                </Button>
              </div>
            )}

            {/* UPI App Buttons - For Mobile Quick Access */}
            {(order?.upiIntentLinks || order?.upiQrString) && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-center text-muted-foreground">
                  {isMobile ? "Or tap to open UPI app:" : "Or open on your phone:"}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {UPI_APPS.map((app) => (
                    <Button
                      key={app.key}
                      variant="outline"
                      className="h-14 flex items-center justify-start gap-3 border-2 hover:border-primary/50 hover:bg-primary/5 transition-all"
                      onClick={() => handleUpiAppClick(app.key)}
                    >
                      <div className="w-8 h-8 rounded-lg bg-white border flex items-center justify-center p-1 flex-shrink-0">
                        <img 
                          src={app.icon} 
                          alt={app.name}
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                      <span className="text-sm font-medium truncate">{app.name}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Manual Verify Button */}
            <div className="pt-2 space-y-2">
              <Button 
                variant="default" 
                onClick={verifyPayment}
                disabled={status === "polling" || status === "verifying"}
                className="w-full h-12 font-semibold bg-gradient-to-r from-primary to-purple-500"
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
              {UPI_APPS.slice(0, 4).map((app) => (
                <div 
                  key={app.key}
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

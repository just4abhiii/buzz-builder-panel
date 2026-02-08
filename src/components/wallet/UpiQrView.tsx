import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, ExternalLink, Smartphone, X, XCircle } from "lucide-react";
import { QrOrderData } from "@/hooks/useCashfreeDeposit";

interface UpiQrViewProps {
  orderData: QrOrderData;
  onSuccess: () => void;
  onExpired: () => void;
  onCancel: () => void;
  pollForPayment: (
    orderId: string,
    onSuccess: () => void,
    onExpired: () => void
  ) => Promise<void>;
  stopPolling: () => void;
  isPolling: boolean;
}

type QrStatus = "active" | "success" | "expired";

const QR_EXPIRY_SECONDS = 5 * 60;

export default function UpiQrView({
  orderData,
  onSuccess,
  onExpired,
  onCancel,
  pollForPayment,
  stopPolling,
  isPolling,
}: UpiQrViewProps) {
  const [status, setStatus] = useState<QrStatus>(orderData.qrCode ? "active" : "expired");
  const [timeLeft, setTimeLeft] = useState(QR_EXPIRY_SECONDS);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSuccess = useCallback(() => {
    setStatus("success");
    onSuccess();
  }, [onSuccess]);

  const handleExpired = useCallback(() => {
    setStatus("expired");
    onExpired();
  }, [onExpired]);

  // Start polling only when QR is active
  useEffect(() => {
    if (status !== "active") return;

    pollForPayment(orderData.orderId, handleSuccess, handleExpired);

    return () => {
      stopPolling();
    };
  }, [status, orderData.orderId, pollForPayment, handleSuccess, handleExpired, stopPolling]);

  // Countdown timer
  useEffect(() => {
    if (status !== "active") return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, handleExpired]);

  const handleCancel = () => {
    stopPolling();
    onCancel();
  };

  const handleOpenUpiApp = () => {
    if (!orderData.qrCodeUrl) return;
    window.location.href = orderData.qrCodeUrl;
  };

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-success" />
        </div>
        <h3 className="text-xl font-bold text-foreground">Payment Received!</h3>
        <p className="text-muted-foreground">₹{orderData.amount.toLocaleString()} credited to your wallet</p>
        <Button onClick={onCancel} className="mt-4">
          Done
        </Button>
      </div>
    );
  }

  if (status === "expired") {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-destructive/20 flex items-center justify-center">
          <XCircle className="w-12 h-12 text-destructive" />
        </div>
        <h3 className="text-xl font-bold text-foreground">QR Expired</h3>
        <p className="text-muted-foreground">Payment not received. Please try again.</p>
        <Button onClick={onCancel} variant="outline" className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-6 px-4 space-y-6">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">Scan & Pay</h3>
            <p className="text-sm text-muted-foreground">₹{orderData.amount.toLocaleString()}</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={handleCancel}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="rounded-2xl p-4 shadow-lg bg-card border border-border">
        <img
          src={orderData.qrCode!}
          alt="Cashfree UPI QR code"
          className="w-[240px] h-[240px] object-contain"
        />
      </div>

      <div className="flex items-center gap-2">
        <Clock className={`w-4 h-4 ${timeLeft <= 60 ? "text-destructive" : "text-muted-foreground"}`} />
        <span className={`font-mono font-semibold ${timeLeft <= 60 ? "text-destructive" : "text-foreground"}`}>
          {formatTime(timeLeft)}
        </span>
        {isPolling && (
          <Badge variant="secondary" className="text-xs animate-pulse">
            <span className="w-2 h-2 rounded-full bg-success mr-1.5 animate-pulse" />
            Waiting for payment...
          </Badge>
        )}
      </div>

      <div className="text-center space-y-2">
        <p className="text-sm text-muted-foreground">Scan with any UPI app to pay</p>
        <div className="flex items-center justify-center gap-3 opacity-70">
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">GPay</span>
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">PhonePe</span>
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">Paytm</span>
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">BHIM</span>
        </div>
      </div>

      {orderData.qrCodeUrl && (
        <Button onClick={handleOpenUpiApp} className="w-full" variant="secondary">
          <ExternalLink className="w-4 h-4" />
          Open UPI App
        </Button>
      )}

      <Button variant="outline" onClick={handleCancel} className="w-full">
        Cancel
      </Button>
    </div>
  );
}

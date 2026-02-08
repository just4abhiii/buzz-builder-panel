import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle2, XCircle, Clock, Smartphone, X } from "lucide-react";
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

type QrStatus = "loading" | "active" | "success" | "expired";

const QR_EXPIRY_SECONDS = 5 * 60; // 5 minutes

export default function UpiQrView({
  orderData,
  onSuccess,
  onExpired,
  onCancel,
  pollForPayment,
  stopPolling,
  isPolling,
}: UpiQrViewProps) {
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const cashfreeRef = useRef<any>(null);
  const upiQrRef = useRef<any>(null);
  const [status, setStatus] = useState<QrStatus>("loading");
  const [timeLeft, setTimeLeft] = useState(QR_EXPIRY_SECONDS);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle success
  const handleSuccess = useCallback(() => {
    setStatus("success");
    onSuccess();
  }, [onSuccess]);

  // Handle expired
  const handleExpired = useCallback(() => {
    setStatus("expired");
    onExpired();
  }, [onExpired]);

  // Initialize Cashfree SDK and mount QR
  useEffect(() => {
    let mounted = true;

    const initQr = async () => {
      try {
        // Load SDK if not loaded
        if (!(window as any).Cashfree) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load Cashfree SDK"));
            document.head.appendChild(script);
          });
        }

        if (!mounted) return;

        // Initialize Cashfree
        const cashfree = (window as any).Cashfree({
          mode: orderData.environment === "sandbox" ? "sandbox" : "production",
        });
        cashfreeRef.current = cashfree;

        // Create UPI QR component
        const upiQr = cashfree.create("upiQr", {
          values: { size: "240px" },
        });
        upiQrRef.current = upiQr;

        // Mount to container
        if (qrContainerRef.current) {
          await upiQr.mount(qrContainerRef.current);
          if (mounted) {
            setStatus("active");
          }
        }

        // Listen for events
        upiQr.on("loaderror", (error: any) => {
          console.error("QR load error:", error);
          if (mounted) {
            setStatus("expired");
          }
        });
      } catch (err) {
        console.error("Failed to initialize QR:", err);
        if (mounted) {
          setStatus("expired");
        }
      }
    };

    initQr();

    return () => {
      mounted = false;
      // Cleanup
      if (upiQrRef.current?.destroy) {
        upiQrRef.current.destroy();
      }
    };
  }, [orderData]);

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

  // Start polling when QR is active
  useEffect(() => {
    if (status !== "active") return;

    pollForPayment(orderData.orderId, handleSuccess, handleExpired);

    return () => {
      stopPolling();
    };
  }, [status, orderData.orderId, pollForPayment, handleSuccess, handleExpired, stopPolling]);

  // Handle cancel
  const handleCancel = () => {
    stopPolling();
    onCancel();
  };

  // Success state
  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12 text-success" />
        </div>
        <h3 className="text-xl font-bold text-foreground">Payment Received!</h3>
        <p className="text-muted-foreground">
          ₹{orderData.amount.toLocaleString()} credited to your wallet
        </p>
        <Button onClick={onCancel} className="mt-4">
          Done
        </Button>
      </div>
    );
  }

  // Expired state
  if (status === "expired") {
    return (
      <div className="flex flex-col items-center justify-center py-8 px-4 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-destructive/20 flex items-center justify-center">
          <XCircle className="w-12 h-12 text-destructive" />
        </div>
        <h3 className="text-xl font-bold text-foreground">QR Expired</h3>
        <p className="text-muted-foreground">
          Payment not received. Please try again.
        </p>
        <Button onClick={onCancel} variant="outline" className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-6 px-4 space-y-6">
      {/* Header */}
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

      {/* QR Code Container */}
      <div className="relative bg-white rounded-2xl p-4 shadow-lg">
        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-white rounded-2xl">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}
        <div
          ref={qrContainerRef}
          id="qr-container"
          className="min-w-[240px] min-h-[240px] flex items-center justify-center"
        />
      </div>

      {/* Timer */}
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

      {/* Instructions */}
      <div className="text-center space-y-2">
        <p className="text-sm text-muted-foreground">
          Scan with any UPI app to pay
        </p>
        <div className="flex items-center justify-center gap-3 opacity-70">
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">GPay</span>
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">PhonePe</span>
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">Paytm</span>
          <span className="text-xs font-medium px-2 py-1 bg-secondary rounded">BHIM</span>
        </div>
      </div>

      {/* Cancel Button */}
      <Button variant="outline" onClick={handleCancel} className="w-full">
        Cancel
      </Button>
    </div>
  );
}

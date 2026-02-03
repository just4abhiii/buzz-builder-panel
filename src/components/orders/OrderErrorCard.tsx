import { XCircle, AlertTriangle, Copy, X, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface OrderErrorData {
  type: "duplicate" | "declined" | "insufficient_funds" | "provider_error" | "unknown";
  message: string;
  link?: string;
  serviceName?: string;
}

interface OrderErrorCardProps {
  data: OrderErrorData;
  onDismiss: () => void;
  onRetry?: () => void;
}

const errorConfig = {
  duplicate: {
    icon: AlertTriangle,
    title: "Duplicate Order",
    gradient: "from-amber-500 via-orange-500 to-amber-600",
    iconBg: "bg-amber-400/30",
  },
  declined: {
    icon: XCircle,
    title: "Order Declined",
    gradient: "from-rose-500 via-red-500 to-rose-600",
    iconBg: "bg-rose-400/30",
  },
  insufficient_funds: {
    icon: AlertTriangle,
    title: "Insufficient Balance",
    gradient: "from-amber-500 via-orange-500 to-amber-600",
    iconBg: "bg-amber-400/30",
  },
  provider_error: {
    icon: XCircle,
    title: "Provider Error",
    gradient: "from-rose-500 via-red-500 to-rose-600",
    iconBg: "bg-rose-400/30",
  },
  unknown: {
    icon: XCircle,
    title: "Order Failed",
    gradient: "from-rose-500 via-red-500 to-rose-600",
    iconBg: "bg-rose-400/30",
  },
};

const OrderErrorCard = ({ data, onDismiss, onRetry }: OrderErrorCardProps) => {
  const config = errorConfig[data.type];
  const Icon = config.icon;

  const copyError = () => {
    navigator.clipboard.writeText(data.message);
    toast.success("Error message copied!");
  };

  return (
    <div className={cn(
      "rounded-2xl overflow-hidden shadow-xl border-2 border-destructive/30",
      `bg-gradient-to-br ${config.gradient}`
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", config.iconBg)}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-white/80 text-xs font-medium uppercase tracking-wider">Order Status:</p>
            <p className="text-white text-lg sm:text-xl font-bold tracking-tight">{config.title}</p>
          </div>
        </div>
        
        <button 
          onClick={onDismiss}
          className="p-1.5 rounded-full hover:bg-white/20 transition-colors text-white/70 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Error Details */}
      <div className="bg-white/10 backdrop-blur-sm px-4 sm:px-5 py-4 space-y-3">
        {data.serviceName && (
          <div className="flex items-start gap-2">
            <span className="text-white/70 text-sm min-w-[70px]">Service:</span>
            <span className="text-white font-medium text-sm leading-snug">{data.serviceName}</span>
          </div>
        )}
        
        {data.link && (
          <div className="flex items-center gap-2">
            <span className="text-white/70 text-sm min-w-[70px]">Link:</span>
            <span className="text-white font-medium text-sm truncate">{data.link}</span>
          </div>
        )}

        <div className="flex items-start gap-2">
          <span className="text-white/70 text-sm min-w-[70px]">Error:</span>
          <div className="flex-1">
            <p className="text-white font-medium text-sm leading-snug">{data.message}</p>
            <button 
              onClick={copyError}
              className="flex items-center gap-1 text-white/60 text-xs mt-1 hover:text-white/80 transition-colors"
            >
              <Copy className="w-3 h-3" />
              Copy error
            </button>
          </div>
        </div>

        {/* Help text based on error type */}
        {data.type === "duplicate" && (
          <div className="bg-white/10 rounded-lg p-3 text-white/90 text-sm">
            💡 You already have an active order for this service on this link. Wait for it to complete or use a different link.
          </div>
        )}
        
        {data.type === "declined" && (
          <div className="bg-white/10 rounded-lg p-3 text-white/90 text-sm">
            💡 The provider rejected this order. Check your link format and try again, or contact support.
          </div>
        )}

        {data.type === "insufficient_funds" && (
          <div className="bg-white/10 rounded-lg p-3 text-white/90 text-sm">
            💡 Add funds to your wallet to place this order.
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 p-4 bg-white/5 border-t border-white/10">
        {onRetry && (
          <Button
            onClick={onRetry}
            className="flex-1 bg-white/20 hover:bg-white/30 text-white border-0 h-11 font-semibold gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
        )}
        <Button
          onClick={onDismiss}
          variant="outline"
          className={cn(
            "bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white h-11 font-semibold",
            onRetry ? "flex-1" : "w-full"
          )}
        >
          ✕ Dismiss
        </Button>
      </div>
    </div>
  );
};

export default OrderErrorCard;

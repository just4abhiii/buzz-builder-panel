import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Loader2,
  MoreVertical,
  ExternalLink,
  Edit2,
  RotateCcw,
  Ban,
  RefreshCcw,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Order } from "@/hooks/useOrders";
import { format } from "date-fns";

const statusConfig: Record<string, { label: string; icon: React.ReactNode; class: string }> = {
  pending: {
    label: "Pending",
    icon: <Clock className="w-3 h-3" />,
    class: "status-pending",
  },
  processing: {
    label: "Processing",
    icon: <Loader2 className="w-3 h-3 animate-spin" />,
    class: "status-processing",
  },
  completed: {
    label: "Completed",
    icon: <CheckCircle className="w-3 h-3" />,
    class: "status-completed",
  },
  partial: {
    label: "Partial",
    icon: <AlertCircle className="w-3 h-3" />,
    class: "status-partial",
  },
  failed: {
    label: "Failed",
    icon: <XCircle className="w-3 h-3" />,
    class: "status-failed",
  },
  sleeping: {
    label: "Sleeping",
    icon: <Clock className="w-3 h-3" />,
    class: "bg-muted/50 text-muted-foreground border-muted",
  },
  cancelled: {
    label: "Cancelled",
    icon: <XCircle className="w-3 h-3" />,
    class: "bg-muted/50 text-muted-foreground border-muted",
  },
};

interface OrderCardProps {
  order: Order;
  orderNumber?: number;
  onEdit?: (order: Order) => void;
  onRefill?: (orderId: string) => void;
  onCancel?: (orderId: string) => void;
  onCheckStatus?: (orderId: string) => void;
  isCheckingStatus?: boolean;
}

const OrderCard = ({
  order,
  orderNumber,
  onEdit,
  onRefill,
  onCancel,
  onCheckStatus,
  isCheckingStatus,
}: OrderCardProps) => {
  const status = statusConfig[order.status] || statusConfig.pending;

  const canEditOrder =
    order.status === "pending" ||
    (order.status === "processing" && (order.start_count === 0 || order.start_count === null));

  const canRefillOrder = ["completed", "partial"].includes(order.status);
  const canCancelOrder = ["pending", "processing"].includes(order.status);

  return (
    <div className="bg-card border border-border rounded-xl p-3 sm:p-4 space-y-2.5 sm:space-y-3 touch-manipulation">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-sm font-semibold text-primary">
              #{orderNumber || 1}
            </span>
            {order.is_drip_feed && (
              <Badge variant="outline" className="text-[10px] bg-accent/10 text-accent border-accent/20">
                Drip
              </Badge>
            )}
          </div>
          <p className="text-sm font-medium text-foreground line-clamp-2 mt-1">
            {order.services?.name || "Unknown Service"}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreVertical className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() =>
                window.open(
                  order.link.startsWith("http") ? order.link : `https://${order.link}`,
                  "_blank"
                )
              }
            >
              <Eye className="w-4 h-4 mr-2" />
              View Link
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => onCheckStatus?.(order.id)}
              disabled={isCheckingStatus}
            >
              <RefreshCcw className="w-4 h-4 mr-2" />
              Check Status
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            {canEditOrder && (
              <DropdownMenuItem onClick={() => onEdit?.(order)}>
                <Edit2 className="w-4 h-4 mr-2" />
                Edit Drip-Feed
              </DropdownMenuItem>
            )}

            {canRefillOrder && (
              <DropdownMenuItem
                onClick={() => onRefill?.(order.id)}
                className="text-success focus:text-success"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Request Refill
              </DropdownMenuItem>
            )}

            {canCancelOrder && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onCancel?.(order.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Ban className="w-4 h-4 mr-2" />
                  Cancel Order
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Link */}
      <a
        href={order.link.startsWith("http") ? order.link : `https://${order.link}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-primary hover:underline min-w-0"
      >
        <span className="truncate flex-1 min-w-0">{order.link}</span>
        <ExternalLink className="w-3 h-3 shrink-0" />
      </a>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 text-center">
        <div className="bg-secondary/50 rounded-lg py-1.5 sm:py-2 px-1">
          <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wide">Qty</p>
          <p className="text-xs sm:text-sm font-semibold text-foreground">
            {order.quantity.toLocaleString()}
          </p>
        </div>
        <div className="bg-secondary/50 rounded-lg py-1.5 sm:py-2 px-1">
          <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wide">Left</p>
          <p className="text-xs sm:text-sm font-semibold text-foreground">
            {order.remains.toLocaleString()}
          </p>
        </div>
        <div className="bg-secondary/50 rounded-lg py-1.5 sm:py-2 px-1">
          <p className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wide">Price</p>
          <p className="text-xs sm:text-sm font-semibold text-foreground">
            ${Number(order.price).toFixed(2)}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border gap-2">
        <Badge variant="outline" className={cn("gap-1 text-[9px] sm:text-[10px] shrink-0", status.class)}>
          {status.icon}
          {status.label}
        </Badge>
        <span className="text-[9px] sm:text-[10px] text-muted-foreground truncate">
          {format(new Date(order.created_at), "MMM dd, HH:mm")}
        </span>
      </div>
    </div>
  );
};

export default OrderCard;

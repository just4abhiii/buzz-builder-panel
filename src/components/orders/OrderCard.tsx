import { useState } from "react";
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
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
  Zap,
  Hash,
  Bug,
  ChevronDown,
  ChevronUp,
  Server,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Order } from "@/hooks/useOrders";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { useIsAdmin } from "@/hooks/useUserRole";
import { useDripRunLogs } from "@/hooks/useDripRunLogs";

const statusConfig: Record<string, { label: string; icon: React.ReactNode; class: string; bgClass: string }> = {
  pending: {
    label: "Pending",
    icon: <Clock className="w-3.5 h-3.5" />,
    class: "text-amber-600 dark:text-amber-400",
    bgClass: "bg-amber-500/10 border-amber-500/30",
  },
  processing: {
    label: "Processing",
    icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
    class: "text-cyan-600 dark:text-cyan-400",
    bgClass: "bg-cyan-500/10 border-cyan-500/30",
  },
  completed: {
    label: "Completed",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
    class: "text-emerald-600 dark:text-emerald-400",
    bgClass: "bg-emerald-500/10 border-emerald-500/30",
  },
  partial: {
    label: "Partial",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
    class: "text-orange-600 dark:text-orange-400",
    bgClass: "bg-orange-500/10 border-orange-500/30",
  },
  failed: {
    label: "Failed",
    icon: <XCircle className="w-3.5 h-3.5" />,
    class: "text-red-600 dark:text-red-400",
    bgClass: "bg-red-500/10 border-red-500/30",
  },
  sleeping: {
    label: "Sleeping",
    icon: <Clock className="w-3.5 h-3.5" />,
    class: "text-muted-foreground",
    bgClass: "bg-muted/50 border-muted",
  },
  cancelled: {
    label: "Cancelled",
    icon: <XCircle className="w-3.5 h-3.5" />,
    class: "text-muted-foreground",
    bgClass: "bg-muted/50 border-muted",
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
  const { isAdmin } = useIsAdmin();
  const [debugOpen, setDebugOpen] = useState(false);
  
  // Only fetch drip run logs when debug is opened and user is admin
  const { data: dripRunLogs } = useDripRunLogs(
    isAdmin && debugOpen && order.is_drip_feed ? order.id : null
  );

  const canEditOrder =
    order.status === "pending" ||
    (order.status === "processing" && (order.start_count === 0 || order.start_count === null));

  const canRefillOrder = ["completed", "partial"].includes(order.status);
  const canCancelOrder = ["pending", "processing"].includes(order.status);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 touch-manipulation"
    >
      {/* Top accent bar based on status */}
      <div className={cn("h-1 w-full", status.bgClass.replace('bg-', 'bg-').replace('/10', ''))} 
           style={{ background: status.class.includes('emerald') ? 'linear-gradient(90deg, #10b981, #34d399)' : 
                    status.class.includes('amber') ? 'linear-gradient(90deg, #f59e0b, #fbbf24)' :
                    status.class.includes('cyan') ? 'linear-gradient(90deg, #06b6d4, #22d3ee)' :
                    status.class.includes('red') ? 'linear-gradient(90deg, #ef4444, #f87171)' :
                    status.class.includes('orange') ? 'linear-gradient(90deg, #f97316, #fb923c)' :
                    'linear-gradient(90deg, hsl(var(--muted)), hsl(var(--muted-foreground)))' }} />
      
      <div className="p-4 space-y-4">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            {/* Order Number & Badge Row */}
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20">
                <Hash className="w-3.5 h-3.5 text-primary" />
                <span className="font-mono text-sm font-bold text-primary">
                  {orderNumber || 1}
                </span>
              </div>
              {order.is_drip_feed && (
                <Badge variant="outline" className="text-[11px] px-2 py-0.5 bg-accent/10 text-accent border-accent/30 gap-1">
                  <Zap className="w-3 h-3" />
                  Drip
                </Badge>
              )}
              <Badge 
                variant="outline" 
                className={cn("gap-1.5 text-[11px] px-2 py-0.5 font-medium border", status.bgClass, status.class)}
              >
                {status.icon}
                {status.label}
              </Badge>
            </div>
            
            {/* Service Name with ID */}
            <div className="flex items-center gap-2 flex-wrap">
              {order.services?.provider_service_id && (
                <Badge variant="secondary" className="text-[10px] font-mono font-bold px-1.5 py-0 bg-muted">
                  #{order.services.provider_service_id}
                </Badge>
              )}
              <h3 className="text-sm font-semibold text-foreground leading-snug line-clamp-2">
                {order.services?.name || "Unknown Service"}
              </h3>
            </div>
          </div>
          
          {/* Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-9 w-9 shrink-0 rounded-xl hover:bg-secondary"
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() =>
                  window.open(
                    order.link.startsWith("http") ? order.link : `https://${order.link}`,
                    "_blank"
                  )
                }
                className="gap-2"
              >
                <Eye className="w-4 h-4" />
                View Link
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onCheckStatus?.(order.id)}
                disabled={isCheckingStatus}
                className="gap-2"
              >
                <RefreshCcw className="w-4 h-4" />
                Check Status
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {canEditOrder && (
                <DropdownMenuItem onClick={() => onEdit?.(order)} className="gap-2">
                  <Edit2 className="w-4 h-4" />
                  Edit Drip-Feed
                </DropdownMenuItem>
              )}

              {canRefillOrder && (
                <DropdownMenuItem
                  onClick={() => onRefill?.(order.id)}
                  className="gap-2 text-emerald-600 focus:text-emerald-600"
                >
                  <RotateCcw className="w-4 h-4" />
                  Request Refill
                </DropdownMenuItem>
              )}

              {canCancelOrder && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onCancel?.(order.id)}
                    className="gap-2 text-destructive focus:text-destructive"
                  >
                    <Ban className="w-4 h-4" />
                    Cancel Order
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Link - Improved styling */}
        <a
          href={order.link.startsWith("http") ? order.link : `https://${order.link}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs text-primary hover:text-primary/80 transition-colors group/link"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0 group-hover/link:scale-110 transition-transform" />
          <span className="truncate">{order.link}</span>
        </a>

        {/* Stats Grid - More info visible */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-secondary/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Quantity</p>
            <p className="text-base font-bold text-foreground">
              {order.quantity.toLocaleString()}
            </p>
          </div>
          <div className="bg-secondary/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Remains</p>
            <p className="text-base font-bold text-foreground">
              {order.remains?.toLocaleString() || 0}
            </p>
          </div>
          <div className="bg-secondary/50 rounded-xl p-3 text-center">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">Price</p>
            <p className="text-base font-bold text-primary">
              ${Number(order.price).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Drip-Feed Details with Effective Total */}
        {order.is_drip_feed && order.drip_runs && order.drip_interval && (() => {
          const perRunQty = order.drip_quantity_per_run || Math.floor(order.quantity / order.drip_runs);
          const effectiveTotal = perRunQty * order.drip_runs;
          const difference = order.quantity - effectiveTotal;
          
          return (
            <div className="p-3 rounded-xl bg-accent/10 border border-accent/20 space-y-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-accent shrink-0" />
                <p className="text-xs font-semibold text-accent">Drip-Feed Delivery Plan</p>
              </div>
              
              {/* Delivery breakdown grid */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-background/60 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Per Run</p>
                  <p className="text-sm font-bold text-foreground">{perRunQty.toLocaleString()}</p>
                </div>
                <div className="bg-background/60 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Runs</p>
                  <p className="text-sm font-bold text-foreground">{order.drip_runs}</p>
                </div>
                <div className="bg-background/60 rounded-lg p-2">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Interval</p>
                  <p className="text-sm font-bold text-foreground">{order.drip_interval} {order.drip_interval_unit?.slice(0, 3) || 'min'}</p>
                </div>
              </div>
              
              {/* Effective total highlight */}
              <div className="flex items-center justify-between bg-accent/20 rounded-lg px-3 py-2">
                <span className="text-[11px] font-medium text-accent">Effective Total:</span>
                <span className="text-sm font-bold text-accent">{effectiveTotal.toLocaleString()}</span>
              </div>
              
              {/* Show difference if any quantity is dropped */}
              {difference > 0 && (
                <p className="text-[10px] text-muted-foreground text-center">
                  ({difference.toLocaleString()} dropped due to rounding)
                </p>
              )}
            </div>
          );
        })()}

        {/* Error Message */}
        {order.error_message && (
          <div className="flex items-start gap-2 px-3 py-2 rounded-lg bg-destructive/10 border border-destructive/20">
            <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <p className="text-xs text-destructive">{order.error_message}</p>
          </div>
        )}

        {/* Admin Debug Details Section */}
        {isAdmin && (
          <Collapsible open={debugOpen} onOpenChange={setDebugOpen}>
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="w-full gap-2 text-xs text-muted-foreground hover:text-foreground border border-dashed border-muted-foreground/30 hover:border-muted-foreground/50"
              >
                <Bug className="w-3.5 h-3.5" />
                Debug Details (Admin)
                {debugOpen ? <ChevronUp className="w-3.5 h-3.5 ml-auto" /> : <ChevronDown className="w-3.5 h-3.5 ml-auto" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="mt-2 space-y-3">
              {/* Order IDs */}
              <div className="p-3 rounded-lg bg-muted/50 border border-muted space-y-2">
                <h4 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Server className="w-3 h-3" />
                  Order IDs
                </h4>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Internal ID:</span>
                    <code className="font-mono text-[10px] bg-background px-1.5 py-0.5 rounded">
                      {order.id.slice(0, 8)}...
                    </code>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Provider Order ID:</span>
                    <code className="font-mono text-[10px] bg-background px-1.5 py-0.5 rounded">
                      {order.provider_order_id || "N/A"}
                    </code>
                  </div>
                  {order.services?.provider_service_id && (
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Provider Service ID:</span>
                      <code className="font-mono text-[10px] bg-background px-1.5 py-0.5 rounded">
                        {order.services.provider_service_id}
                      </code>
                    </div>
                  )}
                </div>
              </div>

              {/* Drip-Feed Payload (only for drip orders) */}
              {order.is_drip_feed && (
                <div className="p-3 rounded-lg bg-muted/50 border border-muted space-y-2">
                  <h4 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground flex items-center gap-1.5">
                    <Zap className="w-3 h-3" />
                    Provider Payload Sent
                  </h4>
                  <div className="bg-background rounded p-2 overflow-x-auto">
                    <pre className="text-[10px] font-mono text-foreground whitespace-pre-wrap">
{`action: add
service: ${order.services?.provider_service_id || "N/A"}
link: ${order.link}
quantity: ${order.quantity}
runs: ${order.drip_runs || "N/A"}
interval: ${order.drip_interval ? (
  order.drip_interval_unit === "hours" ? order.drip_interval * 60 :
  order.drip_interval_unit === "days" ? order.drip_interval * 1440 :
  order.drip_interval
) : "N/A"} minutes`}
                    </pre>
                  </div>
                </div>
              )}

              {/* Drip Run Logs (only for drip orders) */}
              {order.is_drip_feed && dripRunLogs && dripRunLogs.length > 0 && (
                <div className="p-3 rounded-lg bg-muted/50 border border-muted space-y-2">
                  <h4 className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                    Drip Run Logs ({dripRunLogs.length} runs)
                  </h4>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {dripRunLogs.map((log) => (
                      <div
                        key={log.id}
                        className={cn(
                          "flex items-center justify-between text-[10px] px-2 py-1.5 rounded",
                          log.status === "completed" && "bg-emerald-500/10",
                          log.status === "started" && "bg-cyan-500/10",
                          log.status === "failed" && "bg-red-500/10",
                          log.status === "pending" && "bg-muted"
                        )}
                      >
                        <span className="font-medium">Run #{log.run_number}</span>
                        <span className="text-muted-foreground">{log.quantity_sent} qty</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[9px] px-1.5 py-0",
                            log.status === "completed" && "text-emerald-600 border-emerald-500/30",
                            log.status === "started" && "text-cyan-600 border-cyan-500/30",
                            log.status === "failed" && "text-red-600 border-red-500/30",
                            log.status === "pending" && "text-muted-foreground"
                          )}
                        >
                          {log.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Provider Response (if there's an error) */}
              {order.error_message && (
                <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 space-y-2">
                  <h4 className="text-[10px] uppercase tracking-wider font-semibold text-destructive">
                    Provider Error Response
                  </h4>
                  <div className="bg-background rounded p-2">
                    <code className="text-[10px] font-mono text-destructive break-all">
                      {order.error_message}
                    </code>
                  </div>
                </div>
              )}
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Quick Cancel Button for Drip-Feed Orders */}
        {canCancelOrder && order.is_drip_feed && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onCancel?.(order.id)}
            className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/10 hover:text-destructive"
          >
            <Ban className="w-4 h-4" />
            Cancel Drip-Feed Order
          </Button>
        )}

        {/* Quick Cancel Button for Regular Pending/Processing Orders */}
        {canCancelOrder && !order.is_drip_feed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onCancel?.(order.id)}
            className="w-full gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            <Ban className="w-3.5 h-3.5" />
            Cancel Order
          </Button>
        )}

        {/* Footer - Date */}
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <span className="text-[11px] text-muted-foreground">
            {format(new Date(order.created_at), "MMM dd, yyyy • HH:mm")}
          </span>
          {order.start_count !== null && order.start_count > 0 && (
            <span className="text-[11px] text-muted-foreground">
              Start: {order.start_count.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default OrderCard;

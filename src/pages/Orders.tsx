import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { motion } from "framer-motion";
import {
  Search,
  RefreshCw,
  ExternalLink,
  MoreHorizontal,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Loader2,
  Edit2,
  Eye,
  RotateCcw,
  Ban,
  RefreshCcw,
  Zap,
  Timer,
  Repeat,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useOrders, Order } from "@/hooks/useOrders";
import { useRefillOrder, useCancelOrder, useCheckOrderStatus } from "@/hooks/useOrderActions";
import { format } from "date-fns";
import EditOrderDialog from "@/components/orders/EditOrderDialog";
import OrderCard from "@/components/orders/OrderCard";

const statusConfig = {
  pending: {
    label: "Pending",
    icon: <Clock className="w-4 h-4" />,
    class: "status-pending",
  },
  processing: {
    label: "Processing",
    icon: <Loader2 className="w-4 h-4 animate-spin" />,
    class: "status-processing",
  },
  completed: {
    label: "Completed",
    icon: <CheckCircle className="w-4 h-4" />,
    class: "status-completed",
  },
  partial: {
    label: "Partial",
    icon: <AlertCircle className="w-4 h-4" />,
    class: "status-partial",
  },
  failed: {
    label: "Failed",
    icon: <XCircle className="w-4 h-4" />,
    class: "status-failed",
  },
  sleeping: {
    label: "Sleeping",
    icon: <Clock className="w-4 h-4" />,
    class: "bg-muted/50 text-muted-foreground border-muted",
  },
  cancelled: {
    label: "Cancelled",
    icon: <XCircle className="w-4 h-4" />,
    class: "bg-muted/50 text-muted-foreground border-muted",
  },
};

const Orders = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [refillOrderId, setRefillOrderId] = useState<string | null>(null);
  
  const { data: orders = [], isLoading, refetch, isRefetching } = useOrders();
  const refillOrder = useRefillOrder();
  const cancelOrder = useCancelOrder();
  const checkStatus = useCheckOrderStatus();

  const canEditOrder = (order: Order) => {
    return order.status === "pending" || 
      (order.status === "processing" && (order.start_count === 0 || order.start_count === null));
  };

  const canRefillOrder = (order: Order) => {
    return ['completed', 'partial'].includes(order.status);
  };

  const canCancelOrder = (order: Order) => {
    return ['pending', 'processing'].includes(order.status);
  };

  const handleRefill = () => {
    if (refillOrderId) {
      refillOrder.mutate(refillOrderId, {
        onSettled: () => setRefillOrderId(null)
      });
    }
  };

  const handleCancel = () => {
    if (cancelOrderId) {
      cancelOrder.mutate(cancelOrderId, {
        onSettled: () => setCancelOrderId(null)
      });
    }
  };

  const handleCheckStatus = (orderId: string) => {
    checkStatus.mutate(orderId);
  };

  const filteredOrders = orders.filter((order, index) => {
    const orderNumber = orders.length - index;
    const matchesSearch =
      orderNumber.toString().includes(searchQuery) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.services?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.link.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
              Orders
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Track and manage all your orders.
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 self-start sm:self-auto"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCw className={cn("w-4 h-4", isRefetching && "animate-spin")} />
            <span className="hidden sm:inline">Refresh All</span>
            <span className="sm:hidden">Refresh</span>
          </Button>
        </div>

        {/* Colorful Status Filter Buttons */}
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible scrollbar-hide">
          <Button
            variant={statusFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("all")}
            className={cn(
              "rounded-full px-3 sm:px-6 font-medium transition-all shrink-0 h-8 sm:h-9 text-xs sm:text-sm touch-manipulation",
              statusFilter === "all" 
                ? "bg-[#3b82f6] hover:bg-[#2563eb] text-white shadow-md" 
                : "hover:bg-[#3b82f6]/10 border-[#3b82f6]/30"
            )}
          >
            All
          </Button>
          <Button
            variant={statusFilter === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("pending")}
            className={cn(
              "rounded-full px-3 sm:px-6 font-medium transition-all gap-1 sm:gap-1.5 shrink-0 h-8 sm:h-9 text-xs sm:text-sm touch-manipulation",
              statusFilter === "pending" 
                ? "bg-[#c9a227] hover:bg-[#b8921f] text-white shadow-md" 
                : "hover:bg-[#c9a227]/10 border-[#c9a227]/30 text-[#c9a227]"
            )}
          >
            <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Pending
          </Button>
          <Button
            variant={statusFilter === "processing" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("processing")}
            className={cn(
              "rounded-full px-3 sm:px-6 font-medium transition-all gap-1 sm:gap-1.5 shrink-0 h-8 sm:h-9 text-xs sm:text-sm touch-manipulation",
              statusFilter === "processing" 
                ? "bg-[#06b6d4] hover:bg-[#0891b2] text-white shadow-md" 
                : "hover:bg-[#06b6d4]/10 border-[#06b6d4]/30 text-[#06b6d4]"
            )}
          >
            <Loader2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Processing
          </Button>
          <Button
            variant={statusFilter === "completed" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("completed")}
            className={cn(
              "rounded-full px-3 sm:px-6 font-medium transition-all gap-1 sm:gap-1.5 shrink-0 h-8 sm:h-9 text-xs sm:text-sm touch-manipulation",
              statusFilter === "completed" 
                ? "bg-[#22c55e] hover:bg-[#16a34a] text-white shadow-md" 
                : "hover:bg-[#22c55e]/10 border-[#22c55e]/30 text-[#22c55e]"
            )}
          >
            <CheckCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Completed
          </Button>
          <Button
            variant={statusFilter === "partial" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("partial")}
            className={cn(
              "rounded-full px-3 sm:px-6 font-medium transition-all gap-1 sm:gap-1.5 shrink-0 h-8 sm:h-9 text-xs sm:text-sm touch-manipulation",
              statusFilter === "partial" 
                ? "bg-[#f97316] hover:bg-[#ea580c] text-white shadow-md" 
                : "hover:bg-[#f97316]/10 border-[#f97316]/30 text-[#f97316]"
            )}
          >
            <AlertCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Partial
          </Button>
          <Button
            variant={statusFilter === "failed" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("failed")}
            className={cn(
              "rounded-full px-3 sm:px-6 font-medium transition-all gap-1 sm:gap-1.5 shrink-0 h-8 sm:h-9 text-xs sm:text-sm touch-manipulation",
              statusFilter === "failed" 
                ? "bg-[#dc2626] hover:bg-[#b91c1c] text-white shadow-md" 
                : "hover:bg-[#dc2626]/10 border-[#dc2626]/30 text-[#dc2626]"
            )}
          >
            <XCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Failed
          </Button>
          <Button
            variant={statusFilter === "cancelled" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter("cancelled")}
            className={cn(
              "rounded-full px-3 sm:px-6 font-medium transition-all gap-1 sm:gap-1.5 shrink-0 h-8 sm:h-9 text-xs sm:text-sm touch-manipulation",
              statusFilter === "cancelled" 
                ? "bg-[#ef4444] hover:bg-[#dc2626] text-white shadow-md" 
                : "hover:bg-[#ef4444]/10 border-[#ef4444]/30 text-[#ef4444]"
            )}
          >
            <Ban className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            Cancelled
          </Button>
        </div>

        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search orders by ID, service or link..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11 sm:h-10 text-base sm:text-sm touch-manipulation"
          />
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Mobile Card View - Show on phones and tablets */}
        {!isLoading && (
          <div className="grid gap-3 md:hidden pb-20">
            {filteredOrders.map((order) => {
              const orderNumber = orders.length - orders.findIndex(o => o.id === order.id);
              return (
                <OrderCard
                  key={order.id}
                  order={order}
                  orderNumber={orderNumber}
                  onEdit={setEditingOrder}
                  onRefill={setRefillOrderId}
                  onCancel={setCancelOrderId}
                  onCheckStatus={handleCheckStatus}
                  isCheckingStatus={checkStatus.isPending}
                />
              );
            })}
            {filteredOrders.length === 0 && (
              <div className="text-center py-12 bg-card rounded-xl border border-border">
                <p className="text-muted-foreground">No orders found.</p>
              </div>
            )}
          </div>
        )}

        {/* Desktop Table View - Only on larger screens */}
        {!isLoading && (
          <div className="rounded-xl bg-card border border-border shadow-sm overflow-hidden hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Service
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Link
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <div className="flex items-center justify-center gap-1">
                        <Repeat className="w-3 h-3" />
                        Runs
                      </div>
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <div className="flex items-center justify-center gap-1">
                        <Timer className="w-3 h-3" />
                        Interval
                      </div>
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Total<br/>Qty
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Price
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredOrders.map((order) => {
                    const status = statusConfig[order.status];
                    const orderNumber = orders.length - orders.findIndex(o => o.id === order.id);
                    
                    // Calculate drip-feed info
                    const isDrip = order.is_drip_feed && order.drip_runs && order.drip_interval;
                    const perRunQty = isDrip 
                      ? (order.drip_quantity_per_run || Math.floor(order.quantity / order.drip_runs!))
                      : order.quantity;
                    const totalQuantity = isDrip 
                      ? perRunQty * order.drip_runs!
                      : order.quantity;
                    
                    // Calculate completed runs
                    const delivered = order.quantity - (order.remains || 0);
                    const completedRuns = isDrip 
                      ? Math.min(Math.ceil(delivered / perRunQty), order.drip_runs!)
                      : null;
                    
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-muted/20 transition-colors"
                      >
                        {/* Order ID Column */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-primary text-sm">
                                #{orderNumber}
                              </span>
                              {order.is_drip_feed && (
                                <Badge className="text-[10px] px-1.5 py-0.5 h-5 bg-accent/10 text-accent border-accent/30 gap-0.5">
                                  <Zap className="w-2.5 h-2.5" />
                                  Drip
                                </Badge>
                              )}
                            </div>
                            <span className="text-[11px] text-muted-foreground">
                              {format(new Date(order.created_at), "MMM dd, yyyy")}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {format(new Date(order.created_at), "HH:mm")}
                            </span>
                          </div>
                        </td>

                        {/* Service Column */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-1 max-w-[180px]">
                            {order.services?.provider_service_id && (
                              <Badge 
                                variant="secondary" 
                                className="text-[10px] font-mono w-fit px-1.5 py-0 h-4 bg-secondary/80"
                              >
                                ID {order.services.provider_service_id}
                              </Badge>
                            )}
                            <p className="text-sm font-medium text-foreground line-clamp-2 leading-tight">
                              {order.services?.name || "Unknown Service"}
                            </p>
                          </div>
                        </td>

                        {/* Link Column */}
                        <td className="px-4 py-4">
                          <a
                            href={order.link.startsWith("http") ? order.link : `https://${order.link}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 hover:underline transition-colors group"
                          >
                            <span className="truncate max-w-[120px] font-medium">
                              {order.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0].slice(0, 15)}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 opacity-60 group-hover:opacity-100" />
                          </a>
                        </td>

                        {/* Quantity Column */}
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col items-center">
                            <span className="text-sm font-bold text-foreground">
                              {perRunQty.toLocaleString()}
                            </span>
                            {isDrip && (
                              <span className="text-[10px] text-primary/70 font-medium">per run</span>
                            )}
                          </div>
                        </td>

                        {/* Runs Column */}
                        <td className="px-4 py-4 text-center">
                          {isDrip ? (
                            <Badge 
                              variant="outline" 
                              className={cn(
                                "font-mono text-xs px-2.5 py-0.5",
                                order.status === 'completed' 
                                  ? "bg-success/10 text-success border-success/30"
                                  : order.status === 'processing'
                                  ? "bg-primary/10 text-primary border-primary/30"
                                  : "bg-muted/50 text-muted-foreground border-muted"
                              )}
                            >
                              {completedRuns}/{order.drip_runs}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>

                        {/* Interval Column */}
                        <td className="px-4 py-4 text-center">
                          {isDrip ? (
                            <span className="text-sm text-foreground font-medium">
                              {order.drip_interval} {order.drip_interval_unit?.slice(0, 3) || 'min'}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>

                        {/* Total Qty Column */}
                        <td className="px-4 py-4 text-center">
                          <span className="text-sm font-semibold text-foreground">
                            {totalQuantity.toLocaleString()}
                          </span>
                        </td>

                        {/* Status Column */}
                        <td className="px-4 py-4 text-center">
                          <Badge
                            variant="outline"
                            className={cn(
                              "gap-1.5 capitalize font-medium px-2.5 py-1",
                              status.class
                            )}
                          >
                            {status.icon}
                            {status.label}
                          </Badge>
                        </td>

                        {/* Price Column */}
                        <td className="px-4 py-4 text-right">
                          <span className="text-sm font-semibold text-foreground">
                            ${Number(order.price).toFixed(4)}
                          </span>
                        </td>

                        {/* Actions Column */}
                        <td className="px-4 py-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="h-8 w-8 p-0 hover:bg-muted"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem 
                                onClick={() => window.open(order.link.startsWith("http") ? order.link : `https://${order.link}`, "_blank")}
                                className="cursor-pointer"
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Link
                              </DropdownMenuItem>
                              
                              <DropdownMenuItem 
                                onClick={() => handleCheckStatus(order.id)}
                                disabled={checkStatus.isPending}
                                className="cursor-pointer"
                              >
                                <RefreshCcw className="w-4 h-4 mr-2" />
                                Check Status
                              </DropdownMenuItem>
                              
                              <DropdownMenuSeparator />
                              
                              {canEditOrder(order) && (
                                <DropdownMenuItem 
                                  onClick={() => setEditingOrder(order)}
                                  className="cursor-pointer"
                                >
                                  <Edit2 className="w-4 h-4 mr-2" />
                                  Edit Drip-Feed
                                </DropdownMenuItem>
                              )}
                              
                              {canRefillOrder(order) && (
                                <DropdownMenuItem 
                                  onClick={() => setRefillOrderId(order.id)}
                                  className="text-success focus:text-success cursor-pointer"
                                >
                                  <RotateCcw className="w-4 h-4 mr-2" />
                                  Request Refill
                                </DropdownMenuItem>
                              )}
                              
                              {canCancelOrder(order) && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    onClick={() => setCancelOrderId(order.id)}
                                    className="text-destructive focus:text-destructive cursor-pointer"
                                  >
                                    <Ban className="w-4 h-4 mr-2" />
                                    Cancel Order
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredOrders.length === 0 && (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No orders found.</p>
              </div>
            )}
          </div>
        )}

        {/* Edit Order Dialog */}
        <EditOrderDialog
          order={editingOrder}
          open={!!editingOrder}
          onOpenChange={(open) => !open && setEditingOrder(null)}
        />

        {/* Refill Confirmation Dialog */}
        <AlertDialog open={!!refillOrderId} onOpenChange={() => setRefillOrderId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Request Refill</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to request a refill for this order? The provider will attempt to restore any dropped items.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleRefill}
                disabled={refillOrder.isPending}
                className="bg-success hover:bg-success/90"
              >
                {refillOrder.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RotateCcw className="w-4 h-4 mr-2" />
                )}
                Request Refill
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Cancel Confirmation Dialog */}
        <AlertDialog open={!!cancelOrderId} onOpenChange={() => setCancelOrderId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Order</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel this order? Any undelivered portion will be refunded to your wallet.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep Order</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleCancel}
                disabled={cancelOrder.isPending}
                className="bg-destructive hover:bg-destructive/90"
              >
                {cancelOrder.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Ban className="w-4 h-4 mr-2" />
                )}
                Cancel Order
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
};

export default Orders;

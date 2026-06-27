import { useEffect, useRef, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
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
  Package,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useOrders, Order } from "@/hooks/useOrders";
import { useRefillOrder, useCancelOrder, useCheckOrderStatus } from "@/hooks/useOrderActions";
import { format } from "date-fns";
import EditOrderDialog from "@/components/orders/EditOrderDialog";
import OrderCard from "@/components/orders/OrderCard";

const statusFilters = [
  { key: "all", label: "All Orders", color: "primary" },
  { key: "pending", label: "Pending", icon: Clock, color: "warning" },
  { key: "processing", label: "Processing", icon: Loader2, color: "cyan" },
  { key: "completed", label: "Completed", icon: CheckCircle, color: "success" },
  { key: "partial", label: "Partial", icon: AlertCircle, color: "orange" },
  { key: "failed", label: "Failed", icon: XCircle, color: "destructive" },
  { key: "cancelled", label: "Cancelled", icon: Ban, color: "muted" },
];

const statusConfig: Record<string, { label: string; icon: React.ReactNode; class: string; dotColor: string }> = {
  pending: { 
    label: "Pending", 
    icon: <Clock className="w-3 h-3" />, 
    class: "bg-warning/10 text-warning border-warning/20",
    dotColor: "bg-warning"
  },
  processing: { 
    label: "Processing", 
    icon: <Loader2 className="w-3 h-3 animate-spin" />, 
    class: "bg-cyan/10 text-cyan border-cyan/20",
    dotColor: "bg-cyan"
  },
  completed: { 
    label: "Completed", 
    icon: <CheckCircle className="w-3 h-3" />, 
    class: "bg-success/10 text-success border-success/20",
    dotColor: "bg-success"
  },
  partial: { 
    label: "Partial", 
    icon: <AlertCircle className="w-3 h-3" />, 
    class: "bg-orange/10 text-orange border-orange/20",
    dotColor: "bg-orange"
  },
  failed: { 
    label: "Failed", 
    icon: <XCircle className="w-3 h-3" />, 
    class: "bg-destructive/10 text-destructive border-destructive/20",
    dotColor: "bg-destructive"
  },
  sleeping: { 
    label: "Sleeping", 
    icon: <Clock className="w-3 h-3" />, 
    class: "bg-muted text-muted-foreground border-muted",
    dotColor: "bg-muted-foreground"
  },
  cancelled: { 
    label: "Cancelled", 
    icon: <XCircle className="w-3 h-3" />, 
    class: "bg-muted text-muted-foreground border-muted",
    dotColor: "bg-muted-foreground"
  },
};

const Orders = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [refillOrderId, setRefillOrderId] = useState<string | null>(null);
  
  const { data: orders = [], isLoading, refetch, isRefetching } = useOrders();
  const queryClient = useQueryClient();
  const refillOrder = useRefillOrder();
  const cancelOrder = useCancelOrder();
  const checkStatus = useCheckOrderStatus();

  // Keep a stable reference for background polling without re-creating intervals
  const ordersRef = useRef<Order[]>(orders);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  const shouldAutoSync = orders.some((o) => {
    if (!['pending', 'processing'].includes(o.status)) return false;
    const ageMs = Date.now() - new Date(o.created_at).getTime();
    return ageMs < 15 * 60 * 1000; // only auto-sync recent active orders
  });

  // Auto-refresh + server-side status sync so "processing" updates faster.
  useEffect(() => {
    if (!shouldAutoSync) return;

    let cancelled = false;
    const intervalId = window.setInterval(async () => {
      if (cancelled) return;

      const current = ordersRef.current;
      const active = current
        .filter((o) => ['pending', 'processing'].includes(o.status))
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      if (active.length === 0) return;
      const newestAgeMs = Date.now() - new Date(active[0].created_at).getTime();
      if (newestAgeMs > 15 * 60 * 1000) return;

      // 1) Pull latest rows (provider_order_id may appear shortly after placing order)
      try {
        await refetch();
      } catch {
        // ignore
      }

      // 2) If provider IDs exist, ask backend to sync provider status now (silent)
      const targets = ordersRef.current
        .filter((o) => ['pending', 'processing'].includes(o.status) && !!o.provider_order_id)
        .slice(0, 2);

      if (targets.length === 0) return;

      await Promise.allSettled(
        targets.map((o) =>
          supabase.functions.invoke('check-order-status', {
            body: { order_id: o.id },
          })
        )
      );

      queryClient.invalidateQueries({ queryKey: ["orders"] });
    }, 12_000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [queryClient, refetch, shouldAutoSync]);

  const canEditOrder = (order: Order) => {
    return order.status === "pending" || 
      (order.status === "processing" && (order.start_count === 0 || order.start_count === null));
  };

  const canRefillOrder = (order: Order) => ['completed', 'partial'].includes(order.status);
  const canCancelOrder = (order: Order) => ['pending', 'processing'].includes(order.status);

  const handleRefill = () => {
    if (refillOrderId) {
      refillOrder.mutate(refillOrderId, { onSettled: () => setRefillOrderId(null) });
    }
  };

  const handleCancel = () => {
    if (cancelOrderId) {
      cancelOrder.mutate(cancelOrderId, { onSettled: () => setCancelOrderId(null) });
    }
  };

  const handleCheckStatus = (orderId: string) => checkStatus.mutate(orderId);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.order_number?.toString().includes(searchQuery) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.services?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.link.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const orderCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    completed: orders.filter(o => o.status === 'completed').length,
    partial: orders.filter(o => o.status === 'partial').length,
    failed: orders.filter(o => o.status === 'failed').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Premium Header - Soft Lavender */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/15 border border-primary/20">
              <ShoppingBag className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Order History</h1>
              <p className="text-sm text-muted-foreground">Track and manage all your orders</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 border-2 border-primary/20 hover:bg-primary/10 hover:border-primary/40 transition-all rounded-full"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCw className={cn("w-4 h-4", isRefetching && "animate-spin")} />
            Refresh
          </Button>

          {shouldAutoSync && (
            <Badge variant="secondary" className="w-fit gap-2 rounded-full">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Live updates
            </Badge>
          )}
        </div>

        {/* Premium Search - Soft styling */}
        <div className="relative max-w-lg">
          <div className="absolute inset-0 bg-primary/10 rounded-xl blur-xl opacity-50" />
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by ID, service, or link..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 border-2 border-primary/15 bg-card rounded-full focus:border-primary/40 transition-all"
            />
          </div>
        </div>

        {/* Status Filter Chips - Soft lavender */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {statusFilters.map((filter) => {
            const Icon = filter.icon;
            const isActive = statusFilter === filter.key;
            const count = orderCounts[filter.key as keyof typeof orderCounts] || 0;
            return (
              <button
                key={filter.key}
                onClick={() => setStatusFilter(filter.key)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border-2 whitespace-nowrap transition-all",
                  isActive 
                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                    : "bg-primary/5 border-primary/15 text-foreground hover:border-primary/30 hover:bg-primary/10"
                )}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {filter.label}
                <span className={cn(
                  "px-1.5 py-0.5 rounded-full text-xs font-bold",
                  isActive ? "bg-white/20" : "bg-primary/15"
                )}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
              <Loader2 className="relative w-10 h-10 animate-spin text-primary" />
            </div>
            <p className="text-muted-foreground">Loading orders...</p>
          </div>
        )}

        {/* Mobile Cards */}
        {!isLoading && (
          <div className="grid gap-3 md:hidden pb-20">
            {filteredOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  orderNumber={order.order_number}
                  onEdit={setEditingOrder}
                  onRefill={setRefillOrderId}
                  onCancel={setCancelOrderId}
                  onCheckStatus={handleCheckStatus}
                  isCheckingStatus={checkStatus.isPending}
                />
            ))}
            {filteredOrders.length === 0 && (
              <Card className="py-16 text-center border-2 border-dashed">
                <Package className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground font-medium">No orders found</p>
                <p className="text-sm text-muted-foreground/70">Try adjusting your filters</p>
              </Card>
            )}
          </div>
        )}

        {/* Desktop Table - Soft styling */}
        {!isLoading && (
          <Card className="rounded-2xl overflow-hidden hidden md:block border-2 border-primary/15 shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/30">
                    <th className="text-left px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Order
                    </th>
                    <th className="text-left px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Service
                    </th>
                    <th className="text-left px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Link
                    </th>
                    <th className="text-center px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Quantity
                    </th>
                    <th className="text-center px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      <span className="inline-flex items-center gap-1.5">
                        <Repeat className="w-3.5 h-3.5" /> Runs
                      </span>
                    </th>
                    <th className="text-center px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      <span className="inline-flex items-center gap-1.5">
                        <Timer className="w-3.5 h-3.5" /> Interval
                      </span>
                    </th>
                    <th className="text-center px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Total
                    </th>
                    <th className="text-center px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-right px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Price
                    </th>
                    <th className="text-center px-5 py-4 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {filteredOrders.map((order) => {
                    const status = statusConfig[order.status] || statusConfig.pending;
                    const isDrip = order.is_drip_feed && order.drip_runs && order.drip_interval;
                    const perRunQty = isDrip 
                      ? (order.drip_quantity_per_run || Math.floor(order.quantity / order.drip_runs!))
                      : order.quantity;
                    const totalQuantity = isDrip ? perRunQty * order.drip_runs! : order.quantity;
                    const delivered = order.quantity - (order.remains || 0);
                    const completedRuns = isDrip ? Math.min(Math.ceil(delivered / perRunQty), order.drip_runs!) : null;
                    
                    return (
                      <tr key={order.id} className="hover:bg-muted/20 transition-colors group">
                        {/* Order ID */}
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-primary text-base">#{order.order_number}</span>
                              {order.is_drip_feed && (
                                <Badge className="text-[10px] px-1.5 py-0 h-5 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30 gap-0.5">
                                  <Zap className="w-2.5 h-2.5" /> Drip
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(order.created_at), "MMM dd, yyyy")}
                            </span>
                            <span className="text-[11px] text-muted-foreground/70">
                              {format(new Date(order.created_at), "HH:mm")}
                            </span>
                          </div>
                        </td>

                        {/* Service */}
                        <td className="px-5 py-4 max-w-[200px]">
                          <div className="space-y-1">
                            {order.services?.provider_service_id && (
                              <Badge variant="secondary" className="text-[10px] font-mono font-bold px-1.5 py-0 bg-muted">
                                #{order.services.provider_service_id}
                              </Badge>
                            )}
                            <p className="text-sm font-medium text-foreground line-clamp-2">
                              {order.services?.name || (order.service_id ? "Service Deleted" : "No Service")}
                            </p>
                          </div>
                        </td>

                        {/* Link */}
                        <td className="px-5 py-4">
                          <a
                            href={order.link.startsWith("http") ? order.link : `https://${order.link}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium group/link"
                          >
                            <span className="truncate max-w-[120px]">
                              {order.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0].slice(0, 15)}
                            </span>
                            <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-50 group-hover/link:opacity-100 transition-opacity" />
                          </a>
                        </td>

                        {/* Quantity */}
                        <td className="px-5 py-4 text-center">
                          <div className="flex flex-col items-center">
                            <span className="text-sm font-bold">{perRunQty.toLocaleString()}</span>
                            {isDrip && <span className="text-[10px] text-muted-foreground">per run</span>}
                          </div>
                        </td>

                        {/* Runs */}
                        <td className="px-5 py-4 text-center">
                          {isDrip ? (
                            <Badge variant="outline" className={cn(
                              "font-mono text-xs px-2 py-1",
                              order.status === 'completed' ? "bg-success/10 text-success border-success/30"
                              : order.status === 'processing' ? "bg-cyan/10 text-cyan border-cyan/30"
                              : "bg-muted/50 text-muted-foreground border-border"
                            )}>
                              {completedRuns}/{order.drip_runs}
                            </Badge>
                          ) : <span className="text-muted-foreground/50">—</span>}
                        </td>

                        {/* Interval */}
                        <td className="px-5 py-4 text-center">
                          {isDrip ? (
                            <span className="text-sm font-medium">{order.drip_interval} {order.drip_interval_unit?.slice(0, 3) || 'min'}</span>
                          ) : <span className="text-muted-foreground/50">—</span>}
                        </td>

                        {/* Total Qty */}
                        <td className="px-5 py-4 text-center">
                          <span className="text-sm font-bold">{totalQuantity.toLocaleString()}</span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4 text-center">
                          <Badge variant="outline" className={cn("gap-1.5 px-2.5 py-1 text-xs font-medium", status.class)}>
                            <span className={cn("w-1.5 h-1.5 rounded-full", status.dotColor)} />
                            {status.label}
                          </Badge>
                        </td>

                        {/* Price */}
                        <td className="px-5 py-4 text-right">
                          <span className="text-sm font-bold text-foreground">${Number(order.price).toFixed(4)}</span>
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-70 group-hover:opacity-100 transition-opacity">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem onClick={() => window.open(order.link.startsWith("http") ? order.link : `https://${order.link}`, "_blank")}>
                                <Eye className="w-4 h-4 mr-2" /> View Link
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleCheckStatus(order.id)} disabled={checkStatus.isPending}>
                                <RefreshCcw className="w-4 h-4 mr-2" /> Check Status
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {canEditOrder(order) && (
                                <DropdownMenuItem onClick={() => setEditingOrder(order)}>
                                  <Edit2 className="w-4 h-4 mr-2" /> Edit Order
                                </DropdownMenuItem>
                              )}
                              {canRefillOrder(order) && (
                                <DropdownMenuItem onClick={() => setRefillOrderId(order.id)} className="text-success focus:text-success">
                                  <RotateCcw className="w-4 h-4 mr-2" /> Request Refill
                                </DropdownMenuItem>
                              )}
                              {canCancelOrder(order) && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => setCancelOrderId(order.id)} className="text-destructive focus:text-destructive">
                                    <Ban className="w-4 h-4 mr-2" /> Cancel Order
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
              <div className="py-20 text-center">
                <Package className="w-14 h-14 mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-lg font-medium text-muted-foreground">No orders found</p>
                <p className="text-sm text-muted-foreground/70 mt-1">Try adjusting your search or filters</p>
              </div>
            )}
          </Card>
        )}

        {/* Edit Dialog */}
        <EditOrderDialog
          order={editingOrder}
          open={!!editingOrder}
          onOpenChange={(open) => !open && setEditingOrder(null)}
        />

        {/* Refill Dialog */}
        <AlertDialog open={!!refillOrderId} onOpenChange={() => setRefillOrderId(null)}>
          <AlertDialogContent className="border-2">
            <AlertDialogHeader>
              <AlertDialogTitle>Request Refill</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to request a refill for this order?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-2">Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRefill} disabled={refillOrder.isPending} className="bg-success hover:bg-success/90 border-2 border-success">
                {refillOrder.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RotateCcw className="w-4 h-4 mr-2" />}
                Request Refill
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Cancel Dialog */}
        <AlertDialog open={!!cancelOrderId} onOpenChange={() => setCancelOrderId(null)}>
          <AlertDialogContent className="border-2">
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Order</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure? Undelivered portion will be refunded to your wallet.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="border-2">Keep Order</AlertDialogCancel>
              <AlertDialogAction onClick={handleCancel} disabled={cancelOrder.isPending} className="bg-destructive hover:bg-destructive/90 border-2 border-destructive">
                {cancelOrder.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Ban className="w-4 h-4 mr-2" />}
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

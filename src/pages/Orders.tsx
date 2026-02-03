import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useOrders, Order } from "@/hooks/useOrders";
import { useRefillOrder, useCancelOrder, useCheckOrderStatus } from "@/hooks/useOrderActions";
import { format } from "date-fns";
import EditOrderDialog from "@/components/orders/EditOrderDialog";
import OrderCard from "@/components/orders/OrderCard";

const statusFilters = [
  { key: "all", label: "All", color: "primary" },
  { key: "pending", label: "Pending", icon: Clock, color: "warning" },
  { key: "processing", label: "Processing", icon: Loader2, color: "cyan" },
  { key: "completed", label: "Completed", icon: CheckCircle, color: "success" },
  { key: "partial", label: "Partial", icon: AlertCircle, color: "orange" },
  { key: "failed", label: "Failed", icon: XCircle, color: "destructive" },
  { key: "cancelled", label: "Cancelled", icon: Ban, color: "destructive" },
];

const statusConfig: Record<string, { label: string; icon: React.ReactNode; class: string }> = {
  pending: { label: "Pending", icon: <Clock className="w-3.5 h-3.5" />, class: "bg-warning/10 text-warning border-warning/30" },
  processing: { label: "Processing", icon: <Loader2 className="w-3.5 h-3.5" />, class: "bg-cyan/10 text-cyan border-cyan/30" },
  completed: { label: "Completed", icon: <CheckCircle className="w-3.5 h-3.5" />, class: "bg-success/10 text-success border-success/30" },
  partial: { label: "Partial", icon: <AlertCircle className="w-3.5 h-3.5" />, class: "bg-orange/10 text-orange border-orange/30" },
  failed: { label: "Failed", icon: <XCircle className="w-3.5 h-3.5" />, class: "bg-destructive/10 text-destructive border-destructive/30" },
  sleeping: { label: "Sleeping", icon: <Clock className="w-3.5 h-3.5" />, class: "bg-muted text-muted-foreground border-muted" },
  cancelled: { label: "Cancelled", icon: <XCircle className="w-3.5 h-3.5" />, class: "bg-muted text-muted-foreground border-muted" },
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

  const filteredOrders = orders.filter((order, index) => {
    const orderNumber = orders.length - index;
    const matchesSearch =
      orderNumber.toString().includes(searchQuery) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.services?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.link.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Orders</h1>
            <p className="text-sm text-muted-foreground">Track and manage all your orders.</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCw className={cn("w-4 h-4", isRefetching && "animate-spin")} />
            Refresh All
          </Button>
        </div>

        {/* Status Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {statusFilters.map((filter) => {
            const Icon = filter.icon;
            const isActive = statusFilter === filter.key;
            return (
              <button
                key={filter.key}
                onClick={() => setStatusFilter(filter.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border-2 whitespace-nowrap",
                  isActive 
                    ? filter.color === "primary" ? "bg-primary text-primary-foreground border-primary"
                    : filter.color === "warning" ? "bg-warning text-warning-foreground border-warning"
                    : filter.color === "cyan" ? "bg-cyan text-white border-cyan"
                    : filter.color === "success" ? "bg-success text-success-foreground border-success"
                    : filter.color === "orange" ? "bg-orange text-white border-orange"
                    : "bg-destructive text-destructive-foreground border-destructive"
                    : "bg-card border-border text-foreground hover:border-primary/50"
                )}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search orders by ID, service or link..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-11"
          />
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        )}

        {/* Mobile Cards */}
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
              <Card className="py-12 text-center">
                <Package className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No orders found.</p>
              </Card>
            )}
          </div>
        )}

        {/* Desktop Table */}
        {!isLoading && (
          <Card className="rounded-xl overflow-hidden hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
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
                      <span className="flex items-center justify-center gap-1">
                        <Repeat className="w-3 h-3" /> Runs
                      </span>
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      <span className="flex items-center justify-center gap-1">
                        <Timer className="w-3 h-3" /> Interval
                      </span>
                    </th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Total Qty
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
                    const status = statusConfig[order.status] || statusConfig.pending;
                    const orderNumber = orders.length - orders.findIndex(o => o.id === order.id);
                    
                    const isDrip = order.is_drip_feed && order.drip_runs && order.drip_interval;
                    const perRunQty = isDrip 
                      ? (order.drip_quantity_per_run || Math.floor(order.quantity / order.drip_runs!))
                      : order.quantity;
                    const totalQuantity = isDrip ? perRunQty * order.drip_runs! : order.quantity;
                    const delivered = order.quantity - (order.remains || 0);
                    const completedRuns = isDrip ? Math.min(Math.ceil(delivered / perRunQty), order.drip_runs!) : null;
                    
                    return (
                      <tr key={order.id} className="hover:bg-muted/30">
                        {/* Order ID */}
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-primary">#{orderNumber}</span>
                              {order.is_drip_feed && (
                                <Badge className="text-[10px] px-1.5 py-0 h-5 bg-purple/10 text-purple border-purple/30 gap-0.5">
                                  <Zap className="w-2.5 h-2.5" /> Drip
                                </Badge>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(order.created_at), "MMM dd, yyyy")}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(order.created_at), "HH:mm")}
                            </span>
                          </div>
                        </td>

                        {/* Service */}
                        <td className="px-4 py-4 max-w-[160px]">
                          <p className="text-sm font-medium text-foreground line-clamp-2">
                            {order.services?.name || "Unknown Service"}
                          </p>
                        </td>

                        {/* Link */}
                        <td className="px-4 py-4">
                          <a
                            href={order.link.startsWith("http") ? order.link : `https://${order.link}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                          >
                            <span className="truncate max-w-[100px]">
                              {order.link.replace(/^https?:\/\/(www\.)?/, '').split('/')[0].slice(0, 12)}
                            </span>
                            <ExternalLink className="w-3 h-3 flex-shrink-0" />
                          </a>
                        </td>

                        {/* Quantity */}
                        <td className="px-4 py-4 text-center">
                          <span className="text-sm font-bold">{perRunQty.toLocaleString()}</span>
                          {isDrip && <span className="block text-[10px] text-muted-foreground">per run</span>}
                        </td>

                        {/* Runs */}
                        <td className="px-4 py-4 text-center">
                          {isDrip ? (
                            <Badge variant="outline" className={cn(
                              "font-mono text-xs",
                              order.status === 'completed' ? "bg-success/10 text-success border-success/30"
                              : order.status === 'processing' ? "bg-cyan/10 text-cyan border-cyan/30"
                              : "bg-muted text-muted-foreground"
                            )}>
                              {completedRuns}/{order.drip_runs}
                            </Badge>
                          ) : <span className="text-muted-foreground">—</span>}
                        </td>

                        {/* Interval */}
                        <td className="px-4 py-4 text-center">
                          {isDrip ? (
                            <span className="text-sm">{order.drip_interval} {order.drip_interval_unit?.slice(0, 3) || 'min'}</span>
                          ) : <span className="text-muted-foreground">—</span>}
                        </td>

                        {/* Total Qty */}
                        <td className="px-4 py-4 text-center">
                          <span className="text-sm font-semibold">{totalQuantity.toLocaleString()}</span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-4 text-center">
                          <Badge variant="outline" className={cn("gap-1 px-2 py-1", status.class)}>
                            {status.icon}
                            {status.label}
                          </Badge>
                        </td>

                        {/* Price */}
                        <td className="px-4 py-4 text-right">
                          <span className="text-sm font-semibold">${Number(order.price).toFixed(4)}</span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-4 text-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-44">
                              <DropdownMenuItem onClick={() => window.open(order.link.startsWith("http") ? order.link : `https://${order.link}`, "_blank")}>
                                <Eye className="w-4 h-4 mr-2" /> View Link
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleCheckStatus(order.id)} disabled={checkStatus.isPending}>
                                <RefreshCcw className="w-4 h-4 mr-2" /> Check Status
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {canEditOrder(order) && (
                                <DropdownMenuItem onClick={() => setEditingOrder(order)}>
                                  <Edit2 className="w-4 h-4 mr-2" /> Edit
                                </DropdownMenuItem>
                              )}
                              {canRefillOrder(order) && (
                                <DropdownMenuItem onClick={() => setRefillOrderId(order.id)} className="text-success">
                                  <RotateCcw className="w-4 h-4 mr-2" /> Refill
                                </DropdownMenuItem>
                              )}
                              {canCancelOrder(order) && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => setCancelOrderId(order.id)} className="text-destructive">
                                    <Ban className="w-4 h-4 mr-2" /> Cancel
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
              <div className="py-16 text-center">
                <Package className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No orders found.</p>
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
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Request Refill</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to request a refill for this order?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleRefill} disabled={refillOrder.isPending} className="bg-success hover:bg-success/90">
                {refillOrder.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RotateCcw className="w-4 h-4 mr-2" />}
                Request Refill
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Cancel Dialog */}
        <AlertDialog open={!!cancelOrderId} onOpenChange={() => setCancelOrderId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Order</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure? Undelivered portion will be refunded.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep Order</AlertDialogCancel>
              <AlertDialogAction onClick={handleCancel} disabled={cancelOrder.isPending} className="bg-destructive hover:bg-destructive/90">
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

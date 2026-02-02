import { useOrders, Order } from "@/hooks/useOrders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, MessageCircle, Package, FileText, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const statusColors: Record<string, string> = {
  pending: "bg-warning/20 text-warning border-2 border-warning/40",
  processing: "bg-primary/20 text-primary border-2 border-primary/40",
  completed: "bg-success/20 text-success border-2 border-success/40",
  partial: "bg-accent/20 text-accent border-2 border-accent/40",
  failed: "bg-destructive/20 text-destructive border-2 border-destructive/40",
  cancelled: "bg-muted text-muted-foreground border-2 border-border",
};

const RecentOrdersSidebar = () => {
  const { data: orders = [], isLoading } = useOrders();
  const navigate = useNavigate();

  const recentOrders = orders.slice(0, 5);

  if (isLoading) {
    return (
      <div className="rounded-xl border-2 border-border bg-card shadow-lg">
        <div className="p-4 border-b-2 border-border bg-primary/5">
          <h3 className="font-bold text-foreground text-sm tracking-wide uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Your Recent Orders
          </h3>
        </div>
        <div className="p-3 sm:p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 sm:h-32 bg-muted/50 animate-pulse rounded-lg border-2 border-border" />
          ))}
        </div>
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="rounded-xl border-2 border-border bg-card shadow-lg">
        <div className="p-4 border-b-2 border-border bg-primary/5">
          <h3 className="font-bold text-foreground text-sm tracking-wide uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary" />
            Your Recent Orders
          </h3>
        </div>
        <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center px-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-primary/50" />
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground font-medium">No orders yet</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Place your first order to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-border bg-card shadow-lg overflow-hidden">
      <div className="p-4 border-b-2 border-border bg-primary/5">
        <h3 className="font-bold text-foreground uppercase tracking-wide text-xs sm:text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-primary" />
          Your Recent Orders
        </h3>
      </div>

      <div className="divide-y-2 divide-border max-h-[400px] sm:max-h-[600px] overflow-y-auto">
        {recentOrders.map((order, index) => (
          <OrderItem key={order.id} order={order} orderNumber={orders.length - index} />
        ))}
      </div>

      {orders.length > 5 && (
        <div className="p-3 border-t-2 border-border bg-primary/5">
          <Button
            variant="outline"
            size="sm"
            className="w-full text-primary text-xs sm:text-sm h-9 font-semibold border-2 border-primary hover:bg-primary hover:text-primary-foreground gap-2 transition-all"
            onClick={() => navigate("/dashboard/orders")}
          >
            View All Orders
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

const OrderItem = ({ order, orderNumber }: { order: Order; orderNumber: number }) => {
  const navigate = useNavigate();

  return (
    <div className="p-3 sm:p-4 space-y-2 sm:space-y-3 hover:bg-primary/5 transition-colors bg-card">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-primary/10 border-2 border-primary/30">
            <FileText className="w-3 h-3 text-primary" />
            <span className="font-mono font-bold text-primary text-[10px] sm:text-xs">
              #{orderNumber}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="font-bold text-foreground text-xs sm:text-sm">₹{order.price.toFixed(2)}</span>
          <Badge className={cn("text-[10px] sm:text-xs capitalize rounded-md px-1.5 sm:px-2 font-semibold", statusColors[order.status || "pending"])}>
            {order.status}
          </Badge>
        </div>
      </div>

      {/* Link */}
      <a
        href={order.link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[10px] sm:text-xs text-primary hover:text-primary/80 hover:underline flex items-center gap-1 truncate font-medium p-2 rounded-lg bg-primary/5 border border-primary/20"
      >
        <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
        <span className="truncate">{order.link}</span>
      </a>

      {/* Quantity + Service with ID */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <Badge className="text-[10px] sm:text-xs font-bold bg-primary/20 text-primary border-2 border-primary/40 px-1.5 sm:px-2">
          {order.quantity.toLocaleString()}
        </Badge>
        {order.services?.provider_service_id && (
          <Badge variant="secondary" className="text-[9px] sm:text-[10px] font-mono px-1 py-0 bg-muted border-2 border-border">
            #{order.services.provider_service_id}
          </Badge>
        )}
        <span className="text-[10px] sm:text-sm text-muted-foreground line-clamp-1 font-medium">
          {order.services?.name || "Service"}
        </span>
      </div>

      {/* Support Button */}
      <Button
        variant="outline"
        size="sm"
        className="w-full gap-1.5 sm:gap-2 h-8 sm:h-9 text-[10px] sm:text-sm border-2 border-border text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary font-semibold transition-all"
        onClick={() => navigate("/dashboard/support")}
      >
        <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4" />
        Support
      </Button>

      {/* Date */}
      <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">
        Ordered: {format(new Date(order.created_at), "dd MMM yyyy - hh:mm a")}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2 border-t-2 border-border">
        <div className="p-2 rounded-lg bg-muted/50 border-2 border-border text-center">
          <span className="text-[9px] sm:text-xs text-muted-foreground block font-medium">Start</span>
          <span className="text-xs sm:text-sm font-bold text-foreground">{order.start_count || 0}</span>
        </div>
        <div className="p-2 rounded-lg bg-primary/10 border-2 border-primary/30 text-center">
          <span className="text-[9px] sm:text-xs text-muted-foreground block font-medium">Remains</span>
          <span className="text-xs sm:text-sm font-bold text-primary">{order.remains || 0}</span>
        </div>
        <div className="p-2 rounded-lg bg-muted/50 border-2 border-border text-center">
          <span className="text-[9px] sm:text-xs text-muted-foreground block font-medium">End</span>
          <span className="text-xs sm:text-sm font-bold text-foreground">
            {(order.start_count || 0) + order.quantity - (order.remains || 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecentOrdersSidebar;

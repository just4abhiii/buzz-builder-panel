import { useOrders, Order } from "@/hooks/useOrders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, MessageCircle, Package, FileText } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500 text-white",
  processing: "bg-blue-500 text-white",
  completed: "bg-green-500 text-white",
  partial: "bg-orange-500 text-white",
  failed: "bg-red-500 text-white",
  cancelled: "bg-gray-500 text-white",
};

const RecentOrdersSidebar = () => {
  const { data: orders = [], isLoading } = useOrders();
  const navigate = useNavigate();

  const recentOrders = orders.slice(0, 5);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <div className="p-3 sm:p-4 border-b border-border">
          <h3 className="font-semibold text-foreground text-sm sm:text-base">YOUR RECENT ORDERS</h3>
        </div>
        <div className="p-3 sm:p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 sm:h-32 bg-muted/50 animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <div className="p-3 sm:p-4 border-b border-border">
          <h3 className="font-semibold text-foreground text-sm sm:text-base">YOUR RECENT ORDERS</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center px-4">
          <Package className="w-10 h-10 sm:w-12 sm:h-12 text-muted-foreground/30 mb-3" />
          <p className="text-xs sm:text-sm text-muted-foreground">No orders yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="p-3 sm:p-4 border-b border-border">
        <h3 className="font-semibold text-foreground uppercase tracking-wide text-xs sm:text-sm">
          Your Recent Orders
        </h3>
      </div>

      <div className="divide-y divide-border max-h-[400px] sm:max-h-[600px] overflow-y-auto">
        {recentOrders.map((order, index) => (
          <OrderItem key={order.id} order={order} orderNumber={orders.length - index} />
        ))}
      </div>

      {orders.length > 5 && (
        <div className="p-2 sm:p-3 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-primary text-xs sm:text-sm h-8 sm:h-9"
            onClick={() => navigate("/dashboard/orders")}
          >
            View All Orders
          </Button>
        </div>
      )}
    </div>
  );
};

const OrderItem = ({ order, orderNumber }: { order: Order; orderNumber: number }) => {
  const navigate = useNavigate();

  return (
    <div className="p-3 sm:p-4 space-y-2 sm:space-y-3">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-primary/10 border border-primary/20">
            <FileText className="w-3 h-3 text-primary" />
            <span className="font-mono font-bold text-primary text-[10px] sm:text-xs">
              #{orderNumber}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <span className="font-bold text-foreground text-xs sm:text-sm">₹{order.price.toFixed(2)}</span>
          <Badge className={cn("text-[10px] sm:text-xs capitalize rounded-md px-1.5 sm:px-2", statusColors[order.status || "pending"])}>
            {order.status}
          </Badge>
        </div>
      </div>

      {/* Link */}
      <a
        href={order.link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[10px] sm:text-xs text-primary hover:underline flex items-center gap-1 truncate"
      >
        <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
        <span className="truncate">{order.link}</span>
      </a>

      {/* Quantity + Service with ID */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <Badge variant="outline" className="text-[10px] sm:text-xs font-bold bg-primary/10 text-primary border-primary/30 px-1.5 sm:px-2">
          {order.quantity.toLocaleString()}
        </Badge>
        {order.services?.provider_service_id && (
          <Badge variant="secondary" className="text-[9px] sm:text-[10px] font-mono px-1 py-0 bg-muted">
            #{order.services.provider_service_id}
          </Badge>
        )}
        <span className="text-[10px] sm:text-sm text-muted-foreground line-clamp-1">
          {order.services?.name || "Service"}
        </span>
      </div>

      {/* Support Button */}
      <Button
        variant="outline"
        size="sm"
        className="w-full gap-1.5 sm:gap-2 h-7 sm:h-9 text-[10px] sm:text-sm border-primary/30 text-primary hover:bg-primary/10"
        onClick={() => navigate("/dashboard/support")}
      >
        <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4" />
        Support
      </Button>

      {/* Date */}
      <p className="text-[10px] sm:text-xs text-muted-foreground">
        Ordered: {format(new Date(order.created_at), "dd MMM yyyy - hh:mm a")}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2 border-t border-border">
        <div>
          <span className="text-[10px] sm:text-xs text-muted-foreground block">Start:</span>
          <span className="text-[10px] sm:text-sm font-semibold text-foreground">{order.start_count || 0}</span>
        </div>
        <div>
          <span className="text-[10px] sm:text-xs text-muted-foreground block">Remains:</span>
          <span className="text-[10px] sm:text-sm font-semibold text-foreground">{order.remains || 0}</span>
        </div>
        <div>
          <span className="text-[10px] sm:text-xs text-muted-foreground block">End:</span>
          <span className="text-[10px] sm:text-sm font-semibold text-foreground">
            {(order.start_count || 0) + order.quantity - (order.remains || 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecentOrdersSidebar;

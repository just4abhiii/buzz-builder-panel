import { useOrders, Order } from "@/hooks/useOrders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, MessageCircle, Package } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  processing: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  completed: "bg-green-500/10 text-green-600 border-green-500/20",
  partial: "bg-orange-500/10 text-orange-600 border-orange-500/20",
  failed: "bg-red-500/10 text-red-600 border-red-500/20",
  cancelled: "bg-muted text-muted-foreground border-border",
};

const RecentOrdersSidebar = () => {
  const { data: orders = [], isLoading } = useOrders();
  const navigate = useNavigate();

  const recentOrders = orders.slice(0, 5);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-semibold text-foreground mb-4">Your Recent Orders</h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-muted/50 animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-semibold text-foreground mb-4">Your Recent Orders</h3>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Package className="w-10 h-10 text-muted-foreground/50 mb-2" />
          <p className="text-sm text-muted-foreground">No orders yet</p>
          <p className="text-xs text-muted-foreground/70">Your orders will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="p-4 border-b border-border bg-muted/30">
        <h3 className="font-semibold text-foreground">Your Recent Orders</h3>
      </div>

      <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
        {recentOrders.map((order) => (
          <OrderItem key={order.id} order={order} />
        ))}
      </div>

      {orders.length > 5 && (
        <div className="p-3 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-primary hover:text-primary"
            onClick={() => navigate("/dashboard/orders")}
          >
            View All Orders
          </Button>
        </div>
      )}
    </div>
  );
};

const OrderItem = ({ order }: { order: Order }) => {
  const navigate = useNavigate();

  return (
    <div className="p-3 hover:bg-muted/30 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-sm font-medium text-foreground">
            #{order.id.slice(0, 7)}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-semibold text-sm text-primary">
            ₹{order.price.toFixed(2)}
          </span>
          <Badge
            variant="outline"
            className={cn("text-xs capitalize", statusColors[order.status || "pending"])}
          >
            {order.status}
          </Badge>
        </div>
      </div>

      {/* Link */}
      <a
        href={order.link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-primary hover:underline flex items-center gap-1 mb-2 truncate"
      >
        <ExternalLink className="w-3 h-3 shrink-0" />
        <span className="truncate">{order.link}</span>
      </a>

      {/* Service */}
      <div className="flex items-center gap-2 mb-2">
        <Badge variant="secondary" className="text-xs font-normal">
          {order.quantity.toLocaleString()}
        </Badge>
        <span className="text-xs text-muted-foreground line-clamp-1">
          {order.services?.name || "Service"}
        </span>
      </div>

      {/* Support Button */}
      <Button
        variant="outline"
        size="sm"
        className="w-full gap-2 h-8 text-xs"
        onClick={() => navigate("/dashboard/support")}
      >
        <MessageCircle className="w-3 h-3" />
        Support
      </Button>

      {/* Date & Stats */}
      <div className="mt-2 pt-2 border-t border-border/50">
        <p className="text-xs text-muted-foreground mb-1.5">
          Ordered: {format(new Date(order.created_at), "dd MMM yyyy - hh:mm a")}
        </p>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <span className="text-muted-foreground block">Start Count:</span>
            <span className="font-medium text-foreground">{order.start_count || 0}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">Remains:</span>
            <span className="font-medium text-foreground">{order.remains || 0}</span>
          </div>
          <div>
            <span className="text-muted-foreground block">End Count:</span>
            <span className="font-medium text-foreground">
              {(order.start_count || 0) + order.quantity - (order.remains || 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecentOrdersSidebar;

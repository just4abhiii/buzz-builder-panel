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
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground">YOUR RECENT ORDERS</h3>
        </div>
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-muted/50 animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card">
        <div className="p-4 border-b border-border">
          <h3 className="font-semibold text-foreground">YOUR RECENT ORDERS</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Package className="w-12 h-12 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">No orders yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground uppercase tracking-wide text-sm">
          Your Recent Orders
        </h3>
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
            className="w-full text-primary"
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
    <div className="p-4 space-y-3">
      {/* Header Row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-muted-foreground" />
          <span className="font-mono font-bold text-foreground">
            {order.id.slice(0, 7)}
          </span>
          <span className="text-muted-foreground">■</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-foreground">₹{order.price.toFixed(2)}</span>
          <Badge className={cn("text-xs capitalize rounded-md", statusColors[order.status || "pending"])}>
            {order.status}
          </Badge>
        </div>
      </div>

      {/* Link */}
      <a
        href={order.link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-primary hover:underline flex items-center gap-1 truncate"
      >
        <ExternalLink className="w-3 h-3 shrink-0" />
        <span className="truncate">{order.link}</span>
      </a>

      {/* Quantity + Service */}
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-xs font-bold bg-primary/10 text-primary border-primary/30">
          {order.quantity.toLocaleString()}
        </Badge>
        <span className="text-sm text-muted-foreground line-clamp-1">
          {order.services?.name || "Service"}
        </span>
      </div>

      {/* Support Button */}
      <Button
        variant="outline"
        size="sm"
        className="w-full gap-2 h-9 text-sm border-primary/30 text-primary hover:bg-primary/10"
        onClick={() => navigate("/dashboard/support")}
      >
        <MessageCircle className="w-4 h-4" />
        Support
      </Button>

      {/* Date */}
      <p className="text-xs text-muted-foreground">
        Ordered: {format(new Date(order.created_at), "dd MMMM yyyy - hh:mm a")}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border">
        <div>
          <span className="text-xs text-muted-foreground block">Start Count:</span>
          <span className="text-sm font-semibold text-foreground">{order.start_count || 0}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">Remains:</span>
          <span className="text-sm font-semibold text-foreground">{order.remains || 0}</span>
        </div>
        <div>
          <span className="text-xs text-muted-foreground block">End Count:</span>
          <span className="text-sm font-semibold text-foreground">
            {(order.start_count || 0) + order.quantity - (order.remains || 0)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RecentOrdersSidebar;

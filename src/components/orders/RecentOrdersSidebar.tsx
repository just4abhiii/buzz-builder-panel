import { useOrders, Order } from "@/hooks/useOrders";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, MessageCircle, Package, ArrowRight, Clock } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

const statusConfig: Record<string, { bg: string; text: string; dot: string }> = {
  pending: { bg: "bg-yellow-500/10", text: "text-yellow-600", dot: "bg-yellow-500" },
  processing: { bg: "bg-blue-500/10", text: "text-blue-600", dot: "bg-blue-500 animate-pulse" },
  completed: { bg: "bg-green-500/10", text: "text-green-600", dot: "bg-green-500" },
  partial: { bg: "bg-orange-500/10", text: "text-orange-600", dot: "bg-orange-500" },
  failed: { bg: "bg-red-500/10", text: "text-red-600", dot: "bg-red-500" },
  cancelled: { bg: "bg-muted", text: "text-muted-foreground", dot: "bg-muted-foreground" },
};

const RecentOrdersSidebar = () => {
  const { data: orders = [], isLoading } = useOrders();
  const navigate = useNavigate();

  const recentOrders = orders.slice(0, 5);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-muted/30 overflow-hidden">
        <div className="p-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
          <h3 className="font-semibold text-foreground">Your Recent Orders</h3>
        </div>
        <div className="p-4 space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-muted/50 animate-pulse rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-muted/30 overflow-hidden">
        <div className="p-4 border-b border-border bg-gradient-to-r from-primary/5 to-transparent">
          <h3 className="font-semibold text-foreground">Your Recent Orders</h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-center px-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-primary/50" />
          </div>
          <p className="text-sm font-medium text-muted-foreground">No orders yet</p>
          <p className="text-xs text-muted-foreground/70 mt-1">Your orders will appear here</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-muted/30 overflow-hidden">
      <div className="p-4 border-b border-border bg-gradient-to-r from-violet-500/10 via-purple-500/5 to-transparent">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Clock className="w-4 h-4 text-violet-500" />
          Your Recent Orders
        </h3>
      </div>

      <div className="divide-y divide-border/50 max-h-[550px] overflow-y-auto">
        {recentOrders.map((order) => (
          <OrderItem key={order.id} order={order} />
        ))}
      </div>

      {orders.length > 5 && (
        <div className="p-3 border-t border-border bg-muted/30">
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-primary hover:text-primary gap-2 group"
            onClick={() => navigate("/dashboard/orders")}
          >
            View All Orders
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      )}
    </div>
  );
};

const OrderItem = ({ order }: { order: Order }) => {
  const navigate = useNavigate();
  const config = statusConfig[order.status || "pending"];

  return (
    <div className="p-4 hover:bg-muted/30 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold text-foreground bg-muted px-2 py-0.5 rounded">
            #{order.id.slice(0, 7)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
            ₹{order.price.toFixed(2)}
          </span>
          <Badge
            variant="outline"
            className={cn("text-xs capitalize border-0 gap-1.5", config.bg, config.text)}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", config.dot)} />
            {order.status}
          </Badge>
        </div>
      </div>

      {/* Link */}
      <a
        href={order.link}
        target="_blank"
        rel="noopener noreferrer"
        className="text-xs text-primary hover:underline flex items-center gap-1 mb-2 truncate group"
      >
        <ExternalLink className="w-3 h-3 shrink-0 group-hover:scale-110 transition-transform" />
        <span className="truncate">{order.link}</span>
      </a>

      {/* Service */}
      <div className="flex items-center gap-2 mb-3">
        <Badge className="text-xs font-semibold bg-gradient-to-r from-violet-500 to-purple-600 text-white border-0">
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
        className="w-full gap-2 h-8 text-xs rounded-lg border-dashed hover:border-solid hover:bg-primary/5 hover:text-primary hover:border-primary/50 transition-all"
        onClick={() => navigate("/dashboard/support")}
      >
        <MessageCircle className="w-3 h-3" />
        Get Support
      </Button>

      {/* Stats Grid */}
      <div className="mt-3 pt-3 border-t border-border/30">
        <p className="text-[10px] text-muted-foreground mb-2">
          {format(new Date(order.created_at), "dd MMM yyyy - hh:mm a")}
        </p>
        <div className="grid grid-cols-3 gap-2">
          <StatBox label="Start" value={order.start_count || 0} />
          <StatBox label="Remains" value={order.remains || 0} />
          <StatBox 
            label="End" 
            value={(order.start_count || 0) + order.quantity - (order.remains || 0)} 
            highlight
          />
        </div>
      </div>
    </div>
  );
};

const StatBox = ({ 
  label, 
  value, 
  highlight = false 
}: { 
  label: string; 
  value: number; 
  highlight?: boolean;
}) => (
  <div className={cn(
    "text-center p-2 rounded-lg",
    highlight ? "bg-gradient-to-br from-green-500/10 to-emerald-500/10" : "bg-muted/50"
  )}>
    <span className="text-[10px] text-muted-foreground block">{label}</span>
    <span className={cn(
      "text-xs font-bold",
      highlight ? "text-green-600" : "text-foreground"
    )}>
      {value.toLocaleString()}
    </span>
  </div>
);

export default RecentOrdersSidebar;

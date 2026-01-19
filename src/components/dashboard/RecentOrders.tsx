import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useOrders } from "@/hooks/useOrders";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const statusStyles: Record<string, string> = {
  pending: "status-pending",
  processing: "status-processing",
  completed: "status-completed",
  partial: "status-partial",
  failed: "status-failed",
  canceled: "status-failed",
  sleeping: "status-pending",
};

const RecentOrders = () => {
  const { data: orders = [], isLoading } = useOrders();
  
  // Get the 5 most recent orders
  const recentOrders = orders.slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-4 rounded-lg bg-secondary/30">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <p className="text-muted-foreground text-sm">No orders yet</p>
        <p className="text-xs text-muted-foreground mt-1">Place your first order to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recentOrders.map((order, index) => {
        const status = order.status || "pending";
        const serviceName = order.services?.name || "Service";
        const orderId = `ORD-${String(index + 1).padStart(3, '0')}`;
        const timeAgo = formatDistanceToNow(new Date(order.created_at), { addSuffix: true });
        
        return (
          <div
            key={order.id}
            className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-muted-foreground">
                  {orderId}
                </span>
                <Badge
                  variant="outline"
                  className={cn("text-xs capitalize", statusStyles[status] || "status-pending")}
                >
                  {status}
                </Badge>
              </div>
              <p className="font-medium text-sm text-foreground truncate mt-1">
                {serviceName}
              </p>
              <p className="text-xs text-muted-foreground truncate">{order.link}</p>
            </div>
            <div className="text-right ml-4">
              <p className="font-semibold text-foreground">
                {order.quantity.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">{timeAgo}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default RecentOrders;
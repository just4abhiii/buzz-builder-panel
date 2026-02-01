import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useOrders } from "@/hooks/useOrders";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { ExternalLink, Hash, Clock, CheckCircle, XCircle, Loader2, AlertCircle } from "lucide-react";

const statusStyles: Record<string, { class: string; icon: React.ReactNode }> = {
  pending: { 
    class: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
    icon: <Clock className="w-3 h-3" />
  },
  processing: { 
    class: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30",
    icon: <Loader2 className="w-3 h-3 animate-spin" />
  },
  completed: { 
    class: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    icon: <CheckCircle className="w-3 h-3" />
  },
  partial: { 
    class: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30",
    icon: <AlertCircle className="w-3 h-3" />
  },
  failed: { 
    class: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
    icon: <XCircle className="w-3 h-3" />
  },
  canceled: { 
    class: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
    icon: <XCircle className="w-3 h-3" />
  },
  sleeping: { 
    class: "bg-muted/50 text-muted-foreground border-muted",
    icon: <Clock className="w-3 h-3" />
  },
};

const RecentOrders = () => {
  const { data: orders = [], isLoading } = useOrders();
  
  // Get the 5 most recent orders
  const recentOrders = orders.slice(0, 5);

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="p-3 rounded-xl bg-secondary/30">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-3 w-24" />
          </div>
        ))}
      </div>
    );
  }

  if (recentOrders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
          <Hash className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground text-sm font-medium">No orders yet</p>
        <p className="text-xs text-muted-foreground mt-1">Place your first order to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {recentOrders.map((order, index) => {
        const status = order.status || "pending";
        const statusStyle = statusStyles[status] || statusStyles.pending;
        const serviceName = order.services?.name || "Service";
        const orderNumber = orders.length - index;
        const timeAgo = formatDistanceToNow(new Date(order.created_at), { addSuffix: true });
        
        return (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group flex items-center gap-3 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-all duration-200 cursor-pointer"
          >
            {/* Order Number */}
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary font-mono font-bold text-sm shrink-0">
              #{orderNumber}
            </div>
            
            {/* Content */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn("text-[10px] gap-1 capitalize shrink-0", statusStyle.class)}
                >
                  {statusStyle.icon}
                  {status}
                </Badge>
                <span className="text-[10px] text-muted-foreground truncate">{timeAgo}</span>
              </div>
              <p className="font-medium text-sm text-foreground truncate leading-tight">
                {serviceName}
              </p>
              <a 
                href={order.link.startsWith("http") ? order.link : `https://${order.link}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[11px] text-primary hover:underline truncate"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{order.link}</span>
              </a>
            </div>
            
            {/* Quantity */}
            <div className="text-right shrink-0">
              <p className="font-bold text-foreground text-sm">
                {order.quantity.toLocaleString()}
              </p>
              <p className="text-[10px] text-muted-foreground">qty</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default RecentOrders;

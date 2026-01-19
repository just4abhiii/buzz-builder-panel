import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Order {
  id: string;
  service: string;
  link: string;
  quantity: number;
  status: "pending" | "processing" | "completed" | "partial" | "failed";
  createdAt: string;
}

const mockOrders: Order[] = [
  {
    id: "ORD-001",
    service: "Instagram Followers [HQ]",
    link: "instagram.com/user1",
    quantity: 1000,
    status: "completed",
    createdAt: "2 min ago",
  },
  {
    id: "ORD-002",
    service: "YouTube Views [Retention]",
    link: "youtube.com/watch?v=xxx",
    quantity: 5000,
    status: "processing",
    createdAt: "15 min ago",
  },
  {
    id: "ORD-003",
    service: "TikTok Likes",
    link: "tiktok.com/@user/video",
    quantity: 2500,
    status: "pending",
    createdAt: "1 hour ago",
  },
  {
    id: "ORD-004",
    service: "Telegram Members",
    link: "t.me/channel",
    quantity: 500,
    status: "partial",
    createdAt: "2 hours ago",
  },
  {
    id: "ORD-005",
    service: "Twitter Retweets",
    link: "twitter.com/user/status",
    quantity: 200,
    status: "failed",
    createdAt: "3 hours ago",
  },
];

const statusStyles = {
  pending: "status-pending",
  processing: "status-processing",
  completed: "status-completed",
  partial: "status-partial",
  failed: "status-failed",
};

const RecentOrders = () => {
  return (
    <div className="space-y-4">
      {mockOrders.map((order) => (
        <div
          key={order.id}
          className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-muted-foreground">
                {order.id}
              </span>
              <Badge
                variant="outline"
                className={cn("text-xs capitalize", statusStyles[order.status])}
              >
                {order.status}
              </Badge>
            </div>
            <p className="font-medium text-sm text-foreground truncate mt-1">
              {order.service}
            </p>
            <p className="text-xs text-muted-foreground truncate">{order.link}</p>
          </div>
          <div className="text-right ml-4">
            <p className="font-semibold text-foreground">
              {order.quantity.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">{order.createdAt}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentOrders;

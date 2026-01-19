import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  MoreHorizontal,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Order {
  id: string;
  service: string;
  link: string;
  quantity: number;
  startCount: number;
  remains: number;
  status: "pending" | "processing" | "completed" | "partial" | "failed" | "sleeping";
  price: number;
  dripFeed: boolean;
  createdAt: string;
}

const mockOrders: Order[] = [
  {
    id: "ORD-10001",
    service: "Instagram Followers [Real & Active]",
    link: "instagram.com/username1",
    quantity: 5000,
    startCount: 12500,
    remains: 0,
    status: "completed",
    price: 4.95,
    dripFeed: false,
    createdAt: "2024-01-18 14:32:15",
  },
  {
    id: "ORD-10002",
    service: "YouTube Views [Retention 60%+]",
    link: "youtube.com/watch?v=abc123",
    quantity: 10000,
    startCount: 5420,
    remains: 3500,
    status: "processing",
    price: 12.50,
    dripFeed: true,
    createdAt: "2024-01-18 12:15:00",
  },
  {
    id: "ORD-10003",
    service: "TikTok Followers [HQ]",
    link: "tiktok.com/@username",
    quantity: 2000,
    startCount: 0,
    remains: 2000,
    status: "pending",
    price: 1.50,
    dripFeed: false,
    createdAt: "2024-01-18 10:45:22",
  },
  {
    id: "ORD-10004",
    service: "Twitter Followers [Real]",
    link: "twitter.com/username",
    quantity: 1000,
    startCount: 8500,
    remains: 250,
    status: "partial",
    price: 1.10,
    dripFeed: false,
    createdAt: "2024-01-17 20:30:00",
  },
  {
    id: "ORD-10005",
    service: "Instagram Likes [Instant]",
    link: "instagram.com/p/xyz",
    quantity: 500,
    startCount: 0,
    remains: 500,
    status: "failed",
    price: 0.23,
    dripFeed: false,
    createdAt: "2024-01-17 18:00:00",
  },
  {
    id: "ORD-10006",
    service: "Telegram Members [Real]",
    link: "t.me/channelname",
    quantity: 3000,
    startCount: 2100,
    remains: 1500,
    status: "sleeping",
    price: 4.50,
    dripFeed: true,
    createdAt: "2024-01-17 15:20:00",
  },
];

const statusConfig = {
  pending: {
    label: "Pending",
    icon: <Clock className="w-4 h-4" />,
    class: "status-pending",
  },
  processing: {
    label: "Processing",
    icon: <Loader2 className="w-4 h-4 animate-spin" />,
    class: "status-processing",
  },
  completed: {
    label: "Completed",
    icon: <CheckCircle className="w-4 h-4" />,
    class: "status-completed",
  },
  partial: {
    label: "Partial",
    icon: <AlertCircle className="w-4 h-4" />,
    class: "status-partial",
  },
  failed: {
    label: "Failed",
    icon: <XCircle className="w-4 h-4" />,
    class: "status-failed",
  },
  sleeping: {
    label: "Sleeping",
    icon: <Clock className="w-4 h-4" />,
    class: "bg-muted/50 text-muted-foreground border-muted",
  },
};

const Orders = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredOrders = mockOrders.filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.link.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Orders
            </h1>
            <p className="text-muted-foreground">
              Track and manage all your orders.
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh All
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="partial">Partial</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="sleeping">Sleeping</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Orders Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-card border border-border shadow-md overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Order ID
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Service
                  </th>
                  <th className="text-left p-4 text-sm font-semibold text-foreground">
                    Link
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Quantity
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Remains
                  </th>
                  <th className="text-center p-4 text-sm font-semibold text-foreground">
                    Status
                  </th>
                  <th className="text-right p-4 text-sm font-semibold text-foreground">
                    Price
                  </th>
                  <th className="text-right p-4 text-sm font-semibold text-foreground">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const status = statusConfig[order.status];
                  return (
                    <tr
                      key={order.id}
                      className="border-b border-border last:border-0 hover:bg-secondary/20 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-foreground">
                            {order.id}
                          </span>
                          {order.dripFeed && (
                            <Badge
                              variant="outline"
                              className="text-xs bg-accent/10 text-accent border-accent/20"
                            >
                              Drip
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {order.createdAt}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="text-sm font-medium text-foreground line-clamp-1">
                          {order.service}
                        </p>
                      </td>
                      <td className="p-4">
                        <a
                          href={`https://${order.link}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-sm text-primary hover:underline"
                        >
                          <span className="truncate max-w-[150px]">
                            {order.link}
                          </span>
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        </a>
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-sm text-foreground">
                          {order.quantity.toLocaleString()}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="text-sm text-muted-foreground">
                          {order.remains.toLocaleString()}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <Badge
                          variant="outline"
                          className={cn(
                            "gap-1 capitalize",
                            status.class
                          )}
                        >
                          {status.icon}
                          {status.label}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <span className="text-sm font-medium text-foreground">
                          ${order.price.toFixed(2)}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No orders found.</p>
            </div>
          )}
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Orders;

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { History, Search, Loader2, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { DripRunExecutor } from "@/components/admin/DripRunExecutor";

interface Order {
  id: string;
  user_id: string;
  link: string;
  quantity: number;
  price: number;
  status: string | null;
  provider_order_id: string | null;
  created_at: string;
  service: {
    name: string;
    category: string;
  } | null;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  processing: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  partial: "bg-purple-500/10 text-purple-600 border-purple-500/20",
  cancelled: "bg-red-500/10 text-red-600 border-red-500/20",
  failed: "bg-red-500/10 text-red-600 border-red-500/20",
};

export default function AdminOrders() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: orders, isLoading } = useQuery({
    queryKey: ["admin-all-orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          service:services(name, category)
        `)
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      return data as Order[];
    },
  });

  const { data: profiles } = useQuery({
    queryKey: ["admin-profiles-map"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("user_id, email, full_name");

      if (error) throw error;
      return data;
    },
  });

  const getUserEmail = (userId: string) => {
    const profile = profiles?.find(p => p.user_id === userId);
    return profile?.email || profile?.full_name || userId.slice(0, 8);
  };

  const filteredOrders = orders?.filter(order => {
    const matchesSearch = 
      order.link.toLowerCase().includes(search.toLowerCase()) ||
      order.id.toLowerCase().includes(search.toLowerCase()) ||
      order.service?.name.toLowerCase().includes(search.toLowerCase()) ||
      getUserEmail(order.user_id).toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }) || [];

  const orderStats = {
    total: orders?.length || 0,
    pending: orders?.filter(o => o.status === "pending").length || 0,
    processing: orders?.filter(o => o.status === "processing").length || 0,
    completed: orders?.filter(o => o.status === "completed").length || 0,
  };

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">All Orders</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              View and manage all user orders
            </p>
          </div>
          <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 sm:flex-wrap scrollbar-hide">
            <Badge variant="outline" className="shrink-0 text-xs">{orderStats.total} Total</Badge>
            <Badge className="bg-amber-500/10 text-amber-600 border-amber-500/20 shrink-0 text-xs">
              {orderStats.pending} Pending
            </Badge>
            <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 shrink-0 text-xs">
              {orderStats.processing} Processing
            </Badge>
          </div>
        </div>

        {/* Drip-Feed Scheduler */}
        <DripRunExecutor />

        <Card>
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <History className="h-4 w-4 sm:h-5 sm:w-5" />
              Order Management
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Monitor all orders across the platform
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1 sm:max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search orders..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-11 sm:h-10 text-base sm:text-sm touch-manipulation"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40 h-11 sm:h-10 touch-manipulation">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="partial">Partial</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <>
                {/* Mobile Cards */}
                <div className="grid gap-3 sm:hidden">
                  {filteredOrders.length === 0 ? (
                    <div className="text-center py-10 bg-card rounded-xl border border-border text-muted-foreground">
                      No orders found
                    </div>
                  ) : (
                    filteredOrders.map((order) => (
                      <div key={order.id} className="bg-card border border-border rounded-xl p-4 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                                {order.id.slice(0, 8)}
                              </code>
                              <Badge
                                variant="outline"
                                className={statusColors[order.status || "pending"]}
                              >
                                {order.status || "pending"}
                              </Badge>
                            </div>
                            <p className="text-sm font-medium text-foreground mt-1 line-clamp-2">
                              {order.service?.name || "Unknown"}
                            </p>
                            <p className="text-xs text-muted-foreground truncate mt-0.5">
                              {getUserEmail(order.user_id)}
                            </p>
                          </div>
                          <a
                            href={order.link.startsWith("http") ? order.link : `https://${order.link}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0"
                          >
                            <Button variant="ghost" size="icon" className="h-9 w-9">
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </a>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-secondary/50 rounded-lg py-2 px-2">
                            <p className="text-[10px] text-muted-foreground uppercase">Qty</p>
                            <p className="text-sm font-semibold text-foreground">
                              {order.quantity.toLocaleString()}
                            </p>
                          </div>
                          <div className="bg-secondary/50 rounded-lg py-2 px-2">
                            <p className="text-[10px] text-muted-foreground uppercase">Price</p>
                            <p className="text-sm font-semibold text-foreground">
                              ${Number(order.price).toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-border">
                          <span className="text-[10px] text-muted-foreground">
                            {format(new Date(order.created_at), "MMM d, HH:mm")}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Desktop Table */}
                <div className="rounded-md border overflow-x-auto hidden sm:block">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead className="hidden md:table-cell">Service</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="hidden lg:table-cell">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                            No orders found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredOrders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell>
                              <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
                                {order.id.slice(0, 8)}
                              </code>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm truncate max-w-[120px] block">
                                {getUserEmail(order.user_id)}
                              </span>
                            </TableCell>
                            <TableCell className="hidden md:table-cell">
                              <div className="max-w-[200px]">
                                <p className="font-medium text-sm truncate">
                                  {order.service?.name || "Unknown"}
                                </p>
                                <p className="text-xs text-muted-foreground truncate">
                                  {order.link}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              {order.quantity.toLocaleString()}
                            </TableCell>
                            <TableCell className="font-mono">
                              ${Number(order.price).toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={statusColors[order.status || "pending"]}
                              >
                                {order.status || "pending"}
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">
                              {format(new Date(order.created_at), "MMM d, HH:mm")}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

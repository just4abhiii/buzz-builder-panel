import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useOrders } from "@/hooks/useOrders";
import { useMemo } from "react";
import { format, subDays, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const OrdersChart = () => {
  const { data: orders = [], isLoading } = useOrders();

  const chartData = useMemo(() => {
    const today = new Date();
    const days = [];
    
    // Generate last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);
      
      // Filter orders for this day
      const dayOrders = orders.filter(order => {
        const orderDate = new Date(order.created_at);
        return isWithinInterval(orderDate, { start: dayStart, end: dayEnd });
      });
      
      // Calculate total orders and revenue for the day
      const orderCount = dayOrders.length;
      const revenue = dayOrders.reduce((sum, order) => sum + Number(order.price || 0), 0);
      
      days.push({
        name: format(date, "EEE"),
        orders: orderCount,
        revenue: Math.round(revenue * 100) / 100,
      });
    }
    
    return days;
  }, [orders]);

  if (isLoading) {
    return (
      <div className="h-[300px] w-full flex items-center justify-center">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  const hasData = chartData.some(d => d.orders > 0 || d.revenue > 0);

  if (!hasData) {
    return (
      <div className="h-[300px] w-full flex flex-col items-center justify-center text-center">
        <p className="text-muted-foreground text-sm">No order data for the last 7 days</p>
        <p className="text-xs text-muted-foreground mt-1">Place orders to see your activity chart</p>
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(221, 83%, 53%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(192, 91%, 36%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(192, 91%, 36%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
          <XAxis
            dataKey="name"
            stroke="hsl(215, 16%, 47%)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="hsl(215, 16%, 47%)"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(0, 0%, 100%)",
              border: "1px solid hsl(214, 32%, 91%)",
              borderRadius: "8px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            }}
            formatter={(value: number, name: string) => [
              name === "revenue" ? `$${value.toFixed(2)}` : value,
              name === "revenue" ? "Revenue" : "Orders"
            ]}
          />
          <Area
            type="monotone"
            dataKey="orders"
            stroke="hsl(221, 83%, 53%)"
            fillOpacity={1}
            fill="url(#colorOrders)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="hsl(192, 91%, 36%)"
            fillOpacity={1}
            fill="url(#colorRevenue)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default OrdersChart;
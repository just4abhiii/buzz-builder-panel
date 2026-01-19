import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/dashboard/StatCard";
import OrdersChart from "@/components/dashboard/OrdersChart";
import RecentOrders from "@/components/dashboard/RecentOrders";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Wallet,
  ShoppingCart,
  TrendingUp,
  Clock,
  Plus,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";

const Dashboard = () => {
  const { data: wallet } = useWallet();
  const { data: orders = [] } = useOrders();

  const pendingOrders = orders.filter(o => o.status === "pending" || o.status === "processing" || o.status === "sleeping");
  const completedOrders = orders.filter(o => o.status === "completed");
  const successRate = orders.length > 0 
    ? ((completedOrders.length / orders.length) * 100).toFixed(1)
    : "100";

  return (
    <DashboardLayout isAdmin={true}>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">
              Dashboard
            </h1>
            <p className="text-muted-foreground">
              Welcome back! Here's your activity overview.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="sm" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
            <Button variant="gradient" size="sm" asChild className="gap-2">
              <Link to="/dashboard/new-order">
                <Plus className="w-4 h-4" />
                New Order
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Wallet Balance"
            value={`$${wallet?.balance?.toFixed(2) || "0.00"}`}
            change={wallet?.total_deposited ? `$${wallet.total_deposited.toFixed(2)} deposited` : "No deposits yet"}
            changeType="neutral"
            icon={<Wallet className="w-6 h-6" />}
          />
          <StatCard
            title="Total Orders"
            value={orders.length.toLocaleString()}
            change={`${completedOrders.length} completed`}
            changeType="positive"
            icon={<ShoppingCart className="w-6 h-6" />}
          />
          <StatCard
            title="Success Rate"
            value={`${successRate}%`}
            change="Based on all orders"
            changeType="positive"
            icon={<TrendingUp className="w-6 h-6" />}
          />
          <StatCard
            title="Pending Orders"
            value={pendingOrders.length.toString()}
            change={`${orders.filter(o => o.status === "processing").length} processing`}
            changeType="neutral"
            icon={<Clock className="w-6 h-6" />}
          />
        </div>

        {/* Charts & Recent Orders */}
        <div className="grid lg:grid-cols-5 gap-6">
          {/* Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 rounded-xl bg-card p-6 border border-border shadow-md"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  Orders & Revenue
                </h2>
                <p className="text-sm text-muted-foreground">Last 7 days</p>
              </div>
              <Button variant="ghost" size="sm">
                View Report
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            <OrdersChart />
          </motion.div>

          {/* Recent Orders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2 rounded-xl bg-card p-6 border border-border shadow-md"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-foreground">
                Recent Orders
              </h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard/orders">
                  View All
                  <ArrowUpRight className="w-4 h-4 ml-1" />
                </Link>
              </Button>
            </div>
            <RecentOrders />
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="rounded-xl bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 p-6 border border-primary/10"
        >
          <h2 className="text-lg font-semibold text-foreground mb-4">
            Quick Actions
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-primary hover:text-primary-foreground group"
              asChild
            >
              <Link to="/dashboard/new-order">
                <ShoppingCart className="w-5 h-5" />
                <span>New Order</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-primary hover:text-primary-foreground"
              asChild
            >
              <Link to="/dashboard/wallet">
                <Wallet className="w-5 h-5" />
                <span>Add Funds</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-primary hover:text-primary-foreground"
              asChild
            >
              <Link to="/dashboard/services">
                <TrendingUp className="w-5 h-5" />
                <span>Browse Services</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-4 flex-col gap-2 hover:bg-primary hover:text-primary-foreground"
              asChild
            >
              <Link to="/dashboard/support">
                <Clock className="w-5 h-5" />
                <span>Get Support</span>
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

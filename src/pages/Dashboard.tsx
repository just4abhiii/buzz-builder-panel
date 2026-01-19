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
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useAuth } from "@/contexts/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const { data: wallet } = useWallet();
  const { data: orders = [] } = useOrders();
  const { data: profile } = useProfile();
  const { formatCurrency } = useSelectedCurrency();

  const userName = profile?.full_name || user?.user_metadata?.full_name || "User";
  const firstName = userName.split(" ")[0];

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const pendingOrders = orders.filter(o => o.status === "pending" || o.status === "processing" || o.status === "sleeping");
  const completedOrders = orders.filter(o => o.status === "completed");
  const successRate = orders.length > 0 
    ? ((completedOrders.length / orders.length) * 100).toFixed(1)
    : "100";

  return (
    <DashboardLayout>
      <div className="space-y-4 sm:space-y-6 lg:space-y-8">
        {/* Header with User Greeting */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
                {getGreeting()}, <span className="gradient-text">{firstName}</span>!
              </h1>
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary animate-pulse" />
            </div>
            <p className="text-sm sm:text-base text-muted-foreground">
              Here's your activity overview for today.
            </p>
          </div>
          <div className="flex gap-2 sm:gap-3">
            <Button variant="outline" size="sm" className="gap-2 text-xs sm:text-sm">
              <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button variant="gradient" size="sm" asChild className="gap-2 text-xs sm:text-sm">
              <Link to="/dashboard/new-order">
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                New Order
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            title="Balance"
            value={formatCurrency(wallet?.balance || 0)}
            change={wallet?.total_deposited ? `${formatCurrency(wallet.total_deposited, 0)} total` : "No deposits"}
            changeType="neutral"
            icon={<Wallet className="w-5 h-5 sm:w-6 sm:h-6" />}
          />
          <StatCard
            title="Orders"
            value={orders.length.toLocaleString()}
            change={`${completedOrders.length} done`}
            changeType="positive"
            icon={<ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />}
          />
          <StatCard
            title="Success"
            value={`${successRate}%`}
            change="All orders"
            changeType="positive"
            icon={<TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />}
          />
          <StatCard
            title="Pending"
            value={pendingOrders.length.toString()}
            change={`${orders.filter(o => o.status === "processing").length} processing`}
            changeType="neutral"
            icon={<Clock className="w-5 h-5 sm:w-6 sm:h-6" />}
          />
        </div>

        {/* Charts & Recent Orders */}
        <div className="grid lg:grid-cols-5 gap-4 sm:gap-6">
          {/* Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3 rounded-xl bg-card p-4 sm:p-6 border border-border shadow-md"
          >
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-semibold text-foreground">
                  Orders & Revenue
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">Last 7 days</p>
              </div>
              <Button variant="ghost" size="sm" className="text-xs sm:text-sm hidden sm:flex">
                View Report
                <ArrowUpRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            <div className="h-[200px] sm:h-[250px]">
              <OrdersChart />
            </div>
          </motion.div>

          {/* Recent Orders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2 rounded-xl bg-card p-4 sm:p-6 border border-border shadow-md"
          >
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-base sm:text-lg font-semibold text-foreground">
                Recent Orders
              </h2>
              <Button variant="ghost" size="sm" asChild className="text-xs sm:text-sm">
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
          className="rounded-xl bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 p-4 sm:p-6 border border-primary/10"
        >
          <h2 className="text-base sm:text-lg font-semibold text-foreground mb-3 sm:mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
            <Button
              variant="outline"
              className="h-auto py-3 sm:py-4 flex-col gap-1.5 sm:gap-2 hover:bg-primary hover:text-primary-foreground group text-xs sm:text-sm"
              asChild
            >
              <Link to="/dashboard/new-order">
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>New Order</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 sm:py-4 flex-col gap-1.5 sm:gap-2 hover:bg-primary hover:text-primary-foreground text-xs sm:text-sm"
              asChild
            >
              <Link to="/dashboard/wallet">
                <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Add Funds</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 sm:py-4 flex-col gap-1.5 sm:gap-2 hover:bg-primary hover:text-primary-foreground text-xs sm:text-sm"
              asChild
            >
              <Link to="/dashboard/services">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Services</span>
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-auto py-3 sm:py-4 flex-col gap-1.5 sm:gap-2 hover:bg-primary hover:text-primary-foreground text-xs sm:text-sm"
              asChild
            >
              <Link to="/dashboard/support">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Support</span>
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;

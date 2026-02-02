import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { Wallet, Package, PlusCircle, TrendingUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const WelcomeHeader = () => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: wallet } = useWallet();
  const { data: orders = [] } = useOrders();
  const { formatCurrency } = useSelectedCurrency();
  const navigate = useNavigate();

  const firstName = profile?.full_name?.split(" ")[0] || 
                   user?.user_metadata?.full_name?.split(" ")[0] || 
                   "User";

  const completedOrders = orders.filter(o => o.status === "completed").length;

  return (
    <div className="space-y-5">
      {/* Welcome Text with Gradient */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">Welcome back,</p>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text">
            {firstName} 👋
          </h1>
        </div>
        <Button
          onClick={() => navigate("/dashboard/wallet")}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Add Funds</span>
          <span className="sm:hidden">Recharge</span>
        </Button>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Balance Card - Primary Gradient */}
        <div 
          className="relative overflow-hidden rounded-2xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group col-span-1"
          style={{
            background: "linear-gradient(135deg, #3B82F6 0%, #1D4ED8 50%, #1E40AF 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full translate-y-6 -translate-x-6" />
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <p className="text-xs text-white/70 font-medium">Balance</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              {formatCurrency(wallet?.balance || 0)}
            </p>
          </div>
        </div>

        {/* Total Orders Card - Purple Gradient */}
        <div 
          className="relative overflow-hidden rounded-2xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group"
          style={{
            background: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 50%, #6D28D9 100%)"
          }}
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6" />
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Package className="w-5 h-5 text-white" />
            </div>
            <p className="text-xs text-white/70 font-medium">Total Orders</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              {orders.length}
            </p>
          </div>
        </div>

        {/* Completed Orders - Green Gradient */}
        <div 
          className="relative overflow-hidden rounded-2xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group"
          style={{
            background: "linear-gradient(135deg, #10B981 0%, #059669 50%, #047857 100%)"
          }}
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6" />
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <p className="text-xs text-white/70 font-medium">Completed</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              {completedOrders}
            </p>
          </div>
        </div>

        {/* Total Spent - Orange Gradient */}
        <div 
          className="relative overflow-hidden rounded-2xl p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group"
          style={{
            background: "linear-gradient(135deg, #F59E0B 0%, #D97706 50%, #B45309 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6" />
          <div className="relative z-10">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <p className="text-xs text-white/70 font-medium">Total Spent</p>
            <p className="text-xl sm:text-2xl font-bold text-white mt-0.5">
              {formatCurrency(wallet?.total_spent || 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeHeader;

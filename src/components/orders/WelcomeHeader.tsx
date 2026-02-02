import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { Wallet, Package, CheckCircle, TrendingUp, Sparkles, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const WelcomeHeader = () => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: wallet } = useWallet();
  const { data: orders = [] } = useOrders();
  const { formatCurrency } = useSelectedCurrency();
  const navigate = useNavigate();

  const userName = profile?.full_name || 
                   user?.user_metadata?.full_name || 
                   "User";

  const completedOrders = orders.filter(o => o.status === "completed").length;
  const totalSpent = orders.reduce((sum, o) => sum + o.price, 0);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Welcome + Recharge Row - Enhanced */}
      <div className="relative overflow-hidden rounded-2xl p-4 sm:p-5" style={{
        background: "linear-gradient(135deg, hsl(230, 90%, 50%) 0%, hsl(270, 80%, 45%) 50%, hsl(185, 85%, 42%) 100%)"
      }}>
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Crown className="w-4 h-4 text-yellow-300" />
              <p className="text-xs sm:text-sm text-white/80 font-medium">Welcome back,</p>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white uppercase tracking-wide truncate drop-shadow-lg">
              {userName}
            </h1>
          </div>
          <Button
            onClick={() => navigate("/dashboard/wallet")}
            size="sm"
            className="bg-white text-primary hover:bg-white/90 rounded-full px-4 sm:px-5 h-9 sm:h-10 text-xs sm:text-sm font-bold shadow-lg hover:shadow-xl transition-all shrink-0 gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Recharge
          </Button>
        </div>
      </div>

      {/* Stats Cards - 2 columns on mobile, 4 on lg */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Balance Card */}
        <div 
          className="group relative rounded-xl p-3.5 sm:p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, hsl(230, 85%, 55%) 0%, hsl(230, 90%, 45%) 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-lg">
              <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/70 font-semibold uppercase tracking-wide">Balance</p>
              <p className="text-base sm:text-xl font-extrabold text-white truncate drop-shadow">
                {formatCurrency(wallet?.balance || 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Orders Card */}
        <div 
          className="group relative rounded-xl p-3.5 sm:p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, hsl(270, 75%, 50%) 0%, hsl(280, 85%, 40%) 100%)"
          }}
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-lg">
              <Package className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/70 font-semibold uppercase tracking-wide">Orders</p>
              <p className="text-base sm:text-xl font-extrabold text-white">
                {orders.length}
              </p>
            </div>
          </div>
        </div>

        {/* Completed Card - Hidden on mobile, show on lg */}
        <div 
          className="hidden lg:block group relative rounded-xl p-3.5 sm:p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, hsl(155, 70%, 40%) 0%, hsl(160, 80%, 32%) 100%)"
          }}
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-lg">
              <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/70 font-semibold uppercase tracking-wide">Completed</p>
              <p className="text-base sm:text-xl font-extrabold text-white">
                {completedOrders}
              </p>
            </div>
          </div>
        </div>

        {/* Total Spent Card - Hidden on mobile, show on lg */}
        <div 
          className="hidden lg:block group relative rounded-xl p-3.5 sm:p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl overflow-hidden"
          style={{
            background: "linear-gradient(135deg, hsl(25, 90%, 50%) 0%, hsl(15, 85%, 45%) 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="relative flex items-center gap-2.5 sm:gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-lg">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/70 font-semibold uppercase tracking-wide">Spent</p>
              <p className="text-base sm:text-xl font-extrabold text-white truncate">
                {formatCurrency(totalSpent)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeHeader;
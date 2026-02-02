import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { Wallet, Package, CheckCircle, TrendingUp } from "lucide-react";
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
    <div className="space-y-3 sm:space-y-4">
      {/* Welcome + Recharge Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs sm:text-sm text-muted-foreground">Welcome,</p>
          <h1 className="text-lg sm:text-xl font-bold text-foreground uppercase tracking-wide truncate">
            {userName}
          </h1>
        </div>
        <Button
          onClick={() => navigate("/dashboard/wallet")}
          size="sm"
          className="bg-red-500 hover:bg-red-600 text-white rounded-full px-3 sm:px-4 h-8 sm:h-9 text-xs sm:text-sm shrink-0"
        >
          Recharge &gt;
        </Button>
      </div>

      {/* Stats Cards - 2 columns on mobile, 4 on lg */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {/* Balance Card */}
        <div 
          className="rounded-xl p-3 sm:p-4 cursor-pointer transition-transform active:scale-[0.98]"
          style={{
            background: "linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Wallet className="w-4 h-4 sm:w-5 sm:h-5 text-white/80" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/60">Balance</p>
              <p className="text-sm sm:text-lg font-bold text-white truncate">
                {formatCurrency(wallet?.balance || 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Orders Card */}
        <div 
          className="rounded-xl p-3 sm:p-4 cursor-pointer transition-transform active:scale-[0.98]"
          style={{
            background: "linear-gradient(135deg, #4c1d95 0%, #5b21b6 100%)"
          }}
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 sm:w-5 sm:h-5 text-white/80" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/60">Your Orders</p>
              <p className="text-sm sm:text-lg font-bold text-white">
                {orders.length}
              </p>
            </div>
          </div>
        </div>

        {/* Completed Card - Hidden on mobile, show on lg */}
        <div 
          className="hidden lg:block rounded-xl p-3 sm:p-4 cursor-pointer transition-transform active:scale-[0.98]"
          style={{
            background: "linear-gradient(135deg, #047857 0%, #059669 100%)"
          }}
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white/80" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/60">Completed</p>
              <p className="text-sm sm:text-lg font-bold text-white">
                {completedOrders}
              </p>
            </div>
          </div>
        </div>

        {/* Total Spent Card - Hidden on mobile, show on lg */}
        <div 
          className="hidden lg:block rounded-xl p-3 sm:p-4 cursor-pointer transition-transform active:scale-[0.98]"
          style={{
            background: "linear-gradient(135deg, #c2410c 0%, #ea580c 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white/80" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs text-white/60">Total Spent</p>
              <p className="text-sm sm:text-lg font-bold text-white truncate">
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
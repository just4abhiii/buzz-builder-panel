import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { Wallet, Package, Sparkles, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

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

  return (
    <div className="space-y-3">
      {/* Welcome Banner - Clean Gradient */}
      <div 
        className="relative overflow-hidden rounded-2xl p-4"
        style={{
          background: "linear-gradient(135deg, hsl(230, 85%, 55%) 0%, hsl(270, 70%, 50%) 50%, hsl(185, 80%, 45%) 100%)"
        }}
      >
        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Crown className="w-3.5 h-3.5 text-yellow-300" />
              <span className="text-[11px] text-white/80 font-medium">Welcome back,</span>
            </div>
            <h1 className="text-lg font-bold text-white uppercase tracking-wide truncate">
              {userName}
            </h1>
          </div>
          <Button
            onClick={() => navigate("/wallet")}
            size="sm"
            className="bg-white text-primary hover:bg-white/90 rounded-full px-4 h-9 text-xs font-bold shadow-lg shrink-0 gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Recharge
          </Button>
        </div>
      </div>

      {/* Stats Row - 2 Clean Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Balance Card */}
        <button
          onClick={() => navigate("/wallet")}
          className={cn(
            "relative rounded-xl p-3 text-left transition-all duration-200",
            "hover:scale-[1.02] active:scale-[0.98]"
          )}
          style={{
            background: "linear-gradient(135deg, hsl(230, 80%, 58%) 0%, hsl(240, 75%, 50%) 100%)"
          }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
              <Wallet className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-white/70 font-semibold uppercase tracking-wide">Balance</p>
              <p className="text-base font-bold text-white truncate">
                {formatCurrency(wallet?.balance || 0)}
              </p>
            </div>
          </div>
        </button>

        {/* Orders Card */}
        <button
          onClick={() => navigate("/orders")}
          className={cn(
            "relative rounded-xl p-3 text-left transition-all duration-200",
            "hover:scale-[1.02] active:scale-[0.98]"
          )}
          style={{
            background: "linear-gradient(135deg, hsl(270, 70%, 55%) 0%, hsl(280, 75%, 45%) 100%)"
          }}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
              <Package className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-white/70 font-semibold uppercase tracking-wide">Orders</p>
              <p className="text-base font-bold text-white">
                {orders.length}
              </p>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};

export default WelcomeHeader;
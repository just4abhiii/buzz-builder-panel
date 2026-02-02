import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { Wallet, Package } from "lucide-react";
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

  return (
    <div className="space-y-4">
      {/* Welcome + Recharge Row */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Welcome,</p>
          <h1 className="text-xl font-bold text-foreground uppercase tracking-wide">
            {userName}
          </h1>
        </div>
        <Button
          onClick={() => navigate("/dashboard/wallet")}
          size="sm"
          className="bg-red-500 hover:bg-red-600 text-white rounded-full px-4"
        >
          Recharge &gt;
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Balance Card */}
        <div 
          className="rounded-xl p-4 cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white/80" />
            </div>
            <div>
              <p className="text-xs text-white/60">Balance</p>
              <p className="text-lg font-bold text-white">
                {formatCurrency(wallet?.balance || 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Orders Card */}
        <div 
          className="rounded-xl p-4 cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%)"
          }}
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
              <Package className="w-5 h-5 text-white/80" />
            </div>
            <div>
              <p className="text-xs text-white/60">Your Orders</p>
              <p className="text-lg font-bold text-white">
                {orders.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeHeader;

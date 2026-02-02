import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { Wallet, Package, PlusCircle } from "lucide-react";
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

  return (
    <div className="space-y-4">
      {/* Welcome Text */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Welcome,</p>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground uppercase tracking-wide">
            {firstName}
          </h1>
        </div>
        <Button
          onClick={() => navigate("/dashboard/wallet")}
          className="gap-2"
        >
          <PlusCircle className="w-4 h-4" />
          Recharge
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Balance Card */}
        <div 
          className="relative overflow-hidden rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-md"
          style={{
            background: "linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.8) 100%)"
          }}
          onClick={() => navigate("/dashboard/wallet")}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-white/70">Balance</p>
              <p className="text-lg sm:text-xl font-bold text-white">
                {formatCurrency(wallet?.balance || 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Orders Card */}
        <div 
          className="relative overflow-hidden rounded-xl p-4 cursor-pointer transition-all duration-200 hover:shadow-md bg-card border border-border"
          onClick={() => navigate("/dashboard/orders")}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
              <Package className="w-5 h-5 text-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Your Orders</p>
              <p className="text-lg sm:text-xl font-bold text-foreground">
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

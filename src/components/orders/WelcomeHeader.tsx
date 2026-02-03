import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useWallet } from "@/hooks/useWallet";
import { Wallet, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";

const WelcomeHeader = () => {
  const { user } = useAuth();
  const { data: profile } = useProfile();
  const { data: wallet } = useWallet();
  const { formatCurrency } = useSelectedCurrency();
  const navigate = useNavigate();

  const userName = profile?.full_name || 
                   user?.user_metadata?.full_name || 
                   "User";

  return (
    <div className="space-y-4">
      {/* Welcome Text */}
      <div>
        <p className="text-sm text-muted-foreground">Welcome back,</p>
        <h1 className="text-xl font-bold text-foreground">{userName}</h1>
      </div>

      {/* Stats Cards - Soft Lavender */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate("/wallet")}
          className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 hover:border-primary/40 text-left transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Balance</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(wallet?.balance || 0)}</p>
          </div>
        </button>

        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 hover:border-accent/40 text-left transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center">
            <Package className="w-5 h-5 text-accent" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Orders</p>
            <p className="text-lg font-bold text-foreground">View All</p>
          </div>
        </button>
      </div>
    </div>
  );
};

export default WelcomeHeader;

import { ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar";
import MobileBottomNav from "./MobileBottomNav";
import GlobalSearch from "./GlobalSearch";
import { Bell, Search, User, Menu, LogOut, Wallet, Settings, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/hooks/useWallet";
import { useOrders } from "@/hooks/useOrders";
import { useIsAdmin } from "@/hooks/useUserRole";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CurrencySelector } from "@/components/CurrencySelector";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { data: wallet } = useWallet();
  const { data: orders = [] } = useOrders();
  const { data: profile } = useProfile();
  const { formatCurrency } = useSelectedCurrency();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  const userName = profile?.full_name || user?.user_metadata?.full_name || "User";
  const totalOrders = orders.length;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <DashboardSidebar 
        isAdmin={isAdmin} 
        open={sidebarOpen} 
        onOpenChange={setSidebarOpen} 
      />

      <div className="lg:pl-64">
        {/* Top Header - Updated Design */}
        <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between h-14 sm:h-16 px-3 sm:px-6 gap-2 sm:gap-4">
            {/* Left: Mobile Menu + Info Chips */}
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden shrink-0 h-9 w-9"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              {/* Info Chips - Clean Separated Design */}
              <div className="hidden sm:flex items-center gap-3 flex-wrap">
                {/* Welcome Chip */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-border text-sm">
                  <span className="text-muted-foreground font-normal">Welcome:</span>
                  <span className="font-medium text-foreground truncate max-w-[100px]">{userName}</span>
                </div>
                
                {/* Total Orders Chip */}
                <div className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-border text-sm">
                  <span className="text-muted-foreground font-normal">Total Orders:</span>
                  <span className="font-semibold text-foreground">{totalOrders.toLocaleString()}</span>
                </div>
                
                {/* Balance Chip */}
                <button
                  onClick={() => navigate("/wallet")}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-border hover:border-primary/50 text-sm transition-colors"
                >
                  <Wallet className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground font-normal">Balance:</span>
                  <span className="font-semibold text-foreground">{formatCurrency(wallet?.balance || 0)}</span>
                </button>
              </div>

              {/* Mobile: Only Balance */}
              <button
                onClick={() => navigate("/wallet")}
                className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-card border border-border text-xs font-medium"
              >
                <Wallet className="w-4 h-4 text-primary" />
                <span className="text-foreground">{formatCurrency(wallet?.balance || 0)}</span>
              </button>
            </div>

            {/* Right: Search + Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Global Search */}
              <div className="hidden lg:block">
                <GlobalSearch />
              </div>

              {/* Mobile Search Icon */}
              <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9">
                <Search className="w-4 h-4" />
              </Button>

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative h-9 w-9">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
              </Button>

              {/* Settings */}
              <Button 
                variant="ghost" 
                size="icon" 
                className="hidden sm:flex h-9 w-9"
                onClick={() => navigate("/settings")}
              >
                <Settings className="w-4 h-4" />
              </Button>

              {/* Telegram */}
              <Button variant="ghost" size="icon" className="hidden sm:flex h-9 w-9">
                <Send className="w-4 h-4" />
              </Button>

              {/* Theme */}
              <ThemeToggle />

              {/* Currency */}
              <div className="hidden sm:block">
                <CurrencySelector />
              </div>

              {/* User Menu / Logout */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                      <User className="w-4 h-4 text-primary-foreground" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium truncate">{userName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/settings")}>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-4 sm:p-6 pb-24 lg:pb-6">{children}</main>
      </div>

      {/* Mobile Bottom Nav */}
      <MobileBottomNav />
    </div>
  );
};

export default DashboardLayout;

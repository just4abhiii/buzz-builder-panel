import { ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar";
import MobileBottomNav from "./MobileBottomNav";
import GlobalSearch from "./GlobalSearch";
import { User, LogOut, Wallet, Settings, Sparkles, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/hooks/useWallet";
import { useOrdersCount } from "@/hooks/useOrdersCount";
import { useIsAdmin } from "@/hooks/useUserRole";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CurrencySelector } from "@/components/CurrencySelector";
import { Skeleton } from "@/components/ui/skeleton";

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
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: ordersCount = 0, isLoading: ordersLoading } = useOrdersCount();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { formatCurrency } = useSelectedCurrency();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  const userName = profile?.full_name || user?.user_metadata?.full_name || "User";
  const isDataLoading = walletLoading || profileLoading;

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

      <div className="lg:pl-64 w-full">
        {/* Top Header - Updated Design */}
        <header className="sticky top-0 z-30 bg-background/95 backdrop-blur-sm border-b border-border">
          <div className="flex items-center justify-between h-14 sm:h-16 px-2 sm:px-6 gap-2 sm:gap-4">
            {/* Left: Mobile Menu + Chips */}
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
              <button
                className="lg:hidden shrink-0 p-3 rounded-xl bg-primary/15 hover:bg-primary/25 border-2 border-primary/40 hover:border-primary/60 transition-all duration-300 touch-manipulation min-w-[52px] min-h-[52px] flex flex-col items-center justify-center gap-[5px] shadow-md hover:shadow-lg active:scale-95"
                onClick={() => setSidebarOpen(true)}
              >
                <span className="block w-6 h-[3px] bg-primary rounded-full"></span>
                <span className="block w-6 h-[3px] bg-primary rounded-full"></span>
                <span className="block w-6 h-[3px] bg-primary rounded-full"></span>
              </button>
              
              {/* Info Chips - All devices, single row */}
              <div className="flex items-center gap-1.5 sm:gap-3 overflow-hidden">
                {/* Welcome Chip - Compact on mobile */}
                <div className="group inline-flex items-center gap-1 sm:gap-2.5 px-2 sm:px-4 py-1 sm:py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10 border border-primary/20 hover:border-primary/40 shadow-sm transition-all duration-300">
                  <div className="w-5 h-5 sm:w-7 sm:h-7 shrink-0 rounded-md sm:rounded-lg bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center shadow-sm">
                    <Sparkles className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-white" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="hidden sm:block text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium">Welcome back</span>
                    <span className="font-semibold text-foreground truncate max-w-[60px] sm:max-w-[120px] text-[11px] sm:text-sm leading-tight">{userName}</span>
                  </div>
                </div>
                
                {/* Balance Chip with Currency - Mobile only */}
                <div className="sm:hidden inline-flex items-center gap-0 rounded-lg bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/20 shadow-sm overflow-hidden">
                  <button 
                    onClick={() => navigate("/wallet")}
                    className="inline-flex items-center gap-1 px-2 py-1 transition-all duration-300"
                  >
                    <div className="w-5 h-5 shrink-0 rounded-md bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-sm">
                      <Wallet className="w-2.5 h-2.5 text-white" />
                    </div>
                    {isDataLoading ? (
                      <Skeleton className="h-3 w-12" />
                    ) : (
                      <span className="font-bold text-foreground text-[11px] leading-tight whitespace-nowrap">{formatCurrency(wallet?.balance || 0)}</span>
                    )}
                  </button>
                  <div className="border-l border-emerald-500/30 flex items-center px-1.5 bg-emerald-500/5">
                    <CurrencySelector />
                  </div>
                </div>

                {/* Total Orders Chip - Desktop only */}
                <div className="hidden sm:inline-flex group items-center gap-2.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border border-emerald-500/20 hover:border-emerald-500/40 shadow-sm hover:shadow-md hover:shadow-emerald-500/10 transition-all duration-300 text-sm">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-sm">
                    <ShoppingBag className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 font-medium">Total Orders</span>
                    {ordersLoading ? (
                      <Skeleton className="h-4 w-10 mt-0.5" />
                    ) : (
                      <span className="font-bold text-foreground -mt-0.5">{ordersCount.toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Actions + Balance + Profile */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Global Search */}
              <div className="hidden lg:block">
                <GlobalSearch />
              </div>


              {/* Theme */}
              <ThemeToggle />

              {/* Balance with Currency - Desktop only (mobile has it in left chips) */}
              <div className="hidden sm:inline-flex items-center gap-0.5 rounded-xl bg-card border border-border">
                <button
                  onClick={() => navigate("/wallet")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 hover:bg-secondary/50 rounded-l-xl text-sm font-semibold transition-colors"
                >
                  <Wallet className="w-4 h-4 text-primary" />
                  {isDataLoading ? (
                    <Skeleton className="h-4 w-16" />
                  ) : (
                    <span className="text-foreground">{formatCurrency(wallet?.balance || 0)}</span>
                  )}
                </button>
                <div className="border-l border-border">
                  <CurrencySelector />
                </div>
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
                  <DropdownMenuSeparator />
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

import { ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar";
import MobileBottomNav from "./MobileBottomNav";
import { Bell, Search, User, Menu, LogOut, Wallet, Settings, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
              
              {/* Info Chips - Responsive */}
              <div className="hidden sm:flex items-center gap-2 flex-wrap">
                {/* Welcome Chip */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-sm font-medium text-foreground">
                  <span className="text-muted-foreground">Welcome:</span>
                  <span className="truncate max-w-[100px]">{userName}</span>
                </div>
                
                {/* Total Orders Chip */}
                <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary text-sm font-medium text-foreground">
                  <span className="text-muted-foreground">Total Orders:</span>
                  <span>{totalOrders.toLocaleString()}</span>
                </div>
                
                {/* Balance Chip */}
                <button
                  onClick={() => navigate("/wallet")}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 text-sm font-medium text-foreground transition-colors"
                >
                  <span className="text-muted-foreground">Current Balance:</span>
                  <span>≈ {formatCurrency(wallet?.balance || 0)}</span>
                  <Wallet className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>

              {/* Mobile: Only Balance */}
              <button
                onClick={() => navigate("/wallet")}
                className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-primary/10 text-xs font-semibold text-primary"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>{formatCurrency(wallet?.balance || 0)}</span>
              </button>
            </div>

            {/* Right: Search + Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Search */}
              <div className="relative hidden lg:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  className="w-48 xl:w-64 pl-9 h-9 bg-secondary/50 border-border rounded-full text-sm"
                />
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

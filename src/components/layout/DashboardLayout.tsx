import { ReactNode, useState } from "react";
import DashboardSidebar from "./DashboardSidebar";
import MobileBottomNav from "./MobileBottomNav";
import { Bell, Search, User, Menu, LogOut, Wallet, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useWallet } from "@/hooks/useWallet";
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
  const { data: profile } = useProfile();
  const { formatCurrency } = useSelectedCurrency();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();

  const userName = profile?.full_name || user?.user_metadata?.full_name || "User";

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden overscroll-none">
      <DashboardSidebar 
        isAdmin={isAdmin} 
        open={sidebarOpen} 
        onOpenChange={setSidebarOpen} 
      />

      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/40">
          <div className="flex items-center justify-between h-14 sm:h-16 px-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 sm:gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden w-9 h-9 rounded-lg hover:bg-secondary touch-manipulation"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              {/* Search - Hidden on mobile */}
              <div className="relative hidden md:block group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input
                  placeholder="Search services, orders..."
                  className="w-72 lg:w-80 pl-11 pr-4 bg-secondary/50 border-0 rounded-xl focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:bg-card transition-all duration-200"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Mobile Balance */}
              <Button
                variant="ghost"
                size="sm"
                className="sm:hidden gap-1 text-xs px-2 h-8 rounded-lg touch-manipulation"
                onClick={() => navigate("/dashboard/wallet")}
              >
                <Wallet className="w-3.5 h-3.5 text-primary" />
                <span className="font-semibold text-xs">{formatCurrency(wallet?.balance || 0)}</span>
              </Button>

              {/* Desktop Balance */}
              <div 
                className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer hover:shadow-sm transition-all duration-200 touch-manipulation"
                style={{ 
                  background: 'linear-gradient(135deg, hsl(var(--primary) / 0.08) 0%, hsl(var(--accent) / 0.08) 100%)',
                  border: '1px solid hsl(var(--primary) / 0.15)'
                }}
                onClick={() => navigate("/dashboard/wallet")}
              >
                <div className="flex items-center gap-1">
                  <Wallet className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground font-medium hidden lg:inline">Balance</span>
                </div>
                <span className="font-bold text-sm text-foreground">
                  {formatCurrency(wallet?.balance || 0)}
                </span>
              </div>

              {/* Currency Selector */}
              <CurrencySelector />

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Notifications - Hidden on very small screens */}
              <Button variant="ghost" size="icon" className="relative w-9 h-9 rounded-lg hover:bg-secondary hidden xs:flex touch-manipulation">
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full ring-2 ring-background" />
              </Button>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-lg w-9 h-9 hover:bg-secondary touch-manipulation">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-sm relative overflow-hidden">
                      <User className="w-4 h-4 text-primary-foreground relative z-10" />
                      <Sparkles className="absolute top-0.5 right-0.5 w-2 h-2 text-white/40" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl shadow-lg">
                  <div className="px-3 py-2 rounded-lg bg-secondary/50 mb-2">
                    <p className="text-sm font-semibold truncate">{userName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut} 
                    className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-lg cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-3 sm:p-6 lg:p-8 pb-20 lg:pb-8 animate-fade-in overscroll-contain">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
};

export default DashboardLayout;
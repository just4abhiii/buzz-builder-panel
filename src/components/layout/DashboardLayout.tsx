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
    <div className="min-h-screen bg-background">
      <DashboardSidebar 
        isAdmin={isAdmin} 
        open={sidebarOpen} 
        onOpenChange={setSidebarOpen} 
      />

      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-background/70 backdrop-blur-2xl border-b border-border/50">
          <div className="flex items-center justify-between h-16 sm:h-18 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 sm:gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden hover:bg-secondary"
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

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Balance (icon only) */}
              <Button
                variant="ghost"
                size="sm"
                className="sm:hidden gap-1.5 text-xs px-2.5 rounded-lg"
                onClick={() => navigate("/dashboard/wallet")}
              >
                <Wallet className="w-4 h-4 text-primary" />
                <span className="font-bold">{formatCurrency(wallet?.balance || 0)}</span>
              </Button>

              {/* Desktop Balance */}
              <div 
                className="hidden sm:flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer hover:shadow-md transition-all duration-200"
                style={{ 
                  background: 'linear-gradient(135deg, hsl(var(--primary) / 0.1) 0%, hsl(var(--accent) / 0.1) 100%)',
                  border: '1px solid hsl(var(--primary) / 0.2)'
                }}
                onClick={() => navigate("/dashboard/wallet")}
              >
                <div className="flex items-center gap-1.5">
                  <Wallet className="w-4 h-4 text-primary" />
                  <span className="text-xs text-muted-foreground font-medium">Balance</span>
                </div>
                <span className="font-bold text-foreground">
                  {formatCurrency(wallet?.balance || 0)}
                </span>
              </div>

              {/* Currency Selector */}
              <CurrencySelector />

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative w-10 h-10 rounded-xl hover:bg-secondary">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-destructive rounded-full ring-2 ring-background animate-pulse" />
              </Button>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-xl w-10 h-10 hover:bg-secondary">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center shadow-md relative overflow-hidden">
                      <User className="w-4 h-4 text-primary-foreground relative z-10" />
                      <Sparkles className="absolute top-0.5 right-0.5 w-2.5 h-2.5 text-white/50" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 p-2 rounded-xl shadow-premium">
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
        <main className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 animate-fade-in">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
};

export default DashboardLayout;
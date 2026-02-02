import { ReactNode, useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar";
import MobileBottomNav from "./MobileBottomNav";
import { Bell, Search, User, Menu, LogOut, Wallet, Sparkles, Instagram, Youtube, Facebook, Send, Globe, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/hooks/useWallet";
import { useIsAdmin } from "@/hooks/useUserRole";
import { useProfile, useSelectedCurrency } from "@/hooks/useProfile";
import { useServices } from "@/hooks/useServices";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CurrencySelector } from "@/components/CurrencySelector";
import { cn } from "@/lib/utils";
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

// Custom TikTok icon
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const getPlatformIcon = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return <Instagram className="w-4 h-4" />;
  if (lower.includes("youtube")) return <Youtube className="w-4 h-4" />;
  if (lower.includes("facebook")) return <Facebook className="w-4 h-4" />;
  if (lower.includes("telegram")) return <Send className="w-4 h-4" />;
  if (lower.includes("tiktok")) return <TikTokIcon className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
};

const getPlatformColor = (category: string) => {
  const lower = category.toLowerCase();
  if (lower.includes("instagram")) return "bg-gradient-to-br from-[#f09433] via-[#e6683c] to-[#bc1888]";
  if (lower.includes("youtube")) return "bg-[#FF0000]";
  if (lower.includes("facebook")) return "bg-[#1877F2]";
  if (lower.includes("telegram")) return "bg-[#0088cc]";
  if (lower.includes("tiktok")) return "bg-black";
  return "bg-primary";
};

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut } = useAuth();
  const { data: wallet } = useWallet();
  const { data: profile } = useProfile();
  const { data: services = [] } = useServices();
  const { formatCurrency } = useSelectedCurrency();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get unique platforms from services
  const platforms = useMemo(() => {
    const cats = [...new Set(services.map(s => s.category).filter(c => c && c.trim() !== ""))].sort();
    return cats.slice(0, 6); // Show top 6 platforms
  }, [services]);

  const userName = profile?.full_name || user?.user_metadata?.full_name || "User";
  
  // Check if we're on a page that should show platform chips
  const showPlatformChips = location.pathname.includes('/order') || 
                            location.pathname === '/order' ||
                            location.pathname.includes('/services');

  const handlePlatformClick = (platform?: string) => {
    if (platform) {
      navigate(`/order?category=${encodeURIComponent(platform)}`);
    } else {
      navigate('/order');
    }
  };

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
        {/* Top Header - Premium */}
        <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-2xl border-b border-border/40 shadow-sm">
          {/* Main Header Row */}
          <div className="flex items-center justify-between h-16 sm:h-18 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 sm:gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden w-10 h-10 rounded-xl hover:bg-secondary/80 touch-manipulation"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-5 h-5" />
              </Button>
              
              {/* Search - Hidden on mobile */}
              <div className="relative hidden md:block group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input
                  placeholder="Search services, orders..."
                  className="w-72 lg:w-80 pl-11 pr-4 bg-secondary/60 border-2 border-transparent rounded-xl focus-visible:ring-0 focus-visible:border-primary/40 focus-visible:bg-card transition-all duration-300"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Balance */}
              <Button
                variant="ghost"
                size="sm"
                className="sm:hidden gap-1.5 text-xs px-3 h-9 rounded-xl bg-primary/10 hover:bg-primary/20 touch-manipulation"
                onClick={() => navigate("/wallet")}
              >
                <Wallet className="w-4 h-4 text-primary" />
                <span className="font-bold text-foreground">{formatCurrency(wallet?.balance || 0)}</span>
              </Button>

              {/* Desktop Balance - Enhanced */}
              <div 
                className="hidden sm:flex items-center gap-3 px-4 py-2.5 rounded-xl cursor-pointer hover:shadow-md transition-all duration-300 touch-manipulation"
                style={{ 
                  background: 'linear-gradient(135deg, hsl(var(--primary) / 0.1) 0%, hsl(var(--accent) / 0.08) 100%)',
                  border: '2px solid hsl(var(--primary) / 0.2)'
                }}
                onClick={() => navigate("/wallet")}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-md">
                  <Wallet className="w-4 h-4 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide hidden lg:block">Balance</span>
                  <span className="font-bold text-sm text-foreground">
                    {formatCurrency(wallet?.balance || 0)}
                  </span>
                </div>
              </div>

              {/* Currency Selector */}
              <CurrencySelector />

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative w-10 h-10 rounded-xl hover:bg-secondary/80 hidden xs:flex touch-manipulation">
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full ring-2 ring-background" />
              </Button>

              {/* User Menu - Enhanced */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-xl w-10 h-10 hover:bg-secondary/80 touch-manipulation">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary via-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25 relative overflow-hidden">
                      <User className="w-4 h-4 text-primary-foreground relative z-10" />
                      <Sparkles className="absolute top-1 right-1 w-2.5 h-2.5 text-white/50" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 p-2 rounded-xl shadow-xl border-2 border-border/50">
                  <div className="px-3 py-3 rounded-lg bg-gradient-to-r from-secondary to-secondary/50 mb-2">
                    <p className="text-sm font-bold truncate">{userName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleSignOut} 
                    className="text-destructive focus:text-destructive focus:bg-destructive/10 rounded-lg cursor-pointer py-2.5"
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
        {/* Extra bottom padding on mobile so content never sits under the fixed bottom nav (incl. the raised center button). */}
        <main className="p-3 sm:p-6 lg:p-8 pb-32 sm:pb-28 lg:pb-8 animate-fade-in">{children}</main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
};

export default DashboardLayout;
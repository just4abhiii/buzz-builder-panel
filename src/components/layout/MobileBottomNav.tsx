import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, History, Wallet, Package, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSwipeGesture, triggerHaptic } from "@/hooks/useSwipeGesture";
import { useCallback, useMemo } from "react";

const navItems = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/services", label: "Services", icon: Package },
  { href: "/dashboard/new-order", label: "Order", icon: ShoppingCart, primary: true },
  { href: "/dashboard/orders", label: "Orders", icon: History },
  { href: "/dashboard/wallet", label: "Wallet", icon: Wallet },
];

const MobileBottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return location.pathname === "/dashboard";
    }
    return location.pathname.startsWith(href);
  };

  // Find current index in nav items
  const currentIndex = useMemo(() => {
    return navItems.findIndex((item) => isActive(item.href));
  }, [location.pathname]);

  // Swipe handlers
  const handleSwipeLeft = useCallback(() => {
    if (currentIndex < navItems.length - 1) {
      triggerHaptic("medium");
      navigate(navItems[currentIndex + 1].href);
    }
  }, [currentIndex, navigate]);

  const handleSwipeRight = useCallback(() => {
    if (currentIndex > 0) {
      triggerHaptic("medium");
      navigate(navItems[currentIndex - 1].href);
    }
  }, [currentIndex, navigate]);

  // Enable swipe gestures
  useSwipeGesture({
    onSwipeLeft: handleSwipeLeft,
    onSwipeRight: handleSwipeRight,
    threshold: 80,
    enabled: true,
  });

  // Handle nav item click with haptic
  const handleNavClick = () => {
    triggerHaptic("light");
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-2xl border-t border-border/50 lg:hidden safe-area-bottom shadow-[0_-4px_24px_rgba(0,0,0,0.08)]">
      {/* Swipe indicator dots */}
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex gap-1.5 bg-card/80 backdrop-blur-lg px-3 py-1.5 rounded-full border border-border/40 shadow-md">
        {navItems.map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              idx === currentIndex 
                ? "bg-primary w-5" 
                : "bg-muted-foreground/25 w-1.5"
            )}
          />
        ))}
      </div>

      <div className="flex items-center justify-around h-18 px-2 pt-1">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={handleNavClick}
              className={cn(
                "flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-2xl transition-all duration-200 min-w-[56px]",
                item.primary && !active && "relative",
                active 
                  ? "text-primary" 
                  : "text-muted-foreground active:scale-95"
              )}
            >
              {item.primary ? (
                <div className={cn(
                  "relative flex items-center justify-center w-14 h-14 rounded-2xl -mt-8 shadow-xl transition-all active:scale-90",
                  active 
                    ? "bg-primary text-primary-foreground shadow-primary/40" 
                    : "bg-gradient-to-br from-primary via-primary to-accent text-primary-foreground shadow-primary/30"
                )}>
                  <Icon className="w-6 h-6 relative z-10" />
                  <Sparkles className="absolute top-1 right-1 w-3 h-3 text-white/60 animate-pulse-subtle" />
                  {/* Glow effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary to-accent blur-lg opacity-40 -z-10" />
                </div>
              ) : (
                <div className={cn(
                  "flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 active:scale-90",
                  active && "bg-primary/10"
                )}>
                  <Icon className={cn(
                    "w-5 h-5 transition-colors",
                    active ? "text-primary" : "text-muted-foreground"
                  )} />
                </div>
              )}
              <span className={cn(
                "text-[10px] font-semibold tracking-wide",
                item.primary && "-mt-0.5",
                active ? "text-primary" : "text-muted-foreground"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
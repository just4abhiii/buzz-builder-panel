import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, History, Wallet, Package, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { triggerHaptic } from "@/hooks/useSwipeGesture";

const navItems = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/services", label: "Services", icon: Package },
  { href: "/dashboard/new-order", label: "Order", icon: ShoppingCart, primary: true },
  { href: "/dashboard/orders", label: "Orders", icon: History },
  { href: "/dashboard/wallet", label: "Wallet", icon: Wallet },
];

const MobileBottomNav = () => {
  const location = useLocation();
  
  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return location.pathname === "/dashboard";
    }
    return location.pathname.startsWith(href);
  };

  // Handle nav item click with haptic
  const handleNavClick = () => {
    triggerHaptic("light");
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border/50 lg:hidden safe-area-bottom shadow-[0_-2px_20px_rgba(0,0,0,0.06)]">
      <div className="flex items-center justify-around h-16 px-1">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={handleNavClick}
              className={cn(
                "flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all duration-200 min-w-[60px] touch-manipulation",
                item.primary && !active && "relative",
                active 
                  ? "text-primary" 
                  : "text-muted-foreground active:scale-95 active:opacity-70"
              )}
            >
              {item.primary ? (
                <div className={cn(
                  "relative flex items-center justify-center w-12 h-12 rounded-xl -mt-5 shadow-lg transition-all touch-manipulation",
                  active 
                    ? "bg-primary text-primary-foreground shadow-primary/30" 
                    : "bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-primary/20"
                )}>
                  <Icon className="w-5 h-5 relative z-10" />
                  <Sparkles className="absolute top-1 right-1 w-2.5 h-2.5 text-white/50" />
                </div>
              ) : (
                <div className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200 touch-manipulation",
                  active && "bg-primary/10"
                )}>
                  <Icon className={cn(
                    "w-5 h-5 transition-colors",
                    active ? "text-primary" : "text-muted-foreground"
                  )} />
                </div>
              )}
              <span className={cn(
                "text-[10px] font-medium mt-0.5",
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
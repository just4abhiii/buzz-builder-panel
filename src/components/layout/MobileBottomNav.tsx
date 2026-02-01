import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, History, Wallet, Package, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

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

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/98 backdrop-blur-2xl border-t border-border/40 lg:hidden safe-area-bottom">
      {/* Gradient glow effect at top */}
      <div className="absolute -top-px left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      
      <div className="flex items-center justify-around h-[68px] px-2">
        {navItems.map((item, index) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 min-w-[56px] select-none touch-manipulation",
                active && !item.primary && "bg-primary/8"
              )}
            >
              {item.primary ? (
                // Center elevated button
                <motion.div 
                  whileTap={{ scale: 0.92 }}
                  className={cn(
                    "relative flex items-center justify-center w-14 h-14 rounded-2xl -mt-7 transition-all",
                    active 
                      ? "bg-primary shadow-lg shadow-primary/40" 
                      : "bg-gradient-to-br from-primary via-primary to-accent shadow-xl shadow-primary/30"
                  )}
                >
                  {/* Ripple effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent opacity-50" />
                  
                  <Icon className="w-6 h-6 text-primary-foreground relative z-10" />
                  
                  {/* Decorative sparkle */}
                  <Sparkles className="absolute -top-1 -right-1 w-3.5 h-3.5 text-white/60" />
                  
                  {/* Pulse ring when active */}
                  {active && (
                    <div className="absolute inset-0 rounded-2xl border-2 border-primary-foreground/30 animate-pulse" />
                  )}
                </motion.div>
              ) : (
                // Regular nav items
                <motion.div 
                  whileTap={{ scale: 0.9 }}
                  className={cn(
                    "flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200",
                    active 
                      ? "bg-primary/15 text-primary" 
                      : "text-muted-foreground"
                  )}
                >
                  <Icon className="w-[22px] h-[22px]" />
                </motion.div>
              )}
              
              <span className={cn(
                "text-[10px] font-semibold mt-0.5 tracking-wide",
                item.primary && "-mt-0",
                active 
                  ? item.primary ? "text-primary" : "text-primary" 
                  : "text-muted-foreground"
              )}>
                {item.label}
              </span>
              
              {/* Active indicator dot */}
              {active && !item.primary && (
                <motion.div 
                  layoutId="activeNavDot"
                  className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary"
                  transition={{ type: "spring", bounce: 0.3, duration: 0.5 }}
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;

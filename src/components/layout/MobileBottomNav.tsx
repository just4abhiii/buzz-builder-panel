import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, History, Wallet, Package, Sparkles, Gift } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { href: "/services", label: "Services", icon: Package },
  { href: "/affiliates", label: "Affiliates", icon: Gift },
  { href: "/order", label: "Order", icon: ShoppingCart, primary: true },
  { href: "/orders", label: "History", icon: History },
  { href: "/wallet", label: "Wallet", icon: Wallet },
];

const MobileBottomNav = () => {
  const location = useLocation();
  
  const isActive = (href: string) => {
    return location.pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/98 backdrop-blur-2xl border-t-2 border-border/40 lg:hidden safe-area-bottom shadow-2xl">
      {/* Gradient glow effect at top */}
      <div className="absolute -top-px left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      
      <div className="flex items-center justify-around h-[72px] px-2">
        {navItems.map((item, index) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-300 min-w-[60px] select-none touch-manipulation",
                active && !item.primary && "bg-primary/10"
              )}
            >
              {item.primary ? (
                // Center elevated button - Enhanced
                <motion.div 
                  whileTap={{ scale: 0.92 }}
                  className={cn(
                    "relative flex items-center justify-center w-15 h-15 rounded-2xl -mt-8 transition-all",
                    active 
                      ? "bg-primary shadow-xl shadow-primary/50" 
                      : "bg-gradient-to-br from-primary via-primary to-accent shadow-2xl shadow-primary/40"
                  )}
                  style={{ width: '60px', height: '60px' }}
                >
                  {/* Ripple effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/25 to-transparent opacity-60" />
                  
                  <Icon className="w-7 h-7 text-primary-foreground relative z-10" />
                  
                  {/* Decorative sparkle */}
                  <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-white/70" />
                  
                  {/* Pulse ring when active */}
                  {active && (
                    <div className="absolute inset-0 rounded-2xl border-2 border-primary-foreground/40 animate-pulse" />
                  )}
                </motion.div>
              ) : (
                // Regular nav items - Enhanced
                <motion.div 
                  whileTap={{ scale: 0.9 }}
                  className={cn(
                    "flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-300",
                    active 
                      ? "bg-primary/15 text-primary shadow-lg shadow-primary/20" 
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="w-6 h-6" />
                </motion.div>
              )}
              
              <span className={cn(
                "text-[10px] font-bold mt-0.5 tracking-wide uppercase",
                item.primary && "-mt-0",
                active 
                  ? "text-primary" 
                  : "text-muted-foreground"
              )}>
                {item.label}
              </span>
              
              {/* Active indicator dot */}
              {active && !item.primary && (
                <motion.div 
                  layoutId="activeNavDot"
                  className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-primary shadow-lg shadow-primary/50"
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

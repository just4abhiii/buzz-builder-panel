import { forwardRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, History, Wallet, Package, Gift } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/services", label: "Services", icon: Package },
  { href: "/affiliates", label: "Affiliates", icon: Gift },
  { href: "/order", label: "Order", icon: ShoppingCart, primary: true },
  { href: "/orders", label: "History", icon: History },
  { href: "/wallet", label: "Wallet", icon: Wallet },
];

const MobileBottomNav = forwardRef<HTMLElement>((_, ref) => {
  const location = useLocation();
  
  const isActive = (href: string) => {
    return location.pathname.startsWith(href);
  };

  return (
    <nav ref={ref} className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border lg:hidden safe-area-bottom shadow-lg">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-1.5 px-3 rounded-xl min-w-[60px] transition-all duration-200",
                active && !item.primary && "text-primary",
                !active && !item.primary && "text-muted-foreground"
              )}
            >
              {item.primary ? (
                <div className={cn(
                  "flex items-center justify-center w-14 h-14 rounded-2xl -mt-8 shadow-lg transition-transform",
                  active 
                    ? "gradient-indigo-purple scale-110" 
                    : "gradient-indigo-purple"
                )}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              ) : (
                <div className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-xl transition-all",
                  active && "bg-primary/10"
                )}>
                  <Icon className={cn("w-5 h-5", active && "text-primary")} />
                </div>
              )}
              
              <span className={cn(
                "text-[10px] font-medium mt-0.5",
                item.primary && "mt-1.5",
                active && !item.primary && "text-primary font-semibold"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
});

MobileBottomNav.displayName = "MobileBottomNav";

export default MobileBottomNav;

import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, History, Wallet, Package } from "lucide-react";
import { cn } from "@/lib/utils";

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
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border lg:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-1 px-3 rounded-xl transition-all duration-200 min-w-[60px]",
                item.primary && !active && "relative",
                active 
                  ? "text-primary" 
                  : "text-muted-foreground active:scale-95"
              )}
            >
              {item.primary ? (
                <div className={cn(
                  "flex items-center justify-center w-12 h-12 rounded-full -mt-6 shadow-lg transition-all",
                  active 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-gradient-to-br from-primary to-accent text-primary-foreground"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
              ) : (
                <div className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-xl transition-colors",
                  active && "bg-primary/10"
                )}>
                  <Icon className={cn("w-5 h-5", active && "text-primary")} />
                </div>
              )}
              <span className={cn(
                "text-[10px] font-medium",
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

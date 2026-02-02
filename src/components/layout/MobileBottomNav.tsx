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

const MobileBottomNav = () => {
  const location = useLocation();
  
  const isActive = (href: string) => {
    return location.pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border lg:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-1.5 px-3 rounded-lg min-w-[60px]",
                active && "text-primary",
                !active && "text-muted-foreground"
              )}
            >
              {item.primary ? (
                <div className={cn(
                  "flex items-center justify-center w-12 h-12 rounded-xl -mt-6",
                  active ? "bg-primary text-primary-foreground" : "bg-primary/90 text-primary-foreground"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
              ) : (
                <div className="flex items-center justify-center w-10 h-10 rounded-lg">
                  <Icon className="w-5 h-5" />
                </div>
              )}
              
              <span className={cn(
                "text-[10px] font-medium mt-0.5",
                item.primary && "mt-1"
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

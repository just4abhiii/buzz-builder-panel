import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  History,
  Wallet,
  Settings,
  HelpCircle,
  LogOut,
  Users,
  Database,
  BarChart3,
  Key,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Sparkles,
  Zap,
  ArrowDownLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BRAND_NAME } from "@/lib/brand";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import logoIcon from "@/assets/logo-icon.png";

interface SidebarLink {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

interface SidebarSection {
  title?: string;
  links: SidebarLink[];
}

const userSections: SidebarSection[] = [
  {
    links: [
      { href: "/order", label: "New Order", icon: <ShoppingCart className="w-5 h-5" /> },
      { href: "/quick-drip", label: "Quick Drip", icon: <Zap className="w-5 h-5" />, badge: "New" },
      { href: "/services", label: "Services", icon: <Package className="w-5 h-5" /> },
      { href: "/orders", label: "Orders", icon: <History className="w-5 h-5" /> },
      { href: "/wallet", label: "Wallet", icon: <Wallet className="w-5 h-5" /> },
      { href: "/affiliates", label: "Affiliates", icon: <Users className="w-5 h-5" /> },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/api", label: "API Access", icon: <Key className="w-5 h-5" /> },
      { href: "/settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
      { href: "/support", label: "Support", icon: <HelpCircle className="w-5 h-5" />, badge: "2" },
    ],
  },
];

const adminSections: SidebarSection[] = [
  {
    title: "Admin",
    links: [
      { href: "/admin", label: "Overview", icon: <BarChart3 className="w-5 h-5" /> },
      { href: "/admin/providers", label: "Providers", icon: <Database className="w-5 h-5" /> },
      { href: "/admin/services", label: "Services", icon: <Package className="w-5 h-5" /> },
      { href: "/admin/users", label: "Users", icon: <Users className="w-5 h-5" /> },
      { href: "/admin/orders", label: "All Orders", icon: <History className="w-5 h-5" /> },
      { href: "/admin/transactions", label: "Transactions", icon: <Receipt className="w-5 h-5" /> },
      { href: "/admin/affiliates", label: "Affiliates", icon: <Wallet className="w-5 h-5" /> },
      { href: "/admin/withdrawals", label: "Withdrawals", icon: <ArrowDownLeft className="w-5 h-5" /> },
      { href: "/admin/support", label: "Support", icon: <HelpCircle className="w-5 h-5" /> },
    ],
  },
];

interface DashboardSidebarProps {
  isAdmin?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const SidebarContent = ({ 
  isAdmin = false, 
  collapsed = false, 
  onNavigate 
}: { 
  isAdmin: boolean; 
  collapsed?: boolean;
  onNavigate?: () => void;
}) => {
  const location = useLocation();
  const sections = isAdmin ? [...userSections, ...adminSections] : userSections;
  const isActive = (href: string) => location.pathname === href;

  return (
    <div className="flex flex-col h-full bg-sidebar">
      {/* Logo */}
      <div className="p-5 border-b border-sidebar-border/50">
        <Link to="/order" className="flex items-center gap-3 group" onClick={onNavigate}>
          <div className="relative w-11 h-11 rounded-xl overflow-hidden shadow-lg shadow-primary/25 flex-shrink-0 group-hover:shadow-primary/40 transition-shadow">
            <img src={logoIcon} alt={BRAND_NAME} className="w-full h-full object-cover" />
            <Sparkles className="absolute top-1 right-1 w-3 h-3 text-white/60 animate-pulse-subtle" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-xl font-display font-bold text-sidebar-foreground tracking-tight">
                {BRAND_NAME}
              </span>
              <span className="text-[10px] text-sidebar-foreground/50 uppercase tracking-widest">
                Premium Panel
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
        {sections.map((section, idx) => (
          <div key={idx}>
            {section.title && !collapsed && (
              <h3 className="text-[11px] font-semibold text-sidebar-foreground/40 uppercase tracking-[0.15em] mb-3 px-3">
                {section.title}
              </h3>
            )}
            <ul className="space-y-1">
              {section.links.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                      isActive(link.href)
                        ? "sidebar-link-active text-primary-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground active:scale-[0.98]"
                    )}
                  >
                    <span className={cn(
                      "transition-transform duration-200",
                      isActive(link.href) && "scale-110"
                    )}>
                      {link.icon}
                    </span>
                    {!collapsed && (
                      <>
                        <span className="flex-1">{link.label}</span>
                        {link.badge && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-destructive text-destructive-foreground animate-pulse-subtle">
                            {link.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border/50">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-sidebar-foreground/60 hover:bg-destructive/10 hover:text-destructive transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span>Logout</span>}
        </Link>
      </div>
    </div>
  );
};

// Desktop Sidebar
const DesktopSidebar = ({ isAdmin = false }: { isAdmin: boolean }) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen border-r border-sidebar-border/30 transition-all duration-300 hidden lg:block shadow-xl",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex flex-col h-full">
        <SidebarContent isAdmin={isAdmin} collapsed={collapsed} />
        
        {/* Collapse Toggle */}
        <div className="absolute bottom-20 right-0 translate-x-1/2">
          <Button
            variant="outline"
            size="icon"
            className="rounded-full w-8 h-8 bg-card border-border shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </aside>
  );
};

// Mobile Sidebar (Sheet)
const MobileSidebar = ({ 
  isAdmin = false, 
  open, 
  onOpenChange 
}: { 
  isAdmin: boolean; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="p-0 w-[280px] border-r-0 bg-sidebar">
        <SidebarContent isAdmin={isAdmin} onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
};

const DashboardSidebar = ({ isAdmin = false, open = false, onOpenChange }: DashboardSidebarProps) => {
  return (
    <>
      <DesktopSidebar isAdmin={isAdmin} />
      {onOpenChange && (
        <MobileSidebar isAdmin={isAdmin} open={open} onOpenChange={onOpenChange} />
      )}
    </>
  );
};

export default DashboardSidebar;
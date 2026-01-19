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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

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
      { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
      { href: "/dashboard/new-order", label: "New Order", icon: <ShoppingCart className="w-5 h-5" /> },
      { href: "/dashboard/services", label: "Services", icon: <Package className="w-5 h-5" /> },
      { href: "/dashboard/orders", label: "Orders", icon: <History className="w-5 h-5" /> },
      { href: "/dashboard/wallet", label: "Wallet", icon: <Wallet className="w-5 h-5" /> },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/dashboard/api", label: "API Access", icon: <Key className="w-5 h-5" /> },
      { href: "/dashboard/settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
      { href: "/dashboard/support", label: "Support", icon: <HelpCircle className="w-5 h-5" />, badge: "2" },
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
    <div className="flex flex-col h-full sidebar-gradient">
      {/* Logo */}
      <div className="p-5 border-b border-white/5">
        <Link to="/dashboard" className="flex items-center gap-3 group" onClick={onNavigate}>
          <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg flex-shrink-0 group-hover:shadow-xl group-hover:scale-105 transition-all duration-200">
            <span className="text-lg font-bold text-white">S</span>
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-lg font-display font-bold text-white tracking-tight">
                SmartSMM
              </span>
              <span className="text-[10px] text-white/40 uppercase tracking-[0.2em] font-medium">
                Panel
              </span>
            </div>
          )}
          {!collapsed && (
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin">
        {sections.map((section, idx) => (
          <div key={idx}>
            {section.title && !collapsed && (
              <h3 className="text-[11px] font-semibold text-white/30 uppercase tracking-[0.2em] mb-3 px-3">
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
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200",
                      isActive(link.href)
                        ? "sidebar-link-active text-white shadow-lg"
                        : "text-white/60 hover:text-white hover:bg-white/5 active:scale-[0.98]"
                    )}
                  >
                    <span className={cn(
                      "transition-all duration-200",
                      isActive(link.href) && "scale-110 text-white"
                    )}>
                      {link.icon}
                    </span>
                    {!collapsed && (
                      <>
                        <span className="flex-1">{link.label}</span>
                        {link.badge && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-destructive text-white shadow-sm">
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
      <div className="p-4 border-t border-white/5">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-white/50 hover:bg-destructive/20 hover:text-destructive transition-all duration-200"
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
        "fixed left-0 top-0 z-40 h-screen transition-all duration-300 hidden lg:block",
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
      <SheetContent side="left" className="p-0 w-[280px] border-r-0 bg-transparent">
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

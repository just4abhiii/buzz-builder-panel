import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  History,
  Wallet,
  Receipt,
  Settings,
  HelpCircle,
  LogOut,
  Zap,
  Users,
  Database,
  BarChart3,
  Key,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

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
}

const DashboardSidebar = ({ isAdmin = false }: DashboardSidebarProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const sections = isAdmin ? [...userSections, ...adminSections] : userSections;

  const isActive = (href: string) => location.pathname === href;

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-screen bg-card border-r border-border transition-all duration-300",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="p-4 border-b border-border">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg flex-shrink-0">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            {!collapsed && (
              <span className="text-xl font-display font-bold gradient-text">SMM Pro</span>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-6">
          {sections.map((section, idx) => (
            <div key={idx}>
              {section.title && !collapsed && (
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-3">
                  {section.title}
                </h3>
              )}
              <ul className="space-y-1">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                        isActive(link.href)
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      )}
                    >
                      {link.icon}
                      {!collapsed && (
                        <>
                          <span className="flex-1">{link.label}</span>
                          {link.badge && (
                            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-destructive text-destructive-foreground">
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
        <div className="p-4 border-t border-border space-y-2">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5" />
                <span>Collapse</span>
              </>
            )}
          </button>
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {!collapsed && <span>Logout</span>}
          </Link>
        </div>
      </div>
    </aside>
  );
};

export default DashboardSidebar;

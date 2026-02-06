import { Link, useLocation, useNavigate } from "react-router-dom";
import {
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
  Receipt,
  Zap,
  ArrowDownLeft,
  FileText,
  Mail,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BRAND_NAME } from "@/lib/brand";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { useAuth } from "@/contexts/AuthContext";
import logoIcon from "@/assets/logo-icon.png";

interface SidebarLink {
  href: string;
  label: string;
  icon: React.ReactNode;
}

interface SidebarSection {
  title?: string;
  links: SidebarLink[];
}

const userSections: SidebarSection[] = [
  {
    links: [
      { href: "/order", label: "New Order", icon: <ShoppingCart className="w-5 h-5" /> },
      { href: "/quick-drip", label: "Quick Drip", icon: <Zap className="w-5 h-5" /> },
      { href: "/combo", label: "Combo Packs", icon: <Layers className="w-5 h-5" /> },
      { href: "/services", label: "Services", icon: <Package className="w-5 h-5" /> },
      { href: "/orders", label: "Orders", icon: <History className="w-5 h-5" /> },
      { href: "/wallet", label: "Add Funds", icon: <Wallet className="w-5 h-5" /> },
      { href: "/affiliates", label: "Affiliates", icon: <Users className="w-5 h-5" /> },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/api", label: "API Access", icon: <Key className="w-5 h-5" /> },
      { href: "/settings", label: "Settings", icon: <Settings className="w-5 h-5" /> },
      { href: "/support", label: "Support", icon: <HelpCircle className="w-5 h-5" /> },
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
      { href: "/admin/combo-services", label: "Combo Bundles", icon: <Layers className="w-5 h-5" /> },
      { href: "/admin/users", label: "Users", icon: <Users className="w-5 h-5" /> },
      { href: "/admin/orders", label: "All Orders", icon: <History className="w-5 h-5" /> },
      { href: "/admin/transactions", label: "Transactions", icon: <Receipt className="w-5 h-5" /> },
      { href: "/admin/affiliates", label: "Affiliates", icon: <Wallet className="w-5 h-5" /> },
      { href: "/admin/withdrawals", label: "Withdrawals", icon: <ArrowDownLeft className="w-5 h-5" /> },
      { href: "/admin/content", label: "Content", icon: <FileText className="w-5 h-5" /> },
      { href: "/admin/broadcast", label: "Broadcast", icon: <Mail className="w-5 h-5" /> },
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
  onNavigate 
}: { 
  isAdmin: boolean; 
  onNavigate?: () => void;
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const sections = isAdmin ? [...userSections, ...adminSections] : userSections;
  const isActive = (href: string) => location.pathname === href;

  const handleLogout = async () => {
    await signOut();
    onNavigate?.();
    navigate("/");
  };

  return (
    <div className="flex flex-col h-full bg-sidebar relative overflow-hidden">
      {/* Decorative gradient orbs */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
      <div className="absolute bottom-20 left-0 w-24 h-24 bg-accent/5 rounded-full -translate-x-1/2 blur-2xl" />
      
      {/* Logo */}
      <div className="p-5 border-b border-sidebar-border relative z-10">
        <Link to="/order" className="flex items-center gap-3" onClick={onNavigate}>
          <img src={logoIcon} alt={BRAND_NAME} className="w-10 h-10 rounded-xl" />
          <span className="text-lg font-bold gradient-text">{BRAND_NAME}</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin relative z-10">
        {sections.map((section, idx) => (
          <div key={idx}>
            {section.title && (
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-3">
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
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                      isActive(link.href)
                        ? "sidebar-link-active"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    )}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border relative z-10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

// Desktop Sidebar
const DesktopSidebar = ({ isAdmin = false }: { isAdmin: boolean }) => {
  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-sidebar-border hidden lg:block bg-sidebar">
      <SidebarContent isAdmin={isAdmin} />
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
      <SheetContent side="left" className="p-0 w-[280px] border-r-0 bg-sidebar" aria-describedby={undefined}>
        <VisuallyHidden>
          <SheetTitle>Navigation Menu</SheetTitle>
        </VisuallyHidden>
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

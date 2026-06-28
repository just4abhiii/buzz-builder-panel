import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChevronRight, LogOut, Settings, Wallet, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { BRAND_NAME } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const FlagMark = ({ className = "w-7 h-5" }: { className?: string }) => (
  <div className={`${className} flex flex-col border border-[#0a0a0a] overflow-hidden shrink-0`}>
    <div className="flex-1 bg-white" />
    <div className="flex-1 bg-[#0039a6]" />
    <div className="flex-1 bg-[#d52b1e]" />
  </div>
);

const Navbar = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/public-services", label: "Services" },
    { href: "/api-docs", label: "API" },
    { href: "/contact", label: "Contact" },
  ];

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const isActive = (href: string) => location.pathname === href;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => { setIsOpen(false); }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-[#fafbfc] border-b-2 border-[#0a0a0a] transition-shadow ${
          scrolled ? "shadow-[0_2px_0_0_#d52b1e]" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[72px]">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 shrink-0" aria-label={`${BRAND_NAME} - Home`}>
              <FlagMark className="w-8 h-5" />
              <span className="font-display text-2xl sm:text-3xl tracking-tight uppercase text-[#0a0a0a] leading-none">
                {BRAND_NAME}
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`relative py-2 text-sm font-bold uppercase tracking-widest transition-colors ${
                    isActive(link.href)
                      ? "text-[#0a0a0a]"
                      : "text-[#0a0a0a]/60 hover:text-[#d52b1e]"
                  }`}
                >
                  {link.label}
                  {isActive(link.href) && (
                    <div className="absolute -bottom-0 left-0 right-0 h-[3px] bg-[#d52b1e]" />
                  )}
                </Link>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-4 shrink-0">
              {user ? (
                <>
                  <Button asChild className="h-11 px-6 rounded-none bg-[#d52b1e] hover:bg-[#0a0a0a] text-white font-bold uppercase tracking-wider text-sm transition-colors">
                    <Link to="/order" className="gap-2">
                      Dashboard <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-11 w-11 rounded-none border-2 border-[#0a0a0a] hover:bg-[#e8ecf1]">
                        <Menu className="w-5 h-5 text-[#0a0a0a]" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-none border-2 border-[#0a0a0a]">
                      <div className="px-3 py-2">
                        <p className="text-sm font-medium truncate">{user?.email}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate("/wallet")}>
                        <Wallet className="w-4 h-4 mr-2" /> Wallet
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/settings")}>
                        <Settings className="w-4 h-4 mr-2" /> Settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleSignOut} className="text-[#d52b1e] focus:text-[#d52b1e]">
                        <LogOut className="w-4 h-4 mr-2" /> Sign Out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-bold uppercase tracking-widest text-[#0a0a0a]/70 hover:text-[#d52b1e] transition-colors"
                  >
                    Sign In
                  </Link>
                  <Button asChild className="h-11 px-6 rounded-none bg-[#d52b1e] hover:bg-[#0a0a0a] text-white font-bold uppercase tracking-wider text-sm transition-colors">
                    <Link to="/register" className="gap-2">
                      Get Started <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </>
              )}
            </div>

            {/* Mobile actions */}
            {!user && (
              <div className="flex lg:hidden items-center gap-2">
                <Link to="/login" className="px-3 py-2 text-xs font-bold uppercase tracking-widest text-[#0a0a0a]">
                  Sign In
                </Link>
                <Button size="sm" asChild className="rounded-none px-4 h-10 bg-[#d52b1e] hover:bg-[#0a0a0a] text-white font-bold uppercase tracking-wider text-xs">
                  <Link to="/register">Sign Up</Link>
                </Button>
              </div>
            )}

            {user && (
              <button
                className="lg:hidden w-11 h-11 flex items-center justify-center border-2 border-[#0a0a0a] bg-white"
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle menu"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={() => setIsOpen(false)} />
      )}
      <div
        className={`fixed left-0 right-0 top-16 z-50 lg:hidden transition-all duration-200 ${
          isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="bg-white border-2 border-[#0a0a0a] mx-4 shadow-[6px_6px_0_0_#0a0a0a]">
          <div className="p-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center justify-between px-4 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${
                  isActive(link.href)
                    ? "bg-[#d52b1e] text-white"
                    : "text-[#0a0a0a] hover:bg-[#e8ecf1]"
                }`}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
                <ChevronRight className="w-4 h-4 opacity-60" />
              </Link>
            ))}
            <div className="pt-4 mt-2 border-t-2 border-[#0a0a0a] space-y-2">
              {user ? (
                <>
                  <Button className="w-full h-12 rounded-none bg-[#d52b1e] hover:bg-[#0a0a0a] text-white font-bold uppercase tracking-wider" asChild>
                    <Link to="/order" onClick={() => setIsOpen(false)}>Dashboard</Link>
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="h-11 rounded-none border-2 border-[#0a0a0a] font-bold uppercase tracking-widest text-xs" asChild>
                      <Link to="/wallet" onClick={() => setIsOpen(false)}>
                        <Wallet className="w-4 h-4 mr-1.5" /> Wallet
                      </Link>
                    </Button>
                    <Button variant="outline" className="h-11 rounded-none border-2 border-[#0a0a0a] font-bold uppercase tracking-widest text-xs" asChild>
                      <Link to="/settings" onClick={() => setIsOpen(false)}>
                        <Settings className="w-4 h-4 mr-1.5" /> Settings
                      </Link>
                    </Button>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full h-11 rounded-none border-2 border-[#d52b1e] text-[#d52b1e] font-bold uppercase tracking-widest text-xs hover:bg-[#d52b1e] hover:text-white"
                    onClick={() => { handleSignOut(); setIsOpen(false); }}
                  >
                    <LogOut className="w-4 h-4 mr-1.5" /> Sign Out
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;

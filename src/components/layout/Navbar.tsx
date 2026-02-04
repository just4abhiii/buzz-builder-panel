import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ChevronRight, LogOut, Settings, Wallet, Menu } from "lucide-react";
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
import logoIcon from "@/assets/logo-icon.png";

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

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Close menu when clicking outside
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled || isOpen
            ? 'bg-white border-b border-gray-100 shadow-sm' 
            : 'bg-white/80 backdrop-blur-sm'
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-[72px]">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label={`${BRAND_NAME} - Go to homepage`}>
              <img 
                src={logoIcon} 
                alt={`${BRAND_NAME} logo`}
                width={40}
                height={40}
                className="w-9 h-9 sm:w-10 sm:h-10" 
              />
              <span className="text-lg sm:text-xl font-bold" style={{ color: '#0F1225' }}>{BRAND_NAME}</span>
            </Link>

            {/* Desktop Navigation - Centered (hidden on tablet) */}
            <div className="hidden lg:flex items-center justify-center flex-1 gap-14">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`relative py-2 text-base font-semibold transition-colors ${
                    isActive(link.href) 
                      ? "text-[#5B4BFF]" 
                      : "text-[#6B6F8D] hover:text-[#5B4BFF]"
                  }`}
                >
                  {link.label}
                  {isActive(link.href) && (
                    <div className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF]" />
                  )}
                </Link>
              ))}
            </div>

            {/* Desktop Actions (hidden on tablet) */}
            <div className="hidden lg:flex items-center gap-5 shrink-0">
              {user ? (
                <>
                  <Button size="default" asChild className="rounded-xl px-6 h-11 shadow-lg shadow-[#5B4BFF]/25 bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] hover:opacity-95">
                    <Link to="/order" className="gap-2 font-semibold text-[15px]">
                      Dashboard
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full border border-[#5B4BFF]/20 hover:bg-[#5B4BFF]/10">
                        <Menu className="w-5 h-5 text-[#0F1225]" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <div className="px-3 py-2">
                        <p className="text-sm font-medium truncate">{user?.email}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate("/wallet")}>
                        <Wallet className="w-4 h-4 mr-2" />
                        Wallet
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate("/settings")}>
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-[15px] font-semibold text-[#6B6F8D] hover:text-[#5B4BFF] transition-colors">
                    Sign In
                  </Link>
                  <Button size="default" asChild className="rounded-xl px-6 h-11 shadow-lg shadow-[#5B4BFF]/25 bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] hover:opacity-95">
                    <Link to="/register" className="gap-2 font-semibold text-[15px]">
                      Get Started
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </>
              )}
            </div>

            {/* Mobile/Tablet Auth Buttons - Show when not logged in */}
            {!user && (
              <div className="flex lg:hidden items-center gap-2">
                <Link 
                  to="/login" 
                  className="px-4 py-2 text-sm font-semibold text-[#5B4BFF] hover:bg-[#5B4BFF]/10 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Button size="sm" asChild className="rounded-lg px-4 h-9 shadow-md shadow-[#5B4BFF]/25 bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] hover:opacity-95">
                  <Link to="/register" className="font-semibold text-sm">
                    Sign Up
                  </Link>
                </Button>
              </div>
            )}

            {/* Mobile/Tablet Menu Button - Only show when logged in */}
            {user && (
              <button
                className={`lg:hidden relative w-12 h-12 rounded-full flex flex-col items-center justify-center gap-[5px] transition-all duration-300 active:scale-95 ${
                  isOpen 
                    ? 'bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] shadow-lg shadow-[#5B4BFF]/40' 
                    : 'bg-white border border-gray-200 shadow-lg hover:shadow-xl'
                }`}
                onClick={() => setIsOpen(!isOpen)}
                aria-label="Toggle menu"
              >
                <span 
                  className={`block h-[3px] rounded-full transition-all duration-300 ${
                    isOpen 
                      ? 'w-5 bg-white rotate-45 translate-y-2' 
                      : 'w-5 bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF]'
                  }`}
                />
                <span 
                  className={`block h-[3px] rounded-full transition-all duration-300 ${
                    isOpen 
                      ? 'w-0 opacity-0' 
                      : 'w-4 bg-gradient-to-r from-[#6B5CFF] to-[#8B7CFF]'
                  }`}
                />
                <span 
                  className={`block h-[3px] rounded-full transition-all duration-300 ${
                    isOpen 
                      ? 'w-5 bg-white -rotate-45 -translate-y-2' 
                      : 'w-5 bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF]'
                  }`}
                />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile/Tablet Menu Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile/Tablet Navigation Dropdown */}
      <div 
        className={`fixed left-0 right-0 top-16 z-50 lg:hidden transition-all duration-300 ${
          isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="bg-white border-b border-gray-100 shadow-xl mx-4 rounded-2xl overflow-hidden">
          <div className="p-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                  isActive(link.href)
                    ? "bg-[#5B4BFF]/10 text-[#5B4BFF]"
                    : "text-[#0F1225] hover:bg-gray-50 active:bg-gray-100"
                }`}
                onClick={() => setIsOpen(false)}
              >
                {link.label}
                <ChevronRight className="w-4 h-4 opacity-40" />
              </Link>
            ))}
            
            <div className="pt-4 mt-2 border-t border-gray-100 space-y-2">
              {user ? (
                <>
                  <Button className="w-full h-12 text-base justify-center shadow-lg rounded-xl bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF]" asChild>
                    <Link to="/order" className="gap-2" onClick={() => setIsOpen(false)}>
                      Dashboard
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="h-11 text-sm justify-center border-gray-200 rounded-xl" asChild>
                      <Link to="/wallet" onClick={() => setIsOpen(false)}>
                        <Wallet className="w-4 h-4 mr-1.5" />
                        Wallet
                      </Link>
                    </Button>
                    <Button variant="outline" className="h-11 text-sm justify-center border-gray-200 rounded-xl" asChild>
                      <Link to="/settings" onClick={() => setIsOpen(false)}>
                        <Settings className="w-4 h-4 mr-1.5" />
                        Settings
                      </Link>
                    </Button>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full h-11 text-sm justify-center border-red-200 rounded-xl text-red-500 hover:bg-red-50"
                    onClick={() => { handleSignOut(); setIsOpen(false); }}
                  >
                    <LogOut className="w-4 h-4 mr-1.5" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" className="w-full h-12 text-base justify-center border-gray-200 rounded-xl" asChild>
                    <Link to="/login" onClick={() => setIsOpen(false)}>Sign In</Link>
                  </Button>
                  <Button className="w-full h-12 text-base justify-center shadow-lg rounded-xl bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF]" asChild>
                    <Link to="/register" className="gap-2" onClick={() => setIsOpen(false)}>
                      Get Started Free
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;

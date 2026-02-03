import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronRight, User, LogOut, Settings, Wallet } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-white/95 backdrop-blur-xl border-b border-[#5B4BFF]/10 shadow-lg shadow-[#5B4BFF]/5' 
          : 'bg-white/60 backdrop-blur-sm'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[72px]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] p-[2px] shadow-lg shadow-[#5B4BFF]/30 group-hover:shadow-xl group-hover:shadow-[#5B4BFF]/40 transition-all">
              <div className="w-full h-full rounded-[10px] overflow-hidden bg-white">
                <img src={logoIcon} alt={BRAND_NAME} className="w-full h-full object-cover" />
              </div>
            </div>
            <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-[#0F1225] to-[#3D4167] bg-clip-text text-transparent">{BRAND_NAME}</span>
          </Link>

          {/* Desktop Navigation - Centered */}
          <div className="hidden md:flex items-center justify-center flex-1 gap-14">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`relative py-2 text-base font-semibold transition-all duration-300 ${
                  isActive(link.href) 
                    ? "text-primary" 
                    : "text-foreground/70 hover:text-primary"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-primary via-purple to-pink"
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            {user ? (
              <>
                <Button size="default" asChild className="rounded-full px-6 h-11 shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-purple hover:opacity-90">
                  <Link to="/order" className="gap-2 font-semibold text-[15px]">
                    Dashboard
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full border border-primary/20 hover:bg-primary/10">
                      <Menu className="w-5 h-5 text-foreground" />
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
                <Link to="/login" className="text-[15px] font-semibold text-foreground/80 hover:text-primary transition-colors">
                  Sign In
                </Link>
                <Button size="default" asChild className="rounded-full px-6 h-11 shadow-lg shadow-primary/25 bg-gradient-to-r from-primary to-purple hover:opacity-90">
                  <Link to="/register" className="gap-2 font-semibold text-[15px]">
                    Get Started
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button - Stylish */}
          <button
            className="md:hidden p-3 rounded-xl bg-gradient-to-br from-[#5B4BFF]/10 to-[#7B6CFF]/5 border border-[#5B4BFF]/20 hover:border-[#5B4BFF]/40 shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 min-w-[48px] min-h-[48px] flex flex-col items-center justify-center gap-[5px]"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            <motion.span
              className="block w-5 h-[2.5px] bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] rounded-full origin-center"
              animate={isOpen ? { rotate: 45, y: 7.5 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
            />
            <motion.span
              className="block w-5 h-[2.5px] bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] rounded-full"
              animate={isOpen ? { opacity: 0, x: 10 } : { opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
            />
            <motion.span
              className="block w-5 h-[2.5px] bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] rounded-full origin-center"
              animate={isOpen ? { rotate: -45, y: -7.5 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.2 }}
            />
          </button>
        </div>

        {/* Mobile Navigation - Enhanced */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden absolute left-0 right-0 top-full bg-card/98 backdrop-blur-xl border-b border-primary/10 shadow-xl z-50"
            >
              <div className="container mx-auto px-4 py-5 space-y-1.5">
                {navLinks.map((link, idx) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <Link
                      to={link.href}
                      className={`flex items-center justify-between px-5 py-3.5 rounded-xl text-base font-semibold transition-colors touch-manipulation ${
                        isActive(link.href)
                          ? "bg-primary/10 text-primary border border-primary/20"
                          : "text-foreground hover:bg-primary/5 active:bg-primary/10"
                      }`}
                      onClick={() => setIsOpen(false)}
                    >
                      {link.label}
                      <ChevronRight className="w-4 h-4 opacity-50" />
                    </Link>
                  </motion.div>
                ))}
                
                <div className="pt-5 mt-3 border-t border-primary/10 space-y-3 px-1">
                  {user ? (
                    <>
                      <Button className="w-full h-13 text-base justify-center shadow-xl rounded-xl bg-gradient-to-r from-primary to-purple" asChild>
                        <Link to="/order" className="gap-2">
                          Dashboard
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </Button>
                      <Button variant="outline" className="w-full h-13 text-base justify-center border border-primary/20 rounded-xl hover:bg-primary/5" asChild>
                        <Link to="/wallet">
                          <Wallet className="w-4 h-4 mr-2" />
                          Wallet
                        </Link>
                      </Button>
                      <Button variant="outline" className="w-full h-13 text-base justify-center border border-primary/20 rounded-xl hover:bg-primary/5" asChild>
                        <Link to="/settings">
                          <Settings className="w-4 h-4 mr-2" />
                          Settings
                        </Link>
                      </Button>
                      <Button 
                        variant="outline" 
                        className="w-full h-13 text-base justify-center border border-destructive/20 rounded-xl text-destructive hover:bg-destructive/5"
                        onClick={handleSignOut}
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" className="w-full h-13 text-base justify-center border border-primary/20 rounded-xl hover:bg-primary/5" asChild>
                        <Link to="/login">Sign In</Link>
                      </Button>
                      <Button className="w-full h-13 text-base justify-center shadow-xl rounded-xl bg-gradient-to-r from-primary to-purple" asChild>
                        <Link to="/register" className="gap-2">
                          Get Started Free
                          <ChevronRight className="w-4 h-4" />
                        </Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
};

export default Navbar;

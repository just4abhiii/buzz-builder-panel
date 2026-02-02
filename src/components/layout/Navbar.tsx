import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/public-services", label: "Services" },
    { href: "/api-docs", label: "API" },
    { href: "/contact", label: "Contact" },
  ];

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
          ? 'bg-background/95 backdrop-blur-2xl border-b-2 border-border/50 shadow-md' 
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105 ring-2 ring-primary/20">
              <img src={logoIcon} alt={BRAND_NAME} className="w-full h-full object-cover" />
            </div>
            <span className="text-xl sm:text-2xl font-display font-bold gradient-text">{BRAND_NAME}</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`relative px-5 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${
                  isActive(link.href) 
                    ? "text-primary bg-primary/10" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary shadow-lg shadow-primary/50"
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Desktop Actions - Enhanced */}
          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" size="default" asChild className="font-semibold">
              <Link to="/login">Sign In</Link>
            </Button>
            <Button variant="gradient" size="default" asChild className="shadow-xl">
              <Link to="/register" className="gap-2">
                Get Started
                <ChevronRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>

          {/* Mobile Menu Button - Enhanced */}
          <button
            className="md:hidden p-3 rounded-xl bg-secondary/80 hover:bg-secondary border-2 border-border/50 transition-colors touch-manipulation"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            <motion.div
              animate={{ rotate: isOpen ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.div>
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
              className="md:hidden overflow-hidden absolute left-0 right-0 top-full bg-background/98 backdrop-blur-2xl border-b-2 border-border shadow-2xl z-50"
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
                          ? "bg-primary/10 text-primary"
                          : "text-foreground hover:bg-secondary/80 active:bg-secondary"
                      }`}
                      onClick={() => setIsOpen(false)}
                    >
                      {link.label}
                      <ChevronRight className="w-4 h-4 opacity-50" />
                    </Link>
                  </motion.div>
                ))}
                
                <div className="pt-5 mt-3 border-t-2 border-border space-y-3 px-1">
                  <Button variant="outline" className="w-full h-13 text-base justify-center border-2 border-border rounded-xl" asChild>
                    <Link to="/login">Sign In</Link>
                  </Button>
                  <Button variant="gradient" className="w-full h-13 text-base justify-center shadow-xl rounded-xl" asChild>
                    <Link to="/register" className="gap-2">
                      Get Started Free
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </Button>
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

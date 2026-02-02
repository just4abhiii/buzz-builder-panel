import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Shield } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";

const Landing = () => {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Nav */}
      <nav className="p-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src={logoIcon} alt={BRAND_NAME} className="w-9 h-9 rounded-xl" />
          <span className="font-display font-bold text-xl gradient-text">{BRAND_NAME}</span>
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <Button asChild size="sm">
              <Link to="/order">Dashboard</Link>
            </Button>
          ) : (
            <>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">Login</Link>
              <Button asChild size="sm">
                <Link to="/register">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-lg">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-black text-foreground leading-tight mb-4">
            SMM Panel
            <span className="block gradient-text">Made Simple</span>
          </h1>
          
          <p className="text-muted-foreground mb-8">
            Cheapest prices. Instant delivery. 24/7 support.
          </p>

          <Button variant="hero" size="xl" asChild className="h-14 px-10 text-lg mb-6">
            <Link to={user ? "/order" : "/register"} className="gap-2">
              {user ? "Place Order" : "Get Started"}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>

          <p className="text-xs text-muted-foreground">
            Trusted by 100,000+ users
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-success" />
          100% Secure
        </div>
        <div className="flex gap-4">
          <Link to="/services" className="hover:text-foreground">Services</Link>
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import {
  ArrowRight,
  CheckCircle2,
  Instagram,
  Youtube,
  Facebook,
  Send,
  Zap,
  Shield,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";

// Custom TikTok icon
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const platforms = [
  { icon: <Instagram className="w-5 h-5" />, color: "bg-gradient-to-br from-[#f09433] via-[#e6683c] to-[#bc1888]" },
  { icon: <Youtube className="w-5 h-5" />, color: "bg-[#FF0000]" },
  { icon: <TikTokIcon className="w-5 h-5" />, color: "bg-black" },
  { icon: <Facebook className="w-5 h-5" />, color: "bg-[#1877F2]" },
  { icon: <Send className="w-5 h-5" />, color: "bg-[#0088cc]" },
];

const Landing = () => {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      {/* Hero - Ultra Minimal */}
      <section className="relative min-h-[85vh] flex items-center justify-center px-4 pt-20">
        {/* Subtle gradient orb */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative text-center max-w-3xl mx-auto">
          {/* Platform Icons Row */}
          <div className="flex items-center justify-center gap-3 mb-8">
            {platforms.map((p, i) => (
              <div key={i} className={`w-10 h-10 rounded-xl ${p.color} flex items-center justify-center text-white shadow-lg`}>
                {p.icon}
              </div>
            ))}
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-black text-foreground leading-[1.1] mb-6 tracking-tight">
            Grow Fast.
            <span className="block gradient-text">Pay Less.</span>
          </h1>

          {/* One-liner */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-md mx-auto mb-8">
            India's #1 SMM Panel with instant delivery & 24/7 support.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <Button variant="hero" size="xl" asChild className="w-full sm:w-auto text-lg h-14 px-8">
              <Link to={user ? "/order" : "/register"} className="gap-2">
                {user ? "Place Order" : "Start Now"}
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild className="w-full sm:w-auto h-14 px-8 border-2">
              <Link to="/services">View Prices</Link>
            </Button>
          </div>

          {/* Trust badges - minimal */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm text-muted-foreground">
            {["No Password", "Instant Start", "Secure"].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-success" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Bar - Floating */}
      <section className="pb-16 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-card/80 backdrop-blur border-2 border-border shadow-xl">
            {[
              { value: "50M+", label: "Orders" },
              { value: "100K+", label: "Users" },
              { value: "99.9%", label: "Uptime" },
            ].map((stat) => (
              <div key={stat.label} className="text-center py-3">
                <p className="text-2xl sm:text-3xl font-display font-bold gradient-text">{stat.value}</p>
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works - 3 step minimal */}
      <section className="py-16 sm:py-20 bg-secondary/30">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-center mb-12">
            3 Steps to <span className="gradient-text">Growth</span>
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { num: "1", title: "Sign Up", desc: "Create free account" },
              { num: "2", title: "Add Funds", desc: "Deposit & get bonus" },
              { num: "3", title: "Order", desc: "Watch it grow" },
            ].map((step, i) => (
              <div key={step.num} className="relative group">
                {/* Connector */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-[65%] w-[70%] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                )}
                <div className="text-center p-6 rounded-2xl bg-card border-2 border-border hover:border-primary/50 shadow-lg">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    {step.num}
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA - Only for non-logged in */}
      {!user && (
        <section className="py-20 px-4">
          <div className="max-w-xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold mb-6">
              <Zap className="w-4 h-4" />
              Limited: Get 10% bonus on first deposit
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground mb-4">
              Ready to grow?
            </h2>
            <p className="text-muted-foreground mb-8">
              Join 100,000+ creators & businesses growing with us.
            </p>
            <Button variant="hero" size="xl" asChild className="h-14 px-10 text-lg">
              <Link to="/register" className="gap-2">
                Create Free Account
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      {/* Minimal Footer */}
      <footer className="py-10 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2">
              <img src={logoIcon} alt={BRAND_NAME} className="w-8 h-8 rounded-lg" />
              <span className="font-display font-bold gradient-text">{BRAND_NAME}</span>
            </Link>

            {/* Links */}
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm">
              <Link to="/services" className="text-muted-foreground hover:text-primary">Services</Link>
              <Link to="/api-docs" className="text-muted-foreground hover:text-primary">API</Link>
              <Link to="/contact" className="text-muted-foreground hover:text-primary">Contact</Link>
              <Link to="/terms" className="text-muted-foreground hover:text-primary">Terms</Link>
              <Link to="/privacy" className="text-muted-foreground hover:text-primary">Privacy</Link>
            </div>

            {/* Copyright */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4 text-success" />
              <span>© 2026 {BRAND_NAME}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

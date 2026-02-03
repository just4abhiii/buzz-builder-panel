import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, TrendingUp, CheckCircle2, Instagram, Youtube, Send, Facebook, Twitter, Music2, Users, Clock, Headphones } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";

const Landing = () => {
  const { user, loading } = useAuth();

  // Redirect logged-in users directly to /order
  if (!loading && user) {
    return <Navigate to="/order" replace />;
  }

  const platforms = [
    { name: "Instagram", icon: Instagram },
    { name: "YouTube", icon: Youtube },
    { name: "TikTok", icon: Music2 },
    { name: "Twitter", icon: Twitter },
    { name: "Telegram", icon: Send },
    { name: "Facebook", icon: Facebook },
  ];

  const features = [
    { icon: Zap, title: "Instant Delivery", desc: "Orders begin processing within minutes" },
    { icon: Shield, title: "100% Secure", desc: "No passwords required, ever" },
    { icon: TrendingUp, title: "Real Engagement", desc: "Authentic growth from real users" },
    { icon: Headphones, title: "24/7 Support", desc: "Expert help whenever you need it" },
  ];

  const stats = [
    { value: "100K+", label: "Happy Customers" },
    { value: "5M+", label: "Orders Delivered" },
    { value: "99.9%", label: "Uptime" },
    { value: "24/7", label: "Support" },
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Gradient Blobs - Soft Lavender */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-primary/15 via-purple/10 to-pink/8 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-cyan/10 via-blue/8 to-primary/5 blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-[350px] h-[350px] rounded-full bg-gradient-to-tl from-pink/8 via-purple/8 to-primary/5 blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-xl border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Logo - Left */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 gradient-indigo-purple rounded-xl blur-sm opacity-60 group-hover:opacity-80 transition-opacity" />
              <img src={logoIcon} alt={BRAND_NAME} className="w-9 h-9 relative rounded-xl shadow-sm" />
            </div>
            <span className="font-bold text-xl text-foreground tracking-tight group-hover:text-primary transition-colors">{BRAND_NAME}</span>
          </Link>
          
          {/* Nav Links - Center */}
          <div className="hidden md:flex items-center gap-12 absolute left-1/2 -translate-x-1/2">
            <Link to="/" className="text-lg font-semibold text-primary">Home</Link>
            <Link to="/public-services" className="text-lg font-semibold text-foreground/70 hover:text-primary transition-colors">Services</Link>
            <Link to="/api-docs" className="text-lg font-semibold text-foreground/70 hover:text-primary transition-colors">API</Link>
            <Link to="/contact" className="text-lg font-semibold text-foreground/70 hover:text-primary transition-colors">Contact</Link>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild size="sm" className="rounded-lg h-9 px-4 font-medium gradient-indigo-purple text-white">
                <Link to="/order">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-primary hidden sm:block transition-colors">
                  Sign In
                </Link>
                <Button asChild size="sm" className="rounded-lg h-9 px-5 font-semibold gradient-indigo-purple text-white shadow-sm hover:shadow-md transition-all">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 sm:py-28 px-4 relative">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
            <Users className="w-4 h-4" />
            Trusted by 100,000+ customers worldwide
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
            Grow Your Social Media
            <span className="block text-primary">Presence Today</span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Premium SMM services for Instagram, YouTube, TikTok & more. 
            Fast delivery, real engagement, competitive prices.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
            <Button asChild size="lg" className="rounded-full h-12 px-8 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20">
              <Link to={user ? "/order" : "/register"} className="gap-2">
                Start Growing <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full h-12 px-8 border-2 border-primary/30 hover:bg-primary/10">
              <Link to="/public-services">View Services</Link>
            </Button>
          </div>

          {/* Platform Icons */}
          <div className="flex flex-wrap justify-center gap-3">
            {platforms.map((p) => (
              <div 
                key={p.name}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/15 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200"
              >
                <p.icon className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {stats.map((stat, i) => (
              <div 
                key={stat.label} 
                className="relative p-6 rounded-2xl bg-card border border-primary/15 text-center group hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 rounded-b-full ${
                  i === 0 ? 'bg-primary' : 
                  i === 1 ? 'bg-primary' : 
                  i === 2 ? 'bg-pink' : 
                  'bg-purple'
                }`} />
                <p className={`text-3xl md:text-4xl font-bold mb-2 ${
                  i === 0 ? 'text-primary' : 
                  i === 1 ? 'text-primary' : 
                  i === 2 ? 'text-pink' : 
                  'text-purple'
                }`}>{stat.value}</p>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">Why Choose {BRAND_NAME}?</h2>
            <p className="text-muted-foreground">Trusted by thousands of creators and businesses</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={f.title} className="p-6 rounded-2xl bg-card border border-primary/15 hover:border-primary/30 hover:shadow-lg transition-all duration-200 group">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${
                  i === 0 ? 'bg-primary/15' :
                  i === 1 ? 'bg-primary/15' :
                  i === 2 ? 'bg-pink/15' :
                  'bg-purple/15'
                }`}>
                  <f.icon className={`w-5 h-5 ${
                    i === 0 ? 'text-primary' :
                    i === 1 ? 'text-primary' :
                    i === 2 ? 'text-pink' :
                    'text-purple'
                  }`} />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-gradient-to-b from-primary/5 to-transparent relative">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">How It Works</h2>
            <p className="text-muted-foreground">Get started in just 3 simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Create Account", desc: "Sign up for free in seconds", color: "bg-primary/15 text-primary" },
              { step: "2", title: "Add Funds", desc: "Choose your preferred payment method", color: "bg-purple/15 text-purple" },
              { step: "3", title: "Place Order", desc: "Select service and watch your growth", color: "bg-pink/15 text-pink" },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-2xl bg-card border border-primary/15 text-center hover:border-primary/30 hover:shadow-lg transition-all duration-200">
                <div className={`w-12 h-12 rounded-full ${item.color} flex items-center justify-center text-lg font-bold mx-auto mb-4`}>
                  {item.step}
                </div>
                <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* CTA */}
      {!user && (
        <section className="py-24 px-4 relative overflow-hidden">
          {/* Soft gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-purple/15 to-pink/10" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(139,92,246,0.15),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(236,72,153,0.1),transparent_50%)]" />
          
          {/* Floating shapes */}
          <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-primary/10 blur-2xl" />
          <div className="absolute bottom-10 right-20 w-40 h-40 rounded-full bg-purple/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/4 w-24 h-24 rounded-full bg-pink/10 blur-2xl" />
          
          <div className="max-w-4xl mx-auto relative z-10">
            <div className="bg-card/80 backdrop-blur-md rounded-3xl p-10 md:p-14 border border-primary/20 shadow-xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 text-primary text-sm font-semibold mb-4">
                    <Zap className="w-4 h-4" />
                    Limited Time Offer
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
                    Start Growing <span className="text-primary">Today!</span>
                  </h2>
                  <p className="text-muted-foreground text-lg max-w-md">
                    Join 100,000+ creators & businesses already using {BRAND_NAME}
                  </p>
                </div>
                
                <div className="flex flex-col items-center gap-3">
                  <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-full h-14 px-10 shadow-lg text-lg font-bold">
                    <Link to="/register" className="gap-2">
                      Get Started Free <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                  <span className="text-muted-foreground text-sm">No credit card required</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src={logoIcon} alt={BRAND_NAME} className="w-7 h-7 rounded-md" />
            <span className="font-semibold text-foreground">{BRAND_NAME}</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/terms" className="hover:text-foreground">Terms</Link>
            <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link to="/refund" className="hover:text-foreground">Refund</Link>
            <Link to="/contact" className="hover:text-foreground">Contact</Link>
          </div>
          
          <p className="text-sm text-muted-foreground">© 2025 {BRAND_NAME}</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

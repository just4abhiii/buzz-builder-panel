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
      {/* Background Gradient Blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-violet-500/20 via-fuchsia-500/15 to-pink-500/10 blur-3xl" />
        <div className="absolute top-1/3 -left-32 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-cyan-500/15 via-blue-500/10 to-indigo-500/5 blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-[350px] h-[350px] rounded-full bg-gradient-to-tl from-rose-500/10 via-orange-400/10 to-amber-300/5 blur-3xl" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoIcon} alt={BRAND_NAME} className="w-9 h-9 rounded-lg" />
            <span className="font-bold text-lg text-foreground">{BRAND_NAME}</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-foreground">Home</Link>
            <Link to="/public-services" className="text-sm font-medium text-muted-foreground hover:text-foreground">Services</Link>
            <Link to="/api-docs" className="text-sm font-medium text-muted-foreground hover:text-foreground">API</Link>
            <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground">Contact</Link>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild size="sm" className="rounded-lg">
                <Link to="/order">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block">
                  Sign In
                </Link>
                <Button asChild size="sm" className="rounded-lg bg-gradient-to-r from-primary to-violet-600 hover:from-primary/90 hover:to-violet-600/90">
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
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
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
            <Button asChild size="lg" className="rounded-lg h-12 px-8">
              <Link to={user ? "/order" : "/register"} className="gap-2">
                Start Growing <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-lg h-12 px-8">
              <Link to="/public-services">View Services</Link>
            </Button>
          </div>

          {/* Platform Icons */}
          <div className="flex flex-wrap justify-center gap-3">
            {platforms.map((p) => (
              <div 
                key={p.name}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-200"
              >
                <p.icon className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-y border-border/50 bg-gradient-to-r from-primary/5 via-violet-500/5 to-fuchsia-500/5 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold bg-gradient-to-r from-primary to-violet-600 bg-clip-text text-transparent mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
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
              <div key={f.title} className="p-6 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 hover:border-primary/30 hover:shadow-lg transition-all duration-200 group">
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center mb-4 ${
                  i === 0 ? 'bg-gradient-to-br from-amber-400/20 to-orange-500/20' :
                  i === 1 ? 'bg-gradient-to-br from-emerald-400/20 to-teal-500/20' :
                  i === 2 ? 'bg-gradient-to-br from-blue-400/20 to-indigo-500/20' :
                  'bg-gradient-to-br from-violet-400/20 to-purple-500/20'
                }`}>
                  <f.icon className={`w-5 h-5 ${
                    i === 0 ? 'text-amber-500' :
                    i === 1 ? 'text-emerald-500' :
                    i === 2 ? 'text-blue-500' :
                    'text-violet-500'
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
      <section className="py-20 px-4 bg-gradient-to-b from-muted/30 to-transparent relative">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">How It Works</h2>
            <p className="text-muted-foreground">Get started in just 3 simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Create Account", desc: "Sign up for free in seconds", color: "from-cyan-500 to-blue-600" },
              { step: "2", title: "Add Funds", desc: "Choose your preferred payment method", color: "from-violet-500 to-purple-600" },
              { step: "3", title: "Place Order", desc: "Select service and watch your growth", color: "from-fuchsia-500 to-pink-600" },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 text-center hover:shadow-lg transition-all duration-200">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${item.color} text-white flex items-center justify-center text-lg font-bold mx-auto mb-4 shadow-lg`}>
                  {item.step}
                </div>
                <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 px-4">
        <div className="max-w-lg mx-auto">
          <div className="p-8 rounded-2xl bg-gradient-to-br from-card via-card to-primary/5 border-2 border-primary/30 text-center relative overflow-hidden shadow-xl">
            {/* Decorative glow */}
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/20 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-primary/20 to-violet-500/20 text-primary text-sm font-medium mb-4">
                <Clock className="w-4 h-4" /> Limited Time Offer
              </div>
              
              <p className="text-muted-foreground text-sm mb-2">Starting from</p>
              <p className="text-5xl font-bold bg-gradient-to-r from-primary via-violet-500 to-fuchsia-500 bg-clip-text text-transparent mb-1">
                ₹0.01<span className="text-lg font-normal text-muted-foreground">/1000</span>
              </p>
              <p className="text-sm text-muted-foreground mb-6">Best prices in the market</p>
              
              <div className="space-y-3 mb-6 text-left">
                {["Instant order processing", "Real & active engagement", "24/7 customer support", "Money-back guarantee"].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <span className="text-foreground text-sm">{item}</span>
                  </div>
                ))}
              </div>
              
              <Button asChild className="w-full h-12 rounded-lg bg-gradient-to-r from-primary to-violet-600 hover:from-primary/90 hover:to-violet-600/90 shadow-lg">
                <Link to={user ? "/order" : "/register"} className="gap-2">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="py-20 px-4 bg-gradient-to-r from-primary via-violet-600 to-fuchsia-600 relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.08),transparent_50%)]" />
          
          <div className="max-w-3xl mx-auto text-center relative z-10">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Grow Your Audience?
            </h2>
            <p className="text-white/80 mb-6">
              Join over 100,000 satisfied customers and start growing today.
            </p>
            <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 rounded-lg h-12 px-8 shadow-xl">
              <Link to="/register" className="gap-2">
                Create Free Account <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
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

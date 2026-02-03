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
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 gradient-indigo-purple rounded-xl blur-sm opacity-60 group-hover:opacity-80 transition-opacity" />
              <img src={logoIcon} alt={BRAND_NAME} className="w-9 h-9 relative rounded-xl shadow-sm" />
            </div>
            <span className="font-bold text-xl text-foreground tracking-tight group-hover:text-primary transition-colors">{BRAND_NAME}</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className="px-4 py-2 rounded-lg text-sm font-medium text-primary bg-primary/10">Home</Link>
            <Link to="/public-services" className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-success hover:bg-success/10 transition-all">Services</Link>
            <Link to="/api-docs" className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-warning hover:bg-warning/10 transition-all">API</Link>
            <Link to="/contact" className="px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-cyan hover:bg-cyan/10 transition-all">Contact</Link>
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
                className="relative p-6 rounded-2xl bg-card border border-border text-center group hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 rounded-b-full ${
                  i === 0 ? 'bg-primary' : 
                  i === 1 ? 'bg-success' : 
                  i === 2 ? 'bg-warning' : 
                  'bg-cyan'
                }`} />
                <p className={`text-3xl md:text-4xl font-bold mb-2 ${
                  i === 0 ? 'text-primary' : 
                  i === 1 ? 'text-success' : 
                  i === 2 ? 'text-warning' : 
                  'text-cyan'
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
              <div key={f.title} className="p-6 rounded-2xl bg-primary/5 border border-primary/10 hover:border-primary/25 hover:shadow-lg transition-all duration-200 group">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${
                  i === 0 ? 'bg-warning/15' :
                  i === 1 ? 'bg-success/15' :
                  i === 2 ? 'bg-blue/15' :
                  'bg-purple/15'
                }`}>
                  <f.icon className={`w-5 h-5 ${
                    i === 0 ? 'text-warning' :
                    i === 1 ? 'text-success' :
                    i === 2 ? 'text-blue' :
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
              { step: "1", title: "Create Account", desc: "Sign up for free in seconds", color: "bg-cyan/15 text-cyan" },
              { step: "2", title: "Add Funds", desc: "Choose your preferred payment method", color: "bg-primary/15 text-primary" },
              { step: "3", title: "Place Order", desc: "Select service and watch your growth", color: "bg-pink/15 text-pink" },
            ].map((item) => (
              <div key={item.step} className="p-6 rounded-2xl bg-primary/5 border border-primary/10 text-center hover:shadow-lg transition-all duration-200">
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
        <section className="py-20 px-4 bg-gradient-to-r from-primary via-primary/95 to-purple relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.08),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.05),transparent_50%)]" />
          
          <div className="max-w-3xl mx-auto text-center relative z-10">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Grow Your Audience?
            </h2>
            <p className="text-white/80 mb-6">
              Join over 100,000 satisfied customers and start growing today.
            </p>
            <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full h-12 px-8 shadow-xl">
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

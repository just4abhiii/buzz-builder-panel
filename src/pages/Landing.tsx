import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, TrendingUp, Sparkles, CheckCircle2, Instagram, Youtube, Send, Facebook, Twitter, Music2, Rocket, Crown, Star } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";

const Landing = () => {
  const { user } = useAuth();

  const platforms = [
    { name: "Instagram", icon: Instagram, gradient: "from-fuchsia-500 via-rose-500 to-amber-500" },
    { name: "YouTube", icon: Youtube, gradient: "from-red-600 to-rose-500" },
    { name: "TikTok", icon: Music2, gradient: "from-cyan-400 via-fuchsia-500 to-rose-500" },
    { name: "Twitter", icon: Twitter, gradient: "from-sky-400 to-blue-500" },
    { name: "Telegram", icon: Send, gradient: "from-sky-400 to-cyan-500" },
    { name: "Facebook", icon: Facebook, gradient: "from-blue-600 to-indigo-600" },
  ];

  const features = [
    { icon: Zap, title: "Instant Delivery", desc: "Orders start within minutes", gradient: "from-amber-400 to-orange-500" },
    { icon: Shield, title: "100% Safe", desc: "No password required ever", gradient: "from-emerald-400 to-teal-500" },
    { icon: TrendingUp, title: "Real Growth", desc: "Authentic engagement only", gradient: "from-violet-500 to-purple-600" },
    { icon: Crown, title: "Premium Quality", desc: "Best prices guaranteed", gradient: "from-rose-400 to-pink-500" },
  ];

  const steps = [
    { num: "01", title: "Sign Up Free", gradient: "from-violet-500 to-fuchsia-500" },
    { num: "02", title: "Add Funds", gradient: "from-cyan-500 to-blue-500" },
    { num: "03", title: "Place Order", gradient: "from-emerald-500 to-teal-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/90 backdrop-blur-2xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-primary/20 shadow-lg">
              <img src={logoIcon} alt={BRAND_NAME} className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-rose-500 bg-clip-text text-transparent">{BRAND_NAME}</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-6">
            {[
              { href: "/", label: "Home" },
              { href: "/public-services", label: "Services" },
              { href: "/api-docs", label: "API" },
              { href: "/contact", label: "Contact" },
            ].map((link) => (
              <Link 
                key={link.href}
                to={link.href} 
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild className="rounded-full px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 border-0">
                <Link to="/order">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block">
                  Sign In
                </Link>
                <Button asChild className="rounded-full px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 border-0 shadow-lg shadow-fuchsia-500/25">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section - Compact & Colorful */}
      <section className="relative py-16 sm:py-24 px-4 overflow-hidden">
        {/* Colorful Background Blobs */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-10 right-10 w-[500px] h-[500px] bg-gradient-to-br from-fuchsia-500/30 via-violet-500/20 to-transparent rounded-full blur-3xl" />
          <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-gradient-to-tr from-cyan-500/25 via-blue-500/15 to-transparent rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-emerald-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-violet-500/20 text-sm font-semibold mb-6">
            <Sparkles className="w-4 h-4 text-fuchsia-500" />
            <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
              #1 Rated SMM Panel — 100K+ Users
            </span>
          </div>
          
          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] mb-5 tracking-tight">
            <span className="text-foreground">Supercharge Your</span>
            <span className="block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-rose-500 bg-clip-text text-transparent">
              Social Growth 🚀
            </span>
          </h1>
          
          {/* Subheading */}
          <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto mb-8">
            Premium SMM services for all major platforms. Fast, safe, affordable.
          </p>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10">
            <Button asChild size="lg" className="rounded-full px-8 h-12 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 hover:from-violet-700 hover:via-fuchsia-700 hover:to-rose-600 border-0 shadow-xl shadow-fuchsia-500/30">
              <Link to={user ? "/order" : "/register"} className="gap-2">
                Start Growing <Rocket className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-full px-8 h-12 border-2">
              <Link to="/public-services">View Services</Link>
            </Button>
          </div>

          {/* Platform Pills */}
          <div className="flex flex-wrap justify-center gap-2">
            {platforms.map((p) => (
              <div 
                key={p.name}
                className={`flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${p.gradient} shadow-lg`}
              >
                <p.icon className="w-4 h-4 text-white" />
                <span className="text-white text-sm font-medium">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features - Colorful Cards */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((f) => (
              <div 
                key={f.title}
                className="group p-5 rounded-2xl bg-card border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-foreground mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works - Minimal */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-10">
            <span className="text-foreground">Start in </span>
            <span className="bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">3 Easy Steps</span>
          </h2>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            {steps.map((step, i) => (
              <div key={step.num} className="flex items-center gap-4">
                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${step.gradient} flex flex-col items-center justify-center shadow-lg`}>
                  <span className="text-white/70 text-xs font-medium">{step.num}</span>
                  <span className="text-white font-bold text-sm">{step.title}</span>
                </div>
                {i < 2 && <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Box */}
      <section className="py-16 px-4">
        <div className="max-w-lg mx-auto">
          <div className="relative p-8 rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-rose-500 text-center overflow-hidden shadow-2xl shadow-fuchsia-500/30">
            {/* Decorative */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-sm font-medium mb-4">
                <Star className="w-4 h-4 fill-white" /> Best Value
              </div>
              
              <p className="text-white/80 text-sm mb-2">Starting from just</p>
              <p className="text-5xl font-bold text-white mb-6">
                ₹0.01<span className="text-lg font-normal text-white/70">/1K</span>
              </p>
              
              <div className="space-y-2 mb-6">
                {["Instant delivery", "Real engagement", "24/7 support"].map((item) => (
                  <div key={item} className="flex items-center justify-center gap-2 text-white/90 text-sm">
                    <CheckCircle2 className="w-4 h-4" />
                    {item}
                  </div>
                ))}
              </div>
              
              <Button asChild className="w-full h-12 bg-white text-fuchsia-600 hover:bg-white/90 rounded-full font-bold text-base">
                <Link to={user ? "/order" : "/register"} className="gap-2">
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      {!user && (
        <section className="py-16 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
              Ready to grow your audience?
            </h2>
            <p className="text-muted-foreground mb-6">
              Join 100,000+ satisfied customers today.
            </p>
            <Button asChild size="lg" className="rounded-full px-10 h-14 bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 hover:from-violet-700 hover:via-fuchsia-700 hover:to-rose-600 border-0 shadow-xl shadow-fuchsia-500/30 text-base font-bold">
              <Link to="/register" className="gap-2">
                Start Growing Now <Sparkles className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      {/* Footer - Minimal */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src={logoIcon} alt={BRAND_NAME} className="w-8 h-8 rounded-lg" />
            <span className="font-semibold text-foreground">{BRAND_NAME}</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>
          
          <p className="text-sm text-muted-foreground">© 2025 {BRAND_NAME}</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

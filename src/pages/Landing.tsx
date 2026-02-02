import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, Clock, Star, Sparkles, TrendingUp, Play } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";

const Landing = () => {
  const { user } = useAuth();

  const features = [
    { icon: Zap, title: "Instant Delivery", desc: "Orders start within minutes", color: "icon-box-warning" },
    { icon: Shield, title: "Safe & Secure", desc: "Natural growth patterns", color: "icon-box-success" },
    { icon: Clock, title: "24/7 Support", desc: "Always here to help", color: "icon-box-purple" },
    { icon: TrendingUp, title: "Real Growth", desc: "Authentic engagement", color: "icon-box-cyan" },
  ];

  const stats = [
    { value: "100K+", label: "Happy Users", gradient: "gradient-purple-pink" },
    { value: "5M+", label: "Orders Completed", gradient: "gradient-cyan-blue" },
    { value: "99.9%", label: "Uptime", gradient: "gradient-success" },
    { value: "24/7", label: "Support", gradient: "gradient-accent" },
  ];

  const steps = [
    { num: "01", title: "Create Account", desc: "Sign up in seconds", gradient: "gradient-purple-pink" },
    { num: "02", title: "Add Funds", desc: "Multiple payment options", gradient: "gradient-cyan-blue" },
    { num: "03", title: "Place Order", desc: "Choose service & link", gradient: "gradient-success" },
  ];

  const testimonials = [
    { name: "Alex M.", role: "Content Creator", text: "Best SMM panel I've used. Fast delivery and great prices!", rating: 5 },
    { name: "Sarah K.", role: "Business Owner", text: "Helped grow my brand significantly. Highly recommended!", rating: 5 },
    { name: "James L.", role: "Influencer", text: "Reliable service with excellent customer support.", rating: 5 },
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3" />
        <div className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-purple/3 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="p-1 rounded-xl gradient-purple-pink">
              <img src={logoIcon} alt={BRAND_NAME} className="w-8 h-8 rounded-lg" />
            </div>
            <span className="font-bold text-lg gradient-text">{BRAND_NAME}</span>
          </Link>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild size="sm" variant="hero">
                <Link to="/order">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block">
                  Login
                </Link>
                <Button asChild size="sm" variant="hero">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-16 sm:py-24 lg:py-32 px-4 relative">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 text-primary text-sm font-semibold mb-8">
            <Sparkles className="w-4 h-4" />
            Trusted by 100,000+ users worldwide
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.1] mb-6">
            Grow Your Social
            <span className="block gradient-text-purple">Presence Today</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
            Fast. Natural. Affordable SMM Services for Instagram, YouTube, TikTok & more. Start growing in minutes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="xl" variant="hero" className="gap-2">
              <Link to={user ? "/order" : "/register"}>
                Get Started Free <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="xl" className="gap-2">
              <Link to="/public-services">
                <Play className="w-4 h-4" /> View Services
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="relative p-6 rounded-2xl bg-card border border-border text-center overflow-hidden group hover:shadow-lg transition-shadow">
                <div className={`absolute top-0 left-0 right-0 h-1 ${stat.gradient}`} />
                <p className="text-3xl sm:text-4xl font-bold gradient-text">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Why Choose Us?</h2>
            <p className="text-lg text-muted-foreground">Everything you need to grow your social presence</p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="group p-6 rounded-2xl bg-card border border-border hover:shadow-lg hover:border-primary/30 transition-all text-center">
                <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="font-semibold text-foreground mb-2 text-lg">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 sm:py-24 px-4 bg-gradient-to-b from-secondary/50 to-transparent">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-lg text-muted-foreground">Get started in 3 simple steps</p>
          </div>
          
          <div className="grid sm:grid-cols-3 gap-6 sm:gap-8">
            {steps.map((step, i) => (
              <div key={step.num} className="relative group">
                <div className="p-8 rounded-2xl bg-card border border-border hover:shadow-lg transition-all relative overflow-hidden">
                  <div className={`absolute top-0 left-0 right-0 h-1.5 ${step.gradient}`} />
                  <span className="text-5xl font-bold text-primary/10 group-hover:text-primary/20 transition-colors">{step.num}</span>
                  <h3 className="font-semibold text-foreground text-xl mt-3 mb-2">{step.title}</h3>
                  <p className="text-muted-foreground">{step.desc}</p>
                </div>
                {i < 2 && (
                  <div className="hidden sm:block absolute top-1/2 -right-4 w-8 z-10">
                    <ArrowRight className="w-6 h-6 text-primary/30" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">What Our Users Say</h2>
            <p className="text-lg text-muted-foreground">Join thousands of satisfied customers</p>
          </div>
          
          <div className="grid sm:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={t.name} className="p-6 rounded-2xl bg-card border border-border hover:shadow-lg transition-all relative overflow-hidden">
                <div className={`absolute top-0 left-0 right-0 h-1 ${i === 0 ? 'gradient-purple-pink' : i === 1 ? 'gradient-cyan-blue' : 'gradient-success'}`} />
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-warning text-warning" />
                  ))}
                </div>
                <p className="text-foreground mb-5 text-lg">"{t.text}"</p>
                <div>
                  <p className="font-semibold text-foreground">{t.name}</p>
                  <p className="text-sm text-muted-foreground">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="py-16 sm:py-24 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative p-10 sm:p-16 rounded-3xl gradient-purple-pink text-center overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-2xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/3 blur-2xl" />
              
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                  Ready to Grow?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                  Join 100,000+ users who trust us with their social growth. Start today and see results in minutes.
                </p>
                <Button asChild size="xl" className="bg-white text-purple hover:bg-white/90 font-bold shadow-xl">
                  <Link to="/register" className="gap-2">
                    Start Now — It's Free <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-10 px-4 border-t border-border">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="p-1 rounded-lg gradient-primary">
                <img src={logoIcon} alt={BRAND_NAME} className="w-6 h-6 rounded" />
              </div>
              <span className="font-bold text-foreground">{BRAND_NAME}</span>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <Link to="/public-services" className="text-muted-foreground hover:text-primary transition-colors">Services</Link>
              <Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">Terms</Link>
              <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors">Privacy</Link>
              <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link>
            </div>
          </div>
          <p className="text-center text-sm text-muted-foreground mt-8">
            © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, Clock, Star, Sparkles, TrendingUp, Play, CheckCircle2, Users, Award, Headphones, Instagram, Youtube, Send, Facebook, Twitter, Music2, ChevronRight } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";

const Landing = () => {
  const { user } = useAuth();

  const features = [
    { icon: Zap, title: "Lightning Fast Delivery", desc: "Orders start processing within minutes of placement. Watch your engagement grow in real-time.", color: "bg-gradient-to-br from-amber-500 to-orange-600" },
    { icon: Shield, title: "100% Safe & Secure", desc: "We use natural growth patterns and secure payment methods to protect your account.", color: "bg-gradient-to-br from-emerald-500 to-green-600" },
    { icon: Headphones, title: "24/7 Expert Support", desc: "Our dedicated team is available around the clock to assist you with any questions.", color: "bg-gradient-to-br from-violet-500 to-purple-600" },
    { icon: TrendingUp, title: "Real Engagement", desc: "Authentic interactions from real users that help boost your visibility organically.", color: "bg-gradient-to-br from-cyan-500 to-blue-600" },
  ];

  const stats = [
    { value: "100K+", label: "Happy Customers", icon: Users },
    { value: "5M+", label: "Orders Delivered", icon: CheckCircle2 },
    { value: "99.9%", label: "Uptime Guaranteed", icon: Award },
    { value: "24/7", label: "Customer Support", icon: Headphones },
  ];

  const platforms = [
    { name: "Instagram", icon: Instagram, color: "from-purple-500 via-pink-500 to-orange-400" },
    { name: "YouTube", icon: Youtube, color: "from-red-600 to-red-500" },
    { name: "TikTok", icon: Music2, color: "from-black via-gray-800 to-gray-900" },
    { name: "Twitter", icon: Twitter, color: "from-gray-900 to-black" },
    { name: "Telegram", icon: Send, color: "from-sky-500 to-blue-500" },
    { name: "Facebook", icon: Facebook, color: "from-blue-600 to-blue-700" },
  ];

  const steps = [
    { num: "1", title: "Create Your Account", desc: "Sign up for free in less than 30 seconds. No credit card required to get started.", icon: Users },
    { num: "2", title: "Add Funds to Wallet", desc: "Choose from multiple secure payment methods. Instant credit to your account.", icon: Zap },
    { num: "3", title: "Place Your Order", desc: "Select your service, enter your link, and watch your growth begin immediately.", icon: TrendingUp },
  ];

  const testimonials = [
    { name: "Alex Martinez", role: "Content Creator", text: "The best SMM panel I've ever used. Orders are delivered fast and the quality is outstanding. Highly recommend!", rating: 5, avatar: "A" },
    { name: "Sarah Johnson", role: "Business Owner", text: "Helped grow my brand's social presence significantly. The support team is incredibly responsive.", rating: 5, avatar: "S" },
    { name: "James Lee", role: "Digital Marketer", text: "Reliable, affordable, and professional. I've been using this service for all my clients.", rating: 5, avatar: "J" },
  ];

  const pricingFeatures = [
    "Instant order processing",
    "Real & active engagement",
    "24/7 customer support",
    "Secure payment methods",
    "No password required",
    "Money-back guarantee",
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={logoIcon} alt={BRAND_NAME} className="w-10 h-10 rounded-xl shadow-lg" />
            <span className="font-bold text-xl text-foreground">{BRAND_NAME}</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-primary transition-colors">
              Home
            </Link>
            <Link to="/public-services" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Services
            </Link>
            <Link to="/api-docs" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              API
            </Link>
            <Link to="/contact" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Contact
            </Link>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild className="rounded-full px-6">
                <Link to="/order">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden sm:block">
                  Sign In
                </Link>
                <Button asChild className="rounded-full px-6">
                  <Link to="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 sm:py-28 lg:py-36 px-4 overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl from-primary/20 via-primary/5 to-transparent rounded-full blur-3xl -translate-y-1/3 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr from-accent/15 via-accent/5 to-transparent rounded-full blur-3xl translate-y-1/3 -translate-x-1/3" />
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-8">
              <Sparkles className="w-4 h-4" />
              #1 Rated SMM Panel — Trusted by 100,000+ Users
            </div>
            
            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground leading-[1.1] mb-6 tracking-tight">
              Grow Your Social Media
              <span className="block bg-gradient-to-r from-primary via-blue-500 to-cyan-500 bg-clip-text text-transparent">
                Presence Instantly
              </span>
            </h1>
            
            {/* Subheading */}
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Premium SMM services for Instagram, YouTube, TikTok, Twitter & more. 
              Fast delivery, real engagement, affordable prices. Start growing today.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button asChild size="lg" className="rounded-full px-8 h-14 text-base gap-2 shadow-lg shadow-primary/25">
                <Link to={user ? "/order" : "/register"}>
                  Start Growing Now <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-8 h-14 text-base gap-2">
                <Link to="/public-services">
                  <Play className="w-4 h-4 fill-current" /> View All Services
                </Link>
              </Button>
            </div>

            {/* Platform Icons */}
            <div className="flex flex-wrap justify-center gap-3">
              {platforms.map((platform) => (
                <div 
                  key={platform.name}
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${platform.color} flex items-center justify-center shadow-lg`}
                >
                  <platform.icon className="w-6 h-6 text-white" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 text-primary mb-4">
                  <stat.icon className="w-7 h-7" />
                </div>
                <p className="text-3xl sm:text-4xl font-bold text-foreground mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Why Choose {BRAND_NAME}?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We provide the best SMM services with unmatched quality and reliability
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-xl transition-all duration-300">
                <div className={`w-14 h-14 rounded-2xl ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-lg`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="font-bold text-foreground text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 sm:py-28 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Get started with just 3 simple steps
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, i) => (
              <div key={step.num} className="relative">
                <div className="p-8 rounded-2xl bg-card border border-border hover:shadow-xl transition-all h-full">
                  {/* Step Number */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center mb-6 shadow-lg">
                    <span className="text-2xl font-bold text-white">{step.num}</span>
                  </div>
                  <h3 className="font-bold text-foreground text-xl mb-3">{step.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
                </div>
                {/* Arrow */}
                {i < 2 && (
                  <div className="hidden md:flex absolute top-1/2 -right-4 -translate-y-1/2 w-8 h-8 rounded-full bg-primary text-white items-center justify-center z-10">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Features */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-6">
                Premium Quality at
                <span className="block text-primary">Affordable Prices</span>
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                We believe everyone deserves access to high-quality social media growth services. 
                That's why we offer competitive pricing without compromising on quality.
              </p>
              
              <ul className="space-y-4 mb-8">
                {pricingFeatures.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    </div>
                    <span className="text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button asChild size="lg" className="rounded-full px-8">
                <Link to="/public-services">
                  View Pricing <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-3xl blur-2xl" />
              <div className="relative p-8 rounded-3xl bg-card border border-border">
                <div className="text-center mb-6">
                  <p className="text-sm text-muted-foreground mb-2">Starting from</p>
                  <p className="text-5xl font-bold text-foreground">₹0.01<span className="text-lg text-muted-foreground font-normal">/1000</span></p>
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-2xl font-bold text-foreground">50+</p>
                    <p className="text-xs text-muted-foreground">Services</p>
                  </div>
                  <div className="p-4 rounded-xl bg-muted/50 text-center">
                    <p className="text-2xl font-bold text-foreground">6+</p>
                    <p className="text-xs text-muted-foreground">Platforms</p>
                  </div>
                </div>
                <Button asChild className="w-full h-12 rounded-xl">
                  <Link to={user ? "/order" : "/register"}>
                    Get Started Free
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 sm:py-28 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4">
              Loved by Thousands
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              See what our customers have to say about their experience
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="p-6 rounded-2xl bg-card border border-border hover:shadow-xl transition-all">
                {/* Rating */}
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                {/* Quote */}
                <p className="text-foreground mb-6 leading-relaxed">"{t.text}"</p>
                {/* Author */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{t.name}</p>
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-20 sm:py-28 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="relative p-12 sm:p-16 rounded-3xl bg-gradient-to-r from-primary via-blue-600 to-cyan-500 text-center overflow-hidden">
              {/* Decorative */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
              
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
                  Ready to Grow Your Audience?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                  Join over 100,000 satisfied customers and start growing your social media presence today.
                </p>
                <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full px-10 h-14 text-base font-bold shadow-xl">
                  <Link to="/register" className="gap-2">
                    Start Growing Now <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-2.5 mb-4">
                <img src={logoIcon} alt={BRAND_NAME} className="w-10 h-10 rounded-xl" />
                <span className="font-bold text-xl text-foreground">{BRAND_NAME}</span>
              </Link>
              <p className="text-muted-foreground max-w-sm">
                The most trusted SMM panel for growing your social media presence with real engagement.
              </p>
            </div>
            
            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
              <ul className="space-y-3">
                <li><Link to="/public-services" className="text-muted-foreground hover:text-primary transition-colors">Services</Link></li>
                <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
                <li><Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">Sign In</Link></li>
              </ul>
            </div>
            
            {/* Legal */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Legal</h4>
              <ul className="space-y-3">
                <li><Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
                <li><Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link to="/refund" className="text-muted-foreground hover:text-primary transition-colors">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
            </p>
            <div className="flex gap-4">
              {platforms.slice(0, 4).map((platform) => (
                <div key={platform.name} className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors cursor-pointer">
                  <platform.icon className="w-4 h-4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

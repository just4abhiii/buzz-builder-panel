import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Instagram, Youtube, Send, Facebook, Twitter, Music2 } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import logoIcon from "@/assets/logo-icon.png";

const Landing = () => {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/order" replace />;
  }

  const platforms = [
    { name: "Instagram", icon: Instagram, color: "text-pink-500" },
    { name: "YouTube", icon: Youtube, color: "text-red-500" },
    { name: "TikTok", icon: Music2, color: "text-foreground" },
    { name: "Twitter", icon: Twitter, color: "text-blue-400" },
    { name: "Telegram", icon: Send, color: "text-blue-500" },
    { name: "Facebook", icon: Facebook, color: "text-blue-600" },
  ];

  const stats = [
    { value: "100K+", label: "Users" },
    { value: "5M+", label: "Orders" },
    { value: "99.9%", label: "Uptime" },
  ];

  const features = [
    "Instant delivery within minutes",
    "100% secure, no passwords needed",
    "Real engagement from real users",
    "24/7 expert support",
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FF]">
      <Navbar />

      {/* Hero Section - Clean & Minimal */}
      <section className="pt-24 pb-16 px-4 sm:pt-32 sm:pb-24">
        <div className="max-w-3xl mx-auto text-center">
          {/* Trust Badge - Compact */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/8 text-primary text-sm font-medium mb-8">
            <Check className="w-4 h-4" />
            <span>Trusted by 100K+ creators</span>
          </div>

          {/* Headline - Bold & Short */}
          <h1 className="text-[2.5rem] sm:text-5xl lg:text-6xl font-bold leading-[1.1] mb-6" style={{ color: '#0F1225' }}>
            Grow Your Social
            <br />
            <span className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
              Media Presence
            </span>
          </h1>

          {/* Value Proposition */}
          <p className="text-lg sm:text-xl mb-10 max-w-xl mx-auto" style={{ color: '#6B6F8D' }}>
            Premium SMM services for Instagram, YouTube, TikTok & more. Fast, secure, affordable.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button 
              asChild 
              size="lg" 
              className="h-14 px-10 text-base font-semibold rounded-2xl bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] hover:opacity-90 shadow-lg shadow-primary/25"
            >
              <Link to="/register" className="gap-2">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button 
              asChild 
              variant="ghost" 
              size="lg" 
              className="h-14 px-10 text-base font-medium rounded-2xl text-muted-foreground hover:text-foreground hover:bg-transparent"
            >
              <Link to="/public-services">View Services</Link>
            </Button>
          </div>

          {/* Stats - Clean */}
          <div className="flex justify-center gap-8 sm:gap-16">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Icons - Responsive Grid */}
      <section className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-sm font-medium text-muted-foreground mb-6">
            Supported Platforms
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {platforms.map((p) => (
              <div 
                key={p.name}
                className="flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white border border-border/50 shadow-sm hover:shadow-md hover:border-primary/30 transition-all"
              >
                <p.icon className={`w-5 h-5 ${p.color}`} />
                <span className="text-sm font-medium text-foreground">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features - Responsive Grid */}
      <section className="py-16 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold mb-10 text-center" style={{ color: '#0F1225' }}>
            Why {BRAND_NAME}?
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-4 p-6 rounded-2xl bg-white border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center shrink-0">
                  <Check className="w-5 h-5 text-white" />
                </div>
                <p className="text-sm font-medium" style={{ color: '#0F1225' }}>{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works - 3 Steps */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold mb-10 text-center" style={{ color: '#0F1225' }}>
            How It Works
          </h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { step: "1", title: "Sign Up", desc: "Create your free account in seconds" },
              { step: "2", title: "Add Funds", desc: "Choose your preferred payment method" },
              { step: "3", title: "Order", desc: "Select service and watch your growth" },
            ].map((item) => (
              <div 
                key={item.step} 
                className="bg-white rounded-2xl p-8 border border-border/50 shadow-sm hover:shadow-md transition-shadow text-center"
              >
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center text-white font-bold text-xl mx-auto mb-5">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2" style={{ color: '#0F1225' }}>{item.title}</h3>
                <p className="text-sm" style={{ color: '#6B6F8D' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] rounded-3xl p-8 sm:p-12 lg:p-16 text-center">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
                Ready to Grow?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-lg mx-auto">
                Join 100,000+ creators already using {BRAND_NAME}
              </p>
              <Button 
                asChild 
                size="lg" 
                className="h-14 px-12 text-base font-semibold rounded-2xl bg-white text-[#5B4BFF] hover:bg-white/90 shadow-lg"
              >
                <Link to="/register" className="gap-2">
                  Get Started Free
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Footer - Minimal */}
      <footer className="py-10 px-4 border-t border-border">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <img src={logoIcon} alt={BRAND_NAME} className="w-8 h-8 rounded-lg" />
            <span className="font-semibold text-lg" style={{ color: '#0F1225' }}>{BRAND_NAME}</span>
          </div>
          
          <div className="flex items-center gap-8 text-sm" style={{ color: '#6B6F8D' }}>
            <Link to="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link to="/refund" className="hover:text-foreground transition-colors">Refund</Link>
            <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
          </div>
          
          <p className="text-sm" style={{ color: '#6B6F8D' }}>© 2025 {BRAND_NAME}</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

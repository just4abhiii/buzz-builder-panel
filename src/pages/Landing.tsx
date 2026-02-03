import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Instagram, Youtube, Send, Facebook, Twitter, Music2, Sparkles } from "lucide-react";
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
    <div className="min-h-screen bg-[#F7F8FF] overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-28 pb-20 px-4 sm:pt-36 sm:pb-28 lg:pt-44 lg:pb-36">
        {/* Background Gradient Blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-[#5B4BFF]/20 to-[#7B6CFF]/10 rounded-full blur-[100px] opacity-60" />
          <div className="absolute top-40 right-1/4 w-[400px] h-[400px] bg-gradient-to-bl from-[#7B6CFF]/15 to-[#9B8CFF]/10 rounded-full blur-[80px] opacity-50" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-t from-[#5B4BFF]/10 to-transparent rounded-full blur-[60px] opacity-40" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-[#5B4BFF]/20 text-[#5B4BFF] text-sm font-medium mb-8 shadow-sm">
            <Sparkles className="w-4 h-4" />
            <span>Trusted by 100K+ creators worldwide</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            <span style={{ color: '#0F1225' }}>Grow Your </span>
            <span className="relative">
              <span className="bg-gradient-to-r from-[#5B4BFF] via-[#6B5CFF] to-[#7B6CFF] bg-clip-text text-transparent">
                Social Media
              </span>
            </span>
            <br className="hidden sm:block" />
            <span style={{ color: '#0F1225' }}> Presence</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl lg:text-2xl mb-10 max-w-2xl mx-auto leading-relaxed" style={{ color: '#6B6F8D' }}>
            Premium SMM services for Instagram, YouTube, TikTok & more.
            <br className="hidden sm:block" />
            <span className="font-medium" style={{ color: '#5B4BFF' }}>Fast. Secure. Affordable.</span>
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <Button 
              asChild 
              size="lg" 
              className="h-14 sm:h-16 px-10 sm:px-12 text-base sm:text-lg font-semibold rounded-2xl bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] hover:from-[#4B3BEF] hover:to-[#6B5CFF] shadow-xl shadow-[#5B4BFF]/30 hover:shadow-2xl hover:shadow-[#5B4BFF]/40 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Link to="/register" className="gap-3">
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button 
              asChild 
              variant="ghost" 
              size="lg" 
              className="h-14 sm:h-16 px-8 sm:px-10 text-base sm:text-lg font-medium rounded-2xl text-[#6B6F8D] hover:text-[#5B4BFF] hover:bg-[#5B4BFF]/5 transition-all duration-300"
            >
              <Link to="/public-services">View Services</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-8 sm:gap-16 lg:gap-20">
            {stats.map((stat, index) => (
              <div key={stat.label} className="text-center group">
                <p className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent mb-1">
                  {stat.value}
                </p>
                <p className="text-sm sm:text-base font-medium" style={{ color: '#6B6F8D' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Icons */}
      <section className="py-16 sm:py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-sm font-semibold uppercase tracking-wider mb-8" style={{ color: '#6B6F8D' }}>
            Supported Platforms
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {platforms.map((p) => (
              <div 
                key={p.name}
                className="flex items-center justify-center gap-3 px-5 py-4 rounded-2xl bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm hover:shadow-md hover:border-[#5B4BFF]/20 hover:-translate-y-0.5 transition-all duration-300"
              >
                <p.icon className={`w-5 h-5 ${p.color}`} />
                <span className="text-sm font-semibold" style={{ color: '#0F1225' }}>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ color: '#0F1225' }}>
              Why Choose{" "}
              <span className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
                {BRAND_NAME}
              </span>
              ?
            </h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: '#6B6F8D' }}>
              Everything you need to grow your social presence
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="group flex flex-col items-center text-center gap-5 p-8 rounded-3xl bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm hover:shadow-lg hover:border-[#5B4BFF]/20 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center shadow-lg shadow-[#5B4BFF]/25 group-hover:scale-105 transition-transform duration-300">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <p className="text-base font-semibold leading-relaxed" style={{ color: '#0F1225' }}>{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 sm:py-24 px-4 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] bg-gradient-to-br from-[#5B4BFF]/10 to-transparent rounded-full blur-[80px] opacity-50" />
        </div>
        
        <div className="relative max-w-5xl mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4" style={{ color: '#0F1225' }}>
              How It{" "}
              <span className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
                Works
              </span>
            </h2>
            <p className="text-lg max-w-xl mx-auto" style={{ color: '#6B6F8D' }}>
              Start growing in just 3 simple steps
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 sm:gap-8">
            {[
              { step: "1", title: "Sign Up", desc: "Create your free account in seconds" },
              { step: "2", title: "Add Funds", desc: "Choose your preferred payment method" },
              { step: "3", title: "Order", desc: "Select service and watch your growth" },
            ].map((item) => (
              <div 
                key={item.step} 
                className="group bg-white/80 backdrop-blur-sm rounded-3xl p-8 sm:p-10 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#5B4BFF]/20 hover:-translate-y-1 transition-all duration-300 text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center text-white font-bold text-2xl mx-auto mb-6 shadow-lg shadow-[#5B4BFF]/25 group-hover:scale-105 transition-transform duration-300">
                  {item.step}
                </div>
                <h3 className="font-bold text-xl mb-3" style={{ color: '#0F1225' }}>{item.title}</h3>
                <p className="text-base" style={{ color: '#6B6F8D' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-16 sm:py-24 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#5B4BFF] via-[#6B5CFF] to-[#7B6CFF] rounded-[2rem] sm:rounded-[2.5rem] p-10 sm:p-16 lg:p-20 text-center shadow-2xl shadow-[#5B4BFF]/30">
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-2xl" />
              
              <div className="relative">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-5">
                  Ready to Grow?
                </h2>
                <p className="text-white/80 text-lg sm:text-xl mb-10 max-w-lg mx-auto">
                  Join 100,000+ creators already using {BRAND_NAME}
                </p>
                <Button 
                  asChild 
                  size="lg" 
                  className="h-14 sm:h-16 px-12 sm:px-14 text-base sm:text-lg font-bold rounded-2xl bg-white text-[#5B4BFF] hover:bg-white/95 shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300"
                >
                  <Link to="/register" className="gap-3">
                    Get Started Free
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 sm:py-16 px-4 border-t border-gray-200/50">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <img src={logoIcon} alt={BRAND_NAME} className="w-10 h-10 rounded-xl" />
            <span className="font-bold text-xl" style={{ color: '#0F1225' }}>{BRAND_NAME}</span>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-sm font-medium" style={{ color: '#6B6F8D' }}>
            <Link to="/terms" className="hover:text-[#5B4BFF] transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-[#5B4BFF] transition-colors">Privacy</Link>
            <Link to="/refund" className="hover:text-[#5B4BFF] transition-colors">Refund</Link>
            <Link to="/contact" className="hover:text-[#5B4BFF] transition-colors">Contact</Link>
          </div>
          
          <p className="text-sm font-medium" style={{ color: '#6B6F8D' }}>© 2025 {BRAND_NAME}</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

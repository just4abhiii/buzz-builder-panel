import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Sparkles, Globe, Layers } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";

const Landing = () => {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/order" replace />;
  }

  const platforms = [
    { name: "YouTube", color: "#FF0000" },
    { name: "Instagram", color: "#E4405F" },
    { name: "Facebook", color: "#1877F2" },
    { name: "Twitter", color: "#1DA1F2" },
    { name: "Spotify", color: "#1DB954" },
    { name: "TikTok", color: "#000000" },
    { name: "Telegram", color: "#0088CC" },
    { name: "Threads", color: "#000000" },
    { name: "Discord", color: "#5865F2" },
    { name: "Twitch", color: "#9146FF" },
    { name: "Website Traffic", color: "#5B4BFF" },
    { name: "LinkedIn", color: "#0A66C2" },
    { name: "SoundCloud", color: "#FF5500" },
    { name: "Reddit", color: "#FF4500" },
    { name: "Other", color: "#6B6F8D" },
    { name: "Everything", color: "#5B4BFF" },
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
      <section className="relative pt-24 pb-12 px-5 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28">
        {/* Background Gradient Blobs - Hidden on mobile for performance */}
        <div className="hidden sm:block absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-[#5B4BFF]/15 to-[#7B6CFF]/10 rounded-full blur-[100px]" />
          <div className="absolute top-40 right-1/4 w-[400px] h-[400px] bg-gradient-to-bl from-[#7B6CFF]/10 to-transparent rounded-full blur-[80px]" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#5B4BFF]/15 text-[#5B4BFF] text-xs sm:text-sm font-medium mb-6 sm:mb-8 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Trusted by 100K+ creators</span>
          </div>

          {/* Headline - Clean on all screens */}
          <h1 className="text-[2rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.15] mb-5 sm:mb-6" style={{ color: '#0F1225' }}>
            Grow Your{" "}
            <span className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
              Social Media
            </span>
            {" "}Presence
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg lg:text-xl mb-8 sm:mb-10 max-w-lg mx-auto leading-relaxed px-2" style={{ color: '#6B6F8D' }}>
            Premium SMM services for Instagram, YouTube, TikTok & more. Fast, secure, affordable.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-10 sm:mb-14 px-4">
            <Button 
              asChild 
              size="lg" 
              className="w-full sm:w-auto h-12 sm:h-14 px-8 sm:px-10 text-base font-semibold rounded-xl bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] hover:opacity-95 shadow-lg shadow-[#5B4BFF]/25"
            >
              <Link to="/register" className="gap-2">
                Get Started Free
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
            </Button>
            <Button 
              asChild 
              variant="ghost" 
              size="lg" 
              className="h-11 sm:h-12 px-6 text-base font-medium text-[#6B6F8D] hover:text-[#5B4BFF] hover:bg-transparent"
            >
              <Link to="/public-services">View Services</Link>
            </Button>
          </div>

          {/* Stats - Horizontal on all screens */}
          <div className="flex justify-center items-center gap-6 sm:gap-12 lg:gap-16">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm font-medium mt-0.5" style={{ color: '#6B6F8D' }}>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Icons */}
      <section className="py-10 sm:py-14 px-5">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-xs font-semibold uppercase tracking-wider mb-5 sm:mb-6" style={{ color: '#6B6F8D' }}>
            All Platforms Supported
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {platforms.map((p) => (
              <div 
                key={p.name}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all"
              >
                <div 
                  className="w-6 h-6 rounded-md flex items-center justify-center text-white text-[10px] font-bold shrink-0"
                  style={{ backgroundColor: p.color }}
                >
                  {p.name === "Website Traffic" ? (
                    <Globe className="w-3.5 h-3.5" />
                  ) : p.name === "Everything" ? (
                    <Layers className="w-3.5 h-3.5" />
                  ) : (
                    p.name.charAt(0)
                  )}
                </div>
                <span className="text-xs sm:text-sm font-medium truncate" style={{ color: '#0F1225' }}>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-20 px-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3" style={{ color: '#0F1225' }}>
              Why Choose{" "}
              <span className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
                {BRAND_NAME}
              </span>
              ?
            </h2>
            <p className="text-sm sm:text-base" style={{ color: '#6B6F8D' }}>
              Everything you need to grow your social presence
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="flex flex-col items-center text-center gap-3 p-4 sm:p-6 rounded-2xl bg-white border border-gray-100 shadow-sm"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center shadow-md shadow-[#5B4BFF]/20">
                  <Check className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <p className="text-xs sm:text-sm font-medium leading-snug" style={{ color: '#0F1225' }}>{feature}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 sm:py-20 px-5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3" style={{ color: '#0F1225' }}>
              How It{" "}
              <span className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
                Works
              </span>
            </h2>
            <p className="text-sm sm:text-base" style={{ color: '#6B6F8D' }}>
              Start growing in 3 simple steps
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-6">
            {[
              { step: "1", title: "Sign Up", desc: "Create free account" },
              { step: "2", title: "Add Funds", desc: "Choose payment" },
              { step: "3", title: "Order", desc: "Watch growth" },
            ].map((item) => (
              <div 
                key={item.step} 
                className="bg-white rounded-2xl p-4 sm:p-8 border border-gray-100 shadow-sm text-center"
              >
                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center text-white font-bold text-base sm:text-xl mx-auto mb-3 sm:mb-5 shadow-md shadow-[#5B4BFF]/20">
                  {item.step}
                </div>
                <h3 className="font-bold text-sm sm:text-lg mb-1 sm:mb-2" style={{ color: '#0F1225' }}>{item.title}</h3>
                <p className="text-[10px] sm:text-sm" style={{ color: '#6B6F8D' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-10 sm:py-20 px-5">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] rounded-2xl sm:rounded-3xl p-8 sm:p-14 text-center shadow-xl shadow-[#5B4BFF]/20">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4">
                Ready to Grow?
              </h2>
              <p className="text-white/80 text-sm sm:text-lg mb-6 sm:mb-8 max-w-md mx-auto">
                Join 100,000+ creators using {BRAND_NAME}
              </p>
              <Button 
                asChild 
                size="lg" 
                className="h-12 sm:h-14 px-8 sm:px-12 text-sm sm:text-base font-bold rounded-xl bg-white text-[#5B4BFF] hover:bg-white/95 shadow-lg"
              >
                <Link to="/register" className="gap-2">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-8 sm:py-12 px-5 border-t border-gray-200/50">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.png" alt={BRAND_NAME} className="w-8 h-8 sm:w-9 sm:h-9" />
            <span className="font-bold text-lg" style={{ color: '#0F1225' }}>{BRAND_NAME}</span>
          </div>
          
          <div className="flex items-center gap-5 sm:gap-8 text-xs sm:text-sm font-medium" style={{ color: '#6B6F8D' }}>
            <Link to="/terms" className="hover:text-[#5B4BFF]">Terms</Link>
            <Link to="/privacy" className="hover:text-[#5B4BFF]">Privacy</Link>
            <Link to="/refund" className="hover:text-[#5B4BFF]">Refund</Link>
            <Link to="/contact" className="hover:text-[#5B4BFF]">Contact</Link>
          </div>
          
          <p className="text-xs sm:text-sm" style={{ color: '#6B6F8D' }}>© 2025 {BRAND_NAME}</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

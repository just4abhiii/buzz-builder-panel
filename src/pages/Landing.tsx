import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Sparkles, Zap, Timer, TrendingUp, Shield } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import PlatformIcon from "@/components/landing/PlatformIcon";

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
    <main className="min-h-screen bg-[#F7F8FF] overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-24 pb-12 px-5 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-28" aria-labelledby="hero-heading">
        {/* Background Gradient Blobs - Hidden on mobile for performance */}
        <div className="hidden sm:block absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-[#5B4BFF]/15 to-[#7B6CFF]/10 rounded-full blur-[100px]" />
          <div className="absolute top-40 right-1/4 w-[400px] h-[400px] bg-gradient-to-bl from-[#7B6CFF]/10 to-transparent rounded-full blur-[80px]" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#5B4BFF]/15 text-[#5B4BFF] text-xs sm:text-sm font-medium mb-6 sm:mb-8 shadow-sm" role="banner" aria-label="Trust indicator">
            <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
            <span>Trusted by 100K+ creators</span>
          </div>

          {/* Headline - Clean on all screens */}
          <h1 id="hero-heading" className="text-[2rem] sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.15] mb-5 sm:mb-6" style={{ color: '#0F1225' }}>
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
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-10 sm:mb-14 px-4" role="group" aria-label="Call to action buttons">
            <Button 
              asChild 
              size="lg" 
              className="w-full sm:w-auto h-12 sm:h-14 px-8 sm:px-10 text-base font-semibold rounded-xl bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] hover:opacity-95 shadow-lg shadow-[#5B4BFF]/25"
            >
              <Link to="/register" className="gap-2" aria-label="Get started with Digital Fame for free">
                Get Started Free
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              </Link>
            </Button>
            <Button 
              asChild 
              variant="ghost" 
              size="lg" 
              className="h-11 sm:h-12 px-6 text-base font-medium text-[#6B6F8D] hover:text-[#5B4BFF] hover:bg-transparent"
            >
              <Link to="/public-services" aria-label="View all available services">View Services</Link>
            </Button>
          </div>

          {/* Stats - Horizontal on all screens */}
          <ul className="flex justify-center items-center gap-6 sm:gap-12 lg:gap-16" role="list" aria-label="Key statistics">
            {stats.map((stat) => (
              <li key={stat.label} className="text-center">
                <p className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent" aria-label={`${stat.value} ${stat.label}`}>
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm font-medium mt-0.5" style={{ color: '#6B6F8D' }}>{stat.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Platform Icons - Reduced top spacing */}
      <section className="pt-2 pb-10 sm:pt-4 sm:pb-14 px-5" aria-labelledby="platforms-heading">
        <div className="max-w-5xl mx-auto">
          <h2 id="platforms-heading" className="text-center text-xs font-semibold uppercase tracking-wider mb-5 sm:mb-6" style={{ color: '#6B6F8D' }}>
            All Platforms Supported
          </h2>
          <ul className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-2 sm:gap-2.5" role="list" aria-label="Supported social media platforms">
            {platforms.map((p) => (
              <li 
                key={p.name}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-gray-200 transition-all"
              >
                <div 
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: p.color }}
                  role="img"
                  aria-label={`${p.name} icon`}
                >
                  <PlatformIcon name={p.name} className="w-3.5 h-3.5" aria-hidden="true" />
                </div>
                <span className="text-xs sm:text-sm font-medium truncate" style={{ color: '#0F1225' }}>{p.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-20 px-5" aria-labelledby="features-heading">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 id="features-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3" style={{ color: '#0F1225' }}>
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
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" role="list" aria-label="Key features">
            {features.map((feature, i) => (
              <li 
                key={i} 
                className="flex flex-col items-center text-center gap-3 p-4 sm:p-6 rounded-2xl bg-white border border-gray-100 shadow-sm"
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center shadow-md shadow-[#5B4BFF]/20" aria-hidden="true">
                  <Check className="w-4 h-4 sm:w-5 sm:h-5 text-white" aria-hidden="true" />
                </div>
                <p className="text-xs sm:text-sm font-medium leading-snug" style={{ color: '#0F1225' }}>{feature}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Natural Drip-Feed Feature - Unique Selling Point */}
      <section className="py-12 sm:py-20 px-5 bg-gradient-to-b from-white to-[#F7F8FF]" aria-labelledby="drip-feed-heading">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-600 text-xs sm:text-sm font-semibold mb-4 border border-green-500/20">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
              <span>Exclusive Feature</span>
            </div>
            <h2 id="drip-feed-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3" style={{ color: '#0F1225' }}>
              Natural{" "}
              <span className="bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                Drip-Feed
              </span>
              {" "}Delivery
            </h2>
            <p className="text-sm sm:text-base max-w-xl mx-auto" style={{ color: '#6B6F8D' }}>
              Grow like real creators do — with gradual, natural engagement that keeps your account safe
            </p>
          </div>

          {/* Drip Feed Visual Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
            {/* Top Section */}
            <div className="p-6 sm:p-10 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
              <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-12">
                {/* Left: Animation Preview */}
                <div className="flex-1 w-full">
                  <div className="bg-white/5 backdrop-blur rounded-xl p-5 sm:p-6 border border-white/10">
                    <p className="text-xs text-white/60 mb-4 font-medium uppercase tracking-wider">Live Preview</p>
                    <div className="space-y-3">
                      {[
                        { time: "9:00 AM", views: "+110", status: "done" },
                        { time: "9:30 AM", views: "+134", status: "done" },
                        { time: "10:00 AM", views: "+160", status: "active" },
                        { time: "10:30 AM", views: "+200", status: "pending" },
                      ].map((item, i) => (
                        <div key={i} className={`flex items-center justify-between p-3 rounded-lg transition-all ${
                          item.status === "active" 
                            ? "bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30" 
                            : item.status === "done"
                            ? "bg-white/5 border border-white/5"
                            : "bg-white/5 border border-white/5 opacity-50"
                        }`}>
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${
                              item.status === "active" ? "bg-green-400 animate-pulse" 
                              : item.status === "done" ? "bg-green-400" : "bg-white/30"
                            }`} />
                            <span className="text-sm font-medium">{item.time}</span>
                          </div>
                          <span className={`text-sm font-bold ${
                            item.status === "active" ? "text-green-400" : "text-white/80"
                          }`}>{item.views} views</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-xs text-white/50">Total Delivered</span>
                      <span className="text-lg font-bold text-green-400">604 / 1,000</span>
                    </div>
                  </div>
                </div>

                {/* Right: Description */}
                <div className="flex-1 text-center lg:text-left">
                  <h3 className="text-xl sm:text-2xl font-bold mb-4">
                    Simulate{" "}
                    <span className="text-green-400">Organic Growth</span>
                  </h3>
                  <p className="text-white/70 text-sm sm:text-base mb-6 leading-relaxed">
                    Our smart drip-feed system delivers engagement gradually over time, mimicking natural user behavior. 
                    This keeps your account safe from detection while maximizing engagement impact.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: Timer, label: "Scheduled Delivery" },
                      { icon: Shield, label: "Account Safe" },
                      { icon: TrendingUp, label: "Better Retention" },
                      { icon: Zap, label: "Algorithm Friendly" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-white/80 text-xs sm:text-sm">
                        <item.icon className="w-4 h-4 text-green-400" />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Section - Presets */}
            <div className="p-6 sm:p-8 bg-gradient-to-b from-gray-50 to-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-center mb-5" style={{ color: '#6B6F8D' }}>
                Choose Your Growth Speed
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { name: "Slow & Safe", speed: "110 / 30min", color: "blue", icon: Shield },
                  { name: "Natural", speed: "134 / 25min", color: "green", icon: TrendingUp },
                  { name: "Fast Growth", speed: "160 / 30min", color: "orange", icon: Zap },
                  { name: "Ultra Fast", speed: "200 / 20min", color: "red", icon: Zap },
                ].map((preset, i) => (
                  <div 
                    key={i} 
                    className={`p-4 rounded-xl border-2 text-center transition-all hover:scale-105 cursor-pointer ${
                      preset.color === "green" 
                        ? "border-green-500/30 bg-green-50" 
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <preset.icon className={`w-5 h-5 mx-auto mb-2 ${
                      preset.color === "blue" ? "text-blue-500" :
                      preset.color === "green" ? "text-green-500" :
                      preset.color === "orange" ? "text-orange-500" : "text-red-500"
                    }`} />
                    <p className="font-semibold text-sm mb-1" style={{ color: '#0F1225' }}>{preset.name}</p>
                    <p className="text-xs" style={{ color: '#6B6F8D' }}>{preset.speed}</p>
                  </div>
                ))}
              </div>
              <div className="text-center mt-6">
                <Button 
                  asChild 
                  className="h-11 px-8 font-semibold rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:opacity-95 shadow-lg shadow-green-500/25"
                >
                  <Link to="/register" className="gap-2">
                    Try Drip-Feed Free
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 sm:py-20 px-5" aria-labelledby="how-it-works-heading">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <h2 id="how-it-works-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3" style={{ color: '#0F1225' }}>
              How It{" "}
              <span className="bg-gradient-to-r from-[#5B4BFF] to-[#7B6CFF] bg-clip-text text-transparent">
                Works
              </span>
            </h2>
            <p className="text-sm sm:text-base" style={{ color: '#6B6F8D' }}>
              Start growing in 3 simple steps
            </p>
          </div>
          <ol className="grid grid-cols-3 gap-2.5 sm:gap-6" role="list" aria-label="Steps to get started">
            {[
              { step: "1", title: "Sign Up", desc: "Create free account" },
              { step: "2", title: "Add Funds", desc: "Choose payment" },
              { step: "3", title: "Order", desc: "Watch growth" },
            ].map((item) => (
              <li 
                key={item.step} 
                className="bg-white rounded-2xl p-4 sm:p-8 border border-gray-100 shadow-sm text-center"
              >
                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center text-white font-bold text-base sm:text-xl mx-auto mb-3 sm:mb-5 shadow-md shadow-[#5B4BFF]/20" aria-hidden="true">
                  {item.step}
                </div>
                <h3 className="font-bold text-sm sm:text-lg mb-1 sm:mb-2" style={{ color: '#0F1225' }}>{item.title}</h3>
                <p className="text-[10px] sm:text-sm" style={{ color: '#6B6F8D' }}>{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-10 sm:py-20 px-5" aria-labelledby="cta-heading">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] rounded-2xl sm:rounded-3xl p-8 sm:p-14 text-center shadow-xl shadow-[#5B4BFF]/20">
              <h2 id="cta-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3 sm:mb-4">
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
                <Link to="/register" className="gap-2" aria-label="Get started with Digital Fame for free">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-8 sm:py-12 px-5 border-t border-gray-200/50" role="contentinfo">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-center gap-2.5">
            <img 
              src="/favicon.png" 
              alt={`${BRAND_NAME} logo`} 
              width={36}
              height={36}
              className="w-8 h-8 sm:w-9 sm:h-9" 
              loading="lazy"
            />
            <span className="font-bold text-lg" style={{ color: '#0F1225' }}>{BRAND_NAME}</span>
          </div>
          
          <nav className="flex items-center gap-5 sm:gap-8 text-xs sm:text-sm font-medium" style={{ color: '#6B6F8D' }} aria-label="Footer navigation">
            <Link to="/terms" className="hover:text-[#5B4BFF]">Terms</Link>
            <Link to="/privacy" className="hover:text-[#5B4BFF]">Privacy</Link>
            <Link to="/refund" className="hover:text-[#5B4BFF]">Refund</Link>
            <Link to="/contact" className="hover:text-[#5B4BFF]">Contact</Link>
          </nav>
          
          <p className="text-xs sm:text-sm" style={{ color: '#6B6F8D' }}>© 2025 {BRAND_NAME}</p>
        </div>
      </footer>
    </main>
  );
};

export default Landing;

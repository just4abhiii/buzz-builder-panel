import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Timer, TrendingUp, Shield, Clock, Lock, Users, Headphones, CheckCircle2, CreditCard } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import PlatformIcon from "@/components/landing/PlatformIcon";
import logoIcon from "@/assets/logo-icon.png";

const Landing = () => {
  const { user, loading } = useAuth();

  if (!loading && user) {
    return <Navigate to="/order" replace />;
  }

  // Floating social bubbles (JAP-style cluster)
  const bubbles = [
    { label: "f", bg: "#1877F2", color: "#fff", size: 120, top: "8%", left: "38%", font: "serif" },
    { label: "IG", bg: "#0F1225", color: "#fff", size: 130, top: "44%", left: "32%" },
    { label: "▶", bg: "#FF0000", color: "#fff", size: 110, top: "62%", left: "55%" },
    { label: "♪", bg: "#0F1225", color: "#fff", size: 95, top: "20%", left: "62%" },
    { label: "𝕏", bg: "#1DA1F2", color: "#fff", size: 100, top: "50%", left: "8%" },
    { label: "in", bg: "#0A66C2", color: "#fff", size: 90, top: "70%", left: "30%" },
    { label: "♥", bg: "#0F1225", color: "#fff", size: 75, top: "75%", left: "12%" },
    { label: "#", bg: "#5B4BFF", color: "#fff", size: 70, top: "55%", left: "72%" },
    { label: "@", bg: "#E5E7F0", color: "#0F1225", size: 65, top: "18%", left: "12%" },
    { label: "👍", bg: "#1877F2", color: "#fff", size: 80, top: "38%", left: "6%" },
    { label: "✋", bg: "#FF5722", color: "#fff", size: 105, top: "40%", left: "75%" },
    { label: "💬", bg: "#FF5722", color: "#fff", size: 90, top: "30%", left: "22%" },
  ];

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
    { text: "Instant delivery within minutes", icon: Clock },
    { text: "100% secure, no passwords needed", icon: Lock },
    { text: "Real engagement from real users", icon: Users },
    { text: "24/7 expert support", icon: Headphones },
  ];

  return (
    <main className="min-h-screen bg-[#F7F8FF] overflow-x-hidden">
      <Navbar />

      {/* HERO — JAP style */}
      <section className="pt-24 sm:pt-28 pb-16 sm:pb-24 px-5">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-8 items-center">
          {/* Left: Big bold headline */}
          <div className="text-center lg:text-left">
            <h1
              className="text-[2.5rem] sm:text-6xl lg:text-7xl font-black uppercase leading-[0.95] tracking-tight mb-6"
              style={{ color: "#0F1225", fontFamily: "'Archivo Black', 'Inter', sans-serif" }}
            >
              #1 SMM Panel
              <br />
              In The <span style={{ color: "#5B4BFF" }}>World!</span>
            </h1>

            <p className="text-lg sm:text-2xl font-medium mb-5 leading-snug" style={{ color: "#0F1225" }}>
              With <span className="font-bold" style={{ color: "#5B4BFF" }}>{BRAND_NAME}</span>, you'll revolutionize
              your social media growth — together, we lead, they follow!
            </p>

            <p className="text-sm sm:text-base mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0" style={{ color: "#6B6F8D" }}>
              The most affordable and reliable SMM services for Instagram, YouTube, TikTok, Facebook & more.
              Real engagement, instant delivery, and unbeatable INR pricing — built for creators, resellers and agencies.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start items-center">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto h-14 px-10 text-base font-bold uppercase tracking-wide rounded-md bg-[#FF5722] hover:bg-[#E64A19] text-white shadow-lg shadow-[#FF5722]/30"
              >
                <Link to="/register" className="gap-2">
                  Sign Up Now
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto h-14 px-8 text-base font-semibold rounded-md border-2 border-[#0F1225] text-[#0F1225] hover:bg-[#0F1225] hover:text-white"
              >
                <Link to="/public-services">View Services</Link>
              </Button>
            </div>

            {/* Trust row */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 mt-8 text-sm font-medium" style={{ color: "#6B6F8D" }}>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> 100K+ Users</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> 5M+ Orders</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-green-500" /> 99.9% Uptime</span>
            </div>
          </div>

          {/* Right: Social icon bubble cluster */}
          <div className="relative w-full h-[420px] sm:h-[520px] lg:h-[560px]">
            {bubbles.map((b, i) => (
              <div
                key={i}
                className="absolute rounded-full flex items-center justify-center font-black shadow-xl select-none"
                style={{
                  width: b.size,
                  height: b.size,
                  top: b.top,
                  left: b.left,
                  background: b.bg,
                  color: b.color,
                  fontSize: b.size * 0.42,
                  fontFamily: b.font || "inherit",
                  lineHeight: 1,
                }}
              >
                {b.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Natural Drip-Feed Feature */}
      <section className="pt-2 pb-12 sm:pt-4 sm:pb-16 px-5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 text-green-600 text-xs sm:text-sm font-semibold mb-4 border border-green-500/20">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Exclusive Feature</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3" style={{ color: '#0F1225' }}>
              Natural{" "}
              <span className="text-green-500">Drip-Feed</span>
              {" "}Delivery
            </h2>
            <p className="text-sm sm:text-base max-w-xl mx-auto" style={{ color: '#6B6F8D' }}>
              Grow like real creators do — with gradual, natural engagement that keeps your account safe
            </p>
          </div>

          {/* Drip Feed Card */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-xl overflow-hidden">
            {/* Dark Section */}
            <div className="p-6 sm:p-10 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
              <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
                {/* Live Preview */}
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
                        <div key={i} className={`flex items-center justify-between p-3 rounded-lg ${
                          item.status === "active" 
                            ? "bg-green-500/20 border border-green-500/30" 
                            : "bg-white/5 border border-white/5"
                        } ${item.status === "pending" ? "opacity-50" : ""}`}>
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

                {/* Description */}
                <div className="flex-1 text-center lg:text-left">
                  <h3 className="text-xl sm:text-2xl font-bold mb-4">
                    Simulate <span className="text-green-400">Organic Growth</span>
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

            {/* Light Section - Presets */}
            <div className="p-6 sm:p-8 bg-gradient-to-b from-gray-50 to-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-center mb-5" style={{ color: '#6B6F8D' }}>
                Choose Your Growth Speed
              </p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { name: "Slow & Safe", speed: "110 / 30min", color: "blue", icon: Shield },
                  { name: "Natural", speed: "134 / 25min", color: "green", icon: TrendingUp, selected: true },
                  { name: "Fast Growth", speed: "160 / 30min", color: "orange", icon: Zap },
                  { name: "Ultra Fast", speed: "200 / 20min", color: "red", icon: Zap },
                ].map((preset, i) => (
                  <div 
                    key={i} 
                    className={`p-4 rounded-xl border-2 text-center transition-all hover:scale-105 cursor-pointer ${
                      preset.selected 
                        ? "border-green-500/40 bg-green-50" 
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
                  className="h-11 px-8 font-semibold rounded-xl bg-green-500 hover:bg-green-600 shadow-lg shadow-green-500/25"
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

      {/* Platform Icons */}
      <section className="pt-8 pb-12 sm:pt-12 sm:pb-16 px-5">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-center text-xs font-semibold uppercase tracking-wider mb-6 sm:mb-8" style={{ color: '#6B6F8D' }}>
            All Platforms Supported
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {platforms.map((p) => (
              <div 
                key={p.name}
                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all"
              >
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: p.color }}
                >
                  <PlatformIcon name={p.name} className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium truncate" style={{ color: '#0F1225' }}>{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 sm:py-24 px-5 bg-gradient-to-b from-[#F7F8FF] via-[#F3F4FF] to-[#EDEEFF]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 sm:mb-14">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {features.map((feature, i) => (
              <div 
                key={i} 
                className="group flex flex-col items-center text-center gap-4 p-6 sm:p-8 rounded-2xl bg-white/80 backdrop-blur-sm border border-white shadow-[0_4px_20px_rgba(91,75,255,0.06)] hover:shadow-[0_8px_30px_rgba(91,75,255,0.12)] hover:border-[#5B4BFF]/20 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5B4BFF] to-[#7B6CFF] flex items-center justify-center shadow-lg shadow-[#5B4BFF]/25 group-hover:shadow-xl group-hover:shadow-[#5B4BFF]/30 transition-all duration-300 group-hover:scale-105">
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <p className="text-sm sm:text-base font-medium leading-relaxed" style={{ color: '#0F1225' }}>{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 sm:py-24 px-5 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl lg:text-5xl font-black mb-10 sm:mb-14" style={{ color: '#0F1225' }}>
            Frequently Asked Questions
          </h2>
          <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
            {[
              { q: "Is it safe to use your services?", a: "Yes, 100% safe. We never ask for your password and our services won't harm your social account." },
              { q: "Can I resell your services?", a: "Absolutely! Many of our resellers earn thousands every month. We offer top-tier support and reseller-friendly pricing." },
              { q: "What is your delivery time frame?", a: "Most orders start instantly and complete within minutes to a few hours depending on the service." },
              { q: "What payment methods do you accept?", a: "We accept UPI, all major Indian payment methods, and USDT (BEP20) for international users." },
              { q: "Can I split or drip-feed orders?", a: "Yes! Our exclusive Drip-Feed system lets you spread delivery over time for natural growth." },
              { q: "How can I make money reselling?", a: "Use our API to power your own panel. Buy at wholesale rates and resell at your own pricing." },
              { q: `How is ${BRAND_NAME} the best SMM panel?`, a: "Cheapest INR pricing, instant delivery, real engagement, 24/7 support and a powerful reseller API." },
              { q: "What is an SMM panel?", a: "An SMM panel is an online store for social media marketing services like followers, likes, views and comments." },
            ].map((item, i) => (
              <details
                key={i}
                className="group bg-[#FAF8F2] rounded-2xl p-5 sm:p-6 border border-[#F0EBE0] hover:border-[#5B4BFF]/30 transition-colors"
              >
                <summary className="flex items-center justify-between cursor-pointer list-none gap-4">
                  <span className="font-bold text-sm sm:text-base" style={{ color: '#0F1225' }}>{item.q}</span>
                  <span className="shrink-0 w-7 h-7 rounded-full bg-[#0F1225] text-white flex items-center justify-center text-lg font-bold group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-sm leading-relaxed" style={{ color: '#4A4E6B' }}>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-24 px-5 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl lg:text-5xl font-black mb-10 sm:mb-14" style={{ color: '#0F1225' }}>
            What Our Clients Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {[
              {
                name: "Ralph Vizcarrondo",
                text: "This panel helped me to promote and grow my business! Always on point, instant start and lots of payment methods. Highly recommend!",
                highlight: false,
              },
              {
                name: "Lawanda Hemingway",
                text: "I used this service for both YouTube Likes and comments. Great and fast service. Prices are the BEST on the whole internet. I recommend this service to everyone.",
                highlight: true,
              },
              {
                name: "Maria Liyas",
                text: `This SMM Panel is fantastic! I ordered Instagram followers and got almost double more than I ordered. The cheapest price of all services I have ever seen. I will use ${BRAND_NAME} in future.`,
                highlight: false,
              },
            ].map((t, i) => (
              <div
                key={i}
                className={`rounded-2xl p-6 sm:p-7 shadow-sm border ${
                  t.highlight
                    ? "bg-[#2C4A6B] border-[#2C4A6B] text-white"
                    : "bg-white border-gray-100"
                }`}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <span key={j} className="text-[#7CB342] text-xl">★</span>
                  ))}
                </div>
                <p className={`text-sm leading-relaxed mb-5 ${t.highlight ? "text-white/90" : ""}`} style={t.highlight ? {} : { color: '#4A4E6B' }}>
                  {t.text}
                </p>
                <div className="flex items-center justify-end gap-3">
                  <div className="h-px flex-1 bg-[#7CB342]" />
                  <span className={`font-bold text-sm ${t.highlight ? "text-white" : ""}`} style={t.highlight ? {} : { color: '#0F1225' }}>
                    {t.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Footer */}
      <footer className="py-8 sm:py-10 px-5 bg-[#F7F8FF] border-t border-[#E5E7F0]">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <img 
              src={logoIcon} 
              alt={`${BRAND_NAME} logo`} 
              width={36}
              height={36}
              className="w-8 h-8 sm:w-9 sm:h-9" 
            />
            <span className="font-bold text-base sm:text-lg" style={{ color: '#0F1225' }}>{BRAND_NAME}</span>
          </div>
          
          <nav className="flex items-center gap-5 sm:gap-8 text-sm font-medium" style={{ color: '#6B6F8D' }}>
            <Link to="/terms" className="hover:text-[#5B4BFF] transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-[#5B4BFF] transition-colors">Privacy</Link>
            <Link to="/refund" className="hover:text-[#5B4BFF] transition-colors">Refund</Link>
            <Link to="/contact" className="hover:text-[#5B4BFF] transition-colors">Contact</Link>
          </nav>
          
          <p className="text-sm" style={{ color: '#6B6F8D' }}>© 2025 {BRAND_NAME}</p>
        </div>
      </footer>
    </main>
  );
};

export default Landing;
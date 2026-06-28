import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Timer, TrendingUp, Shield, Clock, Lock, Users, Headphones, Cpu } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import PlatformIcon from "@/components/landing/PlatformIcon";

const FlagMark = ({ className = "w-8 h-5" }: { className?: string }) => (
  <div className={`${className} flex flex-col border border-[#0a0a0a] overflow-hidden shrink-0`}>
    <div className="flex-1 bg-white" />
    <div className="flex-1 bg-[#0039a6]" />
    <div className="flex-1 bg-[#d52b1e]" />
  </div>
);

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
    { name: "Discord", color: "#5865F2" },
    { name: "Twitch", color: "#9146FF" },
    { name: "LinkedIn", color: "#0A66C2" },
    { name: "SoundCloud", color: "#FF5500" },
    { name: "Reddit", color: "#FF4500" },
  ];

  const features = [
    { text: "Instant delivery within minutes", icon: Clock },
    { text: "100% secure — no passwords required", icon: Lock },
    { text: "Real engagement from real users", icon: Users },
    { text: "24/7 expert support", icon: Headphones },
  ];

  return (
    <main className="min-h-screen bg-[#fafbfc] text-[#0a0a0a] font-sans overflow-x-hidden selection:bg-[#d52b1e] selection:text-white">
      <Navbar />

      {/* HERO — Industrial Constructivist */}
      <section className="pt-28 sm:pt-32 pb-20 sm:pb-28 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="relative border-l-[6px] sm:border-l-[8px] border-[#d52b1e] pl-6 sm:pl-12 lg:pl-16">
            <div className="flex flex-col space-y-6">
              {/* Domain badge */}
              <div className="inline-flex items-center gap-3">
                <FlagMark />
                <span className="text-[#0a0a0a] font-bold tracking-[0.2em] text-xs sm:text-sm uppercase">
                  RUSSIANSMMPANEL.COM
                </span>
              </div>

              {/* Headline */}
              <h1 className="font-display text-[3.5rem] sm:text-7xl lg:text-9xl text-[#0a0a0a] leading-[0.85] uppercase tracking-tight">
                Unrivaled
                <br />
                <span className="text-[#d52b1e]">Social Power</span>
              </h1>

              <p className="max-w-xl text-base sm:text-lg text-[#0a0a0a]/75 leading-relaxed">
                The industry standard for high-retention social media marketing. Instant delivery. Industrial-grade stability. Engineered for creators, resellers, and agencies that demand more.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  asChild
                  className="h-14 px-10 rounded-none bg-[#d52b1e] hover:bg-[#0a0a0a] text-white font-bold uppercase tracking-widest text-sm transition-colors"
                >
                  <Link to="/register" className="gap-2">
                    Get Started <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="h-14 px-10 rounded-none border-2 border-[#0a0a0a] text-[#0a0a0a] hover:bg-[#e8ecf1] font-bold uppercase tracking-widest text-sm transition-colors"
                >
                  <Link to="/public-services">View Services</Link>
                </Button>
              </div>

              {/* Trust strip */}
              <div className="pt-10 mt-8 border-t border-[#e8ecf1] flex flex-wrap gap-10 sm:gap-14">
                {[
                  { value: "100K+", label: "Active Users", red: false },
                  { value: "5.2M", label: "Orders Processed", red: false },
                  { value: "99.9%", label: "Uptime", red: true },
                ].map((s, i) => (
                  <div key={i} className="flex flex-col">
                    <span className={`font-display text-4xl sm:text-5xl leading-none ${s.red ? "text-[#d52b1e]" : "text-[#0a0a0a]"}`}>
                      {s.value}
                    </span>
                    <span className="mt-2 text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#0a0a0a]/60 font-bold">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DRIP-FEED Showcase — split: dark slab + bento */}
      <section className="px-5 pb-20 sm:pb-28">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6 lg:gap-12 items-stretch">
          {/* Dark slab */}
          <div className="bg-[#0a0a0a] p-8 sm:p-12 text-[#fafbfc] relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-[#d52b1e] animate-pulse" />
                <span className="text-[10px] uppercase tracking-[0.25em] text-white/60 font-bold">
                  Live Engine
                </span>
              </div>
              <h3 className="font-display text-4xl sm:text-5xl mb-5 uppercase leading-none">
                Precision Drip-Feed
              </h3>
              <p className="text-base sm:text-lg text-white/70 mb-8 leading-relaxed max-w-md">
                Automate growth with surgical precision. Our drip-feed engine simulates natural engagement by spacing interactions over hours, days, or weeks.
              </p>
              <ul className="space-y-3">
                {[
                  "Custom intervals & quantity control",
                  "Smart scheduling per platform",
                  "Pause, resume, or cancel anytime",
                  "Algorithm-friendly pacing",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-[#d52b1e] shrink-0" />
                    <span className="uppercase text-xs sm:text-sm tracking-widest font-bold">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-10">
                <Button
                  asChild
                  className="h-12 px-8 rounded-none bg-[#d52b1e] hover:bg-white hover:text-[#0a0a0a] text-white font-bold uppercase tracking-widest text-sm transition-colors"
                >
                  <Link to="/quick-drip" className="gap-2">
                    Try Drip-Feed <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div
              className="absolute -right-12 -bottom-20 font-display text-[14rem] sm:text-[20rem] text-white/[0.04] pointer-events-none leading-none select-none"
              aria-hidden
            >
              DRIP
            </div>
          </div>

          {/* Bento grid */}
          <div className="grid grid-cols-2 gap-4 sm:gap-5 content-stretch">
            <div className="bg-[#e8ecf1] p-6 sm:p-8 border-b-4 border-[#d52b1e]">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0a0a0a]/60 mb-3">
                Automation
              </div>
              <div className="font-display text-2xl sm:text-3xl uppercase leading-none">
                Full API<br />Integration
              </div>
            </div>
            <div className="bg-[#e8ecf1] p-6 sm:p-8">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0a0a0a]/60 mb-3">
                Speed
              </div>
              <div className="font-display text-2xl sm:text-3xl uppercase leading-none">
                Instant<br />Start
              </div>
            </div>
            <div className="bg-[#d52b1e] text-white p-6 sm:p-8 col-span-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/70 mb-3">
                Security
              </div>
              <div className="font-display text-2xl sm:text-3xl uppercase leading-none">
                Encryption & Privacy Guaranteed
              </div>
            </div>
            <div className="bg-[#e8ecf1] p-6 sm:p-8 col-span-2">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0a0a0a]/60 mb-3">
                Reach
              </div>
              <div className="font-display text-2xl sm:text-3xl uppercase leading-none">
                12+ Platforms · One Panel
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORMS */}
      <section className="px-5 pb-20 sm:pb-28">
        <div className="max-w-6xl mx-auto">
          <div className="border-l-[6px] sm:border-l-[8px] border-[#0a0a0a] pl-6 sm:pl-10 mb-10">
            <div className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#0a0a0a]/60 mb-2">
              Compatible Platforms
            </div>
            <h2 className="font-display text-4xl sm:text-6xl uppercase leading-none tracking-tight">
              Every Network. <span className="text-[#d52b1e]">One Panel.</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {platforms.map((p) => (
              <div
                key={p.name}
                className="flex items-center gap-3 px-4 py-3 bg-white border-2 border-[#0a0a0a] hover:bg-[#d52b1e] hover:text-white transition-colors group"
              >
                <div
                  className="w-9 h-9 flex items-center justify-center text-white shrink-0 border-2 border-[#0a0a0a] group-hover:bg-white group-hover:text-[#0a0a0a] transition-colors"
                  style={{ backgroundColor: p.color }}
                >
                  <PlatformIcon name={p.name} className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold uppercase tracking-wide truncate">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY US */}
      <section className="bg-[#e8ecf1] py-20 sm:py-28 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12 sm:mb-16">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-[3px] bg-[#d52b1e]" />
              <div className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#0a0a0a]/60">
                Why {BRAND_NAME}
              </div>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl uppercase leading-none tracking-tight max-w-3xl">
              Built for operators who measure <span className="text-[#d52b1e]">results</span>.
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 border-2 border-[#0a0a0a] bg-white divide-x-0 sm:divide-x-2 divide-y-2 sm:divide-y-0 divide-[#0a0a0a]">
            {features.map((feature, i) => (
              <div key={i} className="p-6 sm:p-8 flex flex-col gap-4">
                <div className="w-12 h-12 bg-[#d52b1e] flex items-center justify-center text-white">
                  <feature.icon className="w-5 h-5" />
                </div>
                <p className="text-sm sm:text-base font-bold uppercase tracking-wide leading-snug">
                  {feature.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 sm:py-28 px-5 bg-[#fafbfc]">
        <div className="max-w-5xl mx-auto">
          <div className="mb-10 sm:mb-14">
            <div className="text-[10px] uppercase tracking-[0.25em] font-bold text-[#0a0a0a]/60 mb-2">
              FAQ
            </div>
            <h2 className="font-display text-4xl sm:text-6xl uppercase leading-none tracking-tight">
              Questions, <span className="text-[#d52b1e]">Answered.</span>
            </h2>
          </div>
          <div className="divide-y-2 divide-[#0a0a0a] border-y-2 border-[#0a0a0a]">
            {[
              { q: "Is it safe to use your services?", a: "Yes — 100% safe. We never ask for your password. Our delivery patterns are engineered to avoid platform detection." },
              { q: "How fast is delivery?", a: "Most orders start instantly and complete within minutes to a few hours depending on the service and quantity." },
              { q: "Can I resell your services?", a: "Absolutely. Use our API to power your own panel. Wholesale rates, full automation, and reseller-friendly support." },
              { q: "What payment methods do you accept?", a: "UPI and all major Indian payment methods, plus USDT (BEP20) for international clients." },
              { q: "Can I drip-feed orders?", a: "Yes — our Drip-Feed engine spreads delivery over time with custom intervals for natural-looking growth." },
              { q: `Why ${BRAND_NAME}?`, a: "Industrial-grade infrastructure, instant delivery, real engagement, transparent pricing, and 24/7 support — built for serious operators." },
            ].map((item, i) => (
              <details key={i} className="group py-5 sm:py-6">
                <summary className="flex items-center justify-between cursor-pointer list-none gap-4">
                  <span className="font-bold text-base sm:text-lg uppercase tracking-wide">{item.q}</span>
                  <span className="shrink-0 w-9 h-9 border-2 border-[#0a0a0a] bg-white text-[#0a0a0a] flex items-center justify-center text-xl font-bold group-open:bg-[#d52b1e] group-open:text-white group-open:rotate-45 transition-all">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#0a0a0a]/75 max-w-3xl">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA STRIP */}
      <section className="bg-[#0a0a0a] py-16 sm:py-20 px-5">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <Cpu className="w-4 h-4 text-[#d52b1e]" />
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-white/60">
                Start Today
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl uppercase leading-none tracking-tight text-white">
              Deploy growth at <span className="text-[#d52b1e]">industrial scale</span>.
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button asChild className="h-14 px-10 rounded-none bg-[#d52b1e] hover:bg-white hover:text-[#0a0a0a] text-white font-bold uppercase tracking-widest text-sm transition-colors">
              <Link to="/register" className="gap-2">Sign Up Free <ArrowRight className="w-4 h-4" /></Link>
            </Button>
            <Button asChild variant="outline" className="h-14 px-10 rounded-none border-2 border-white text-white bg-transparent hover:bg-white hover:text-[#0a0a0a] font-bold uppercase tracking-widest text-sm">
              <Link to="/api-docs">API Docs</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-10 px-5 bg-[#fafbfc] border-t-2 border-[#0a0a0a]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <FlagMark className="w-8 h-5" />
            <span className="font-display text-xl uppercase tracking-tight text-[#0a0a0a]">{BRAND_NAME}</span>
          </div>
          <nav className="flex items-center gap-6 sm:gap-8 text-xs font-bold uppercase tracking-widest text-[#0a0a0a]/70">
            <Link to="/terms" className="hover:text-[#d52b1e] transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-[#d52b1e] transition-colors">Privacy</Link>
            <Link to="/refund" className="hover:text-[#d52b1e] transition-colors">Refund</Link>
            <Link to="/contact" className="hover:text-[#d52b1e] transition-colors">Contact</Link>
          </nav>
          <p className="text-xs uppercase tracking-widest text-[#0a0a0a]/60">© 2026 {BRAND_NAME}</p>
        </div>
      </footer>
    </main>
  );
};

export default Landing;

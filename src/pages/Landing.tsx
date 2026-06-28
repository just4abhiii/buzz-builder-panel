import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, Clock, Headphones, CheckCircle2, TrendingUp, CreditCard, Users } from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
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

  const features = [
    { icon: Zap, title: "Instant Start", text: "Orders begin processing within seconds." },
    { icon: Shield, title: "100% Safe", text: "No password required, account stays secure." },
    { icon: CreditCard, title: "Cheapest Rates", text: "Premium quality at the lowest INR prices." },
    { icon: Headphones, title: "24/7 Support", text: "Real humans ready to help any time." },
    { icon: TrendingUp, title: "Real Growth", text: "High-retention engagement that lasts." },
    { icon: Clock, title: "Drip Feed", text: "Natural, gradual delivery option built-in." },
  ];

  const steps = [
    { n: "01", title: "Sign Up", text: "Create your free account in seconds." },
    { n: "02", title: "Add Funds", text: "Top-up via UPI instantly in ₹." },
    { n: "03", title: "Place Order", text: "Pick a service and watch it grow." },
  ];

  return (
    <main className="min-h-screen bg-[#ECEEF3] overflow-x-hidden">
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

      {/* Why us */}
      <section className="py-16 sm:py-20 px-5 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722] mb-3">Why {BRAND_NAME}</p>
            <h2
              className="text-3xl sm:text-5xl font-black uppercase tracking-tight"
              style={{ color: "#0F1225", fontFamily: "'Archivo Black', 'Inter', sans-serif" }}
            >
              Built for serious growth
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <div
                key={i}
                className="p-7 rounded-2xl bg-[#F7F8FF] border-2 border-transparent hover:border-[#5B4BFF]/30 transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-[#5B4BFF] flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-1.5" style={{ color: "#0F1225" }}>{f.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#6B6F8D" }}>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20 px-5 bg-[#ECEEF3]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722] mb-3">How It Works</p>
            <h2
              className="text-3xl sm:text-5xl font-black uppercase tracking-tight"
              style={{ color: "#0F1225", fontFamily: "'Archivo Black', 'Inter', sans-serif" }}
            >
              Start in 3 simple steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {steps.map((s) => (
              <div key={s.n} className="relative p-8 rounded-2xl bg-white shadow-sm">
                <span
                  className="text-6xl font-black opacity-10 absolute top-3 right-5"
                  style={{ color: "#5B4BFF", fontFamily: "'Archivo Black', sans-serif" }}
                >
                  {s.n}
                </span>
                <h3 className="text-xl font-bold mb-2" style={{ color: "#0F1225" }}>{s.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#6B6F8D" }}>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 px-5 bg-white">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-[#0F1225] to-[#1f2547] p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-[#FF5722]/20 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-[#5B4BFF]/30 blur-3xl" />

          <div className="relative">
            <h2
              className="text-3xl sm:text-5xl font-black uppercase text-white mb-4 tracking-tight"
              style={{ fontFamily: "'Archivo Black', 'Inter', sans-serif" }}
            >
              Ready to dominate <br className="hidden sm:block" />social media?
            </h2>
            <p className="text-white/70 text-base sm:text-lg mb-8 max-w-xl mx-auto">
              Join thousands of creators using {BRAND_NAME} to grow faster, smarter, and cheaper.
            </p>
            <Button
              asChild
              size="lg"
              className="h-14 px-10 text-base font-bold uppercase tracking-wide rounded-md bg-[#FF5722] hover:bg-[#E64A19] text-white shadow-lg shadow-[#FF5722]/40"
            >
              <Link to="/register" className="gap-2">
                Sign Up Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-5 bg-[#ECEEF3] border-t border-[#D5D8E0]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <img src={logoIcon} alt={`${BRAND_NAME} logo`} width={36} height={36} className="w-9 h-9" />
            <span className="font-bold text-lg" style={{ color: "#0F1225" }}>{BRAND_NAME}</span>
          </div>
          <nav className="flex items-center gap-6 text-sm font-medium" style={{ color: "#6B6F8D" }}>
            <Link to="/terms" className="hover:text-[#5B4BFF]">Terms</Link>
            <Link to="/privacy" className="hover:text-[#5B4BFF]">Privacy</Link>
            <Link to="/refund" className="hover:text-[#5B4BFF]">Refund</Link>
            <Link to="/contact" className="hover:text-[#5B4BFF]">Contact</Link>
            <Link to="/api-docs" className="hover:text-[#5B4BFF]">API</Link>
          </nav>
          <p className="text-sm" style={{ color: "#6B6F8D" }}>© 2026 {BRAND_NAME}</p>
        </div>
      </footer>
    </main>
  );
};

export default Landing;

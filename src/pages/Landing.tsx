import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import {
  Zap,
  Shield,
  Clock,
  ArrowRight,
  Star,
  CheckCircle2,
  Play,
  Users,
  BarChart3,
  Headphones,
  Instagram,
  Youtube,
  Facebook,
  Send,
  Globe,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";
import { useAuth } from "@/contexts/AuthContext";

// Custom TikTok icon
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

const stats = [
  { value: "50M+", label: "Orders Completed", icon: <BarChart3 className="w-5 h-5" /> },
  { value: "100K+", label: "Happy Customers", icon: <Users className="w-5 h-5" /> },
  { value: "99.9%", label: "Uptime", icon: <Shield className="w-5 h-5" /> },
  { value: "24/7", label: "Support", icon: <Headphones className="w-5 h-5" /> },
];

const platforms = [
  { name: "Instagram", icon: <Instagram className="w-5 h-5" />, color: "from-[#f09433] via-[#e6683c] to-[#bc1888]" },
  { name: "YouTube", icon: <Youtube className="w-5 h-5" />, color: "from-[#FF0000] to-[#CC0000]" },
  { name: "TikTok", icon: <TikTokIcon className="w-5 h-5" />, color: "from-[#000000] to-[#25F4EE]" },
  { name: "Facebook", icon: <Facebook className="w-5 h-5" />, color: "from-[#1877F2] to-[#0D65D9]" },
  { name: "Telegram", icon: <Send className="w-5 h-5" />, color: "from-[#0088cc] to-[#0066aa]" },
  { name: "Others", icon: <Globe className="w-5 h-5" />, color: "from-primary to-accent" },
];

const features = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Instant Delivery",
    description: "Orders start within seconds",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "100% Safe",
    description: "No password required ever",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: "24/7 Support",
    description: "Always here to help you",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: <Star className="w-6 h-6" />,
    title: "Premium Quality",
    description: "Real & active engagement",
    color: "text-purple-500",
    bg: "bg-purple-500/10",
  },
];

const Landing = () => {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-background overflow-x-hidden w-full max-w-full">
      <Navbar />

      {/* Hero Section - Premium & Bold */}
      <section className="relative pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-20 md:pb-24 px-4">
        {/* Mesh Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[400px] sm:w-[600px] lg:w-[900px] h-[400px] sm:h-[600px] lg:h-[900px] bg-gradient-to-bl from-primary/8 via-accent/5 to-transparent rounded-full blur-[100px] sm:blur-[150px]" />
          <div className="absolute bottom-0 left-0 w-[300px] sm:w-[500px] lg:w-[700px] h-[300px] sm:h-[500px] lg:h-[700px] bg-gradient-to-tr from-accent/8 via-primary/5 to-transparent rounded-full blur-[80px] sm:blur-[120px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-radial from-primary/5 to-transparent rounded-full blur-[100px] opacity-50" />
        </div>

        <div className="container relative mx-auto px-0 sm:px-6 lg:px-8 max-w-6xl">
          {/* Main Content */}
          <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-16 lg:mb-20">
            {/* Premium Badge */}
            <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r from-primary/15 to-accent/15 border border-primary/30 text-primary text-xs sm:text-sm font-bold mb-6 sm:mb-8 shadow-lg shadow-primary/10">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse shadow-lg shadow-success/50" />
              #1 Trusted SMM Panel in India
              <Zap className="w-3.5 h-3.5" />
            </div>

            {/* Headline - Enhanced */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-display font-bold text-foreground leading-[1.05] mb-6 sm:mb-8 tracking-tight px-2">
              Grow Your
              <span className="block gradient-text drop-shadow-sm">Social Media</span>
              <span className="block text-foreground">Like Never Before</span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-xl sm:max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed px-4">
              Cheapest prices. Fastest delivery. Real results.
              <span className="block mt-2 text-foreground font-semibold">
                Join 100,000+ customers growing with us.
              </span>
            </p>

            {/* CTA - Enhanced */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 mb-10 sm:mb-12 px-4">
              <Button variant="hero" size="xl" asChild className="w-full sm:w-auto text-base sm:text-lg h-14 sm:h-16 touch-manipulation">
                <Link to="/register" className="gap-3">
                  Start Growing Now
                  <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild className="w-full sm:w-auto gap-2 h-14 sm:h-16 touch-manipulation border-2 hover:border-primary/50">
                <Link to="/services">
                  View All Services
                </Link>
              </Button>
            </div>

            {/* Trust Points - Enhanced */}
            <div className="flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 gap-y-3 text-sm sm:text-base text-muted-foreground px-2">
              {["No Password Needed", "Instant Start", "Money Back", "Secure"].map((item) => (
                <span key={item} className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-success shrink-0" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Video Section */}
          <div className="max-w-4xl mx-auto mb-12 sm:mb-16 lg:mb-20">
            <div className="relative rounded-xl sm:rounded-2xl overflow-hidden shadow-xl sm:shadow-2xl border border-border/50 bg-card">
              {/* Video Embed - Replace VIDEO_ID with actual YouTube video ID */}
              <div className="aspect-video w-full bg-muted">
                <iframe
                  className="w-full h-full"
                  src="https://www.youtube.com/embed/VIDEO_ID?rel=0&modestbranding=1"
                  title="How Digital Fame Works"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              {/* Video Overlay Label */}
              <div className="absolute top-2 left-2 sm:top-4 sm:left-4 flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full bg-black/70 backdrop-blur-sm text-white text-xs sm:text-sm font-medium">
                <Play className="w-3 h-3 sm:w-4 sm:h-4 fill-current" />
                <span className="hidden xs:inline">Watch How It Works</span>
                <span className="xs:hidden">Watch</span>
              </div>
            </div>
          </div>

          {/* Platform Pills */}
          <div className="max-w-3xl mx-auto mb-12 sm:mb-16 lg:mb-20">
            <p className="text-center text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 font-medium">
              All Major Platforms Supported
            </p>
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 px-2">
              {platforms.map((platform) => (
                <div
                  key={platform.name}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full bg-gradient-to-r ${platform.color} text-white font-semibold text-xs sm:text-sm shadow-md sm:shadow-lg hover:scale-105 transition-transform cursor-default touch-manipulation`}
                >
                  {platform.icon}
                  <span className="hidden xs:inline">{platform.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats Grid - Enhanced */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 max-w-5xl mx-auto px-2">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className="text-center p-5 sm:p-7 rounded-2xl bg-card border-2 border-border/50 shadow-lg hover:shadow-xl hover:border-primary/40 hover:-translate-y-1 transition-all duration-300 group bg-gradient-to-b from-card to-secondary/30"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto mb-3 sm:mb-4 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform duration-300">
                  {stat.icon}
                </div>
                <p className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold gradient-text mb-1 sm:mb-2">
                  {stat.value}
                </p>
                <p className="text-sm sm:text-base text-muted-foreground font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section - Premium Grid */}
      <section className="py-20 sm:py-28 bg-gradient-to-b from-secondary/40 to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-5">
              Why Choose <span className="gradient-text">{BRAND_NAME}</span>?
            </h2>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
              We make social media growth simple, fast, and affordable.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 max-w-6xl mx-auto">
            {features.map((feature, idx) => (
              <div
                key={feature.title}
                className="p-7 sm:p-8 rounded-2xl bg-card border-2 border-border/50 hover:border-primary/40 shadow-lg hover:shadow-xl hover:-translate-y-2 transition-all duration-300 text-center group bg-gradient-to-b from-card to-secondary/20"
              >
                <div className={`w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-5 sm:mb-6 rounded-2xl ${feature.bg} flex items-center justify-center ${feature.color} group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg sm:text-xl font-display font-bold text-foreground mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Simple How It Works */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-lg text-muted-foreground">
              Get started in 3 simple steps
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { step: "1", title: "Create Account", desc: "Sign up for free in seconds" },
                { step: "2", title: "Add Funds", desc: "Deposit using any payment method" },
                { step: "3", title: "Place Order", desc: "Select service and watch it grow" },
              ].map((item, idx) => (
                <div key={item.step} className="relative text-center">
                  {/* Connector Line */}
                  {idx < 2 && (
                    <div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                  )}
                  <div className="relative z-10">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-3xl font-bold shadow-xl">
                      {item.step}
                    </div>
                    <h3 className="text-xl font-display font-bold text-foreground mb-2">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Only show for non-logged-in users */}
      {!user && (
        <section className="py-16 sm:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className="relative overflow-hidden rounded-3xl p-8 sm:p-12 md:p-16 text-center"
              style={{
                background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 50%, hsl(270 70% 55%) 100%)',
              }}
            >
              {/* Pattern */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,white_0%,transparent_50%)]" />
              <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
              <div className="absolute bottom-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />

              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white mb-4">
                  Ready to Grow Your Social Media?
                </h2>
                <p className="text-lg text-white/85 max-w-xl mx-auto mb-8">
                  Create a free account and start placing orders in minutes.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button
                    size="xl"
                    asChild
                    className="w-full sm:w-auto bg-white text-primary hover:bg-white/90 shadow-xl font-bold"
                  >
                    <Link to="/register" className="gap-2">
                      Get Started Free
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="xl"
                    asChild
                    className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10"
                  >
                    <Link to="/login">Sign In</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 border-t border-border bg-card/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg">
                  <img src={logoIcon} alt={BRAND_NAME} className="w-full h-full object-cover" />
                </div>
                <span className="text-xl font-display font-bold gradient-text">{BRAND_NAME}</span>
              </Link>
              <p className="text-sm text-muted-foreground mb-4">
                India's most trusted SMM panel for social media growth.
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-success" />
                <span>100% Secure</span>
              </div>
            </div>

            {/* Links */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/services" className="text-muted-foreground hover:text-primary transition-colors">Services</Link></li>
                <li><Link to="/api-docs" className="text-muted-foreground hover:text-primary transition-colors">API Docs</Link></li>
                <li><Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">Login</Link></li>
                <li><Link to="/register" className="text-muted-foreground hover:text-primary transition-colors">Register</Link></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact Us</Link></li>
                <li><Link to="/support" className="text-muted-foreground hover:text-primary transition-colors">Help Center</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">Terms</Link></li>
                <li><Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors">Privacy</Link></li>
                <li><Link to="/refund" className="text-muted-foreground hover:text-primary transition-colors">Refund</Link></li>
              </ul>
            </div>
          </div>

          {/* Bottom */}
          <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
            <span className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
              All systems operational
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

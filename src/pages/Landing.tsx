import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import {
  Zap,
  Shield,
  Clock,
  TrendingUp,
  DollarSign,
  Users,
  ArrowRight,
  Star,
  CheckCircle2,
  Globe,
  Headphones,
  BarChart3,
  Play,
  ChevronRight,
} from "lucide-react";
import { BRAND_NAME, BRAND_TAGLINE, BRAND_URL } from "@/lib/brand";
import logoIcon from "@/assets/logo-icon.png";

const features = [
  {
    icon: <Zap className="w-6 h-6" />,
    title: "Lightning Fast Delivery",
    description: "Orders start within seconds. Watch your metrics grow in real-time with our instant delivery system.",
    gradient: "from-amber-500 to-orange-500",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Enterprise Security",
    description: "Bank-grade encryption protects your data. We never share information with third parties.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: "24/7 Expert Support",
    description: "Our dedicated team is available around the clock to help you succeed.",
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: "Smart Drip-Feed",
    description: "Organic growth patterns that look natural. Schedule deliveries over hours or days.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: <DollarSign className="w-6 h-6" />,
    title: "Competitive Pricing",
    description: "Wholesale rates available. Volume discounts up to 50% for resellers.",
    gradient: "from-green-500 to-emerald-500",
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Powerful API",
    description: "Full REST API access for seamless integration with your platform or business.",
    gradient: "from-rose-500 to-red-500",
  },
];

const stats = [
  { value: "50M+", label: "Orders Delivered", icon: <BarChart3 className="w-5 h-5" /> },
  { value: "100K+", label: "Active Users", icon: <Users className="w-5 h-5" /> },
  { value: "99.9%", label: "Uptime SLA", icon: <Shield className="w-5 h-5" /> },
  { value: "24/7", label: "Support", icon: <Headphones className="w-5 h-5" /> },
];

const testimonials = [
  {
    name: "Alex Morgan",
    role: "Social Media Manager",
    company: "TechStart Inc.",
    content: "The best SMM panel I've used in 5 years. Fast delivery, reliable service, and their support team actually responds within minutes.",
    rating: 5,
    avatar: "AM",
  },
  {
    name: "Sarah Chen",
    role: "Content Creator",
    company: "500K+ Followers",
    content: "The drip-feed feature helped me grow organically without any flags. My engagement rates have never been higher.",
    rating: 5,
    avatar: "SC",
  },
  {
    name: "Mike Johnson",
    role: "Agency Owner",
    company: "Digital Growth Co.",
    content: "Their API integration was seamless. We've processed over 10,000 orders for our clients without a single issue.",
    rating: 5,
    avatar: "MJ",
  },
];

const platforms = [
  { name: "Instagram", color: "from-pink-500 to-purple-500" },
  { name: "YouTube", color: "from-red-500 to-red-600" },
  { name: "TikTok", color: "from-gray-800 to-gray-900" },
  { name: "Twitter", color: "from-blue-400 to-blue-500" },
  { name: "Facebook", color: "from-blue-600 to-blue-700" },
  { name: "Telegram", color: "from-sky-400 to-sky-500" },
  { name: "Twitch", color: "from-purple-500 to-purple-600" },
  { name: "Discord", color: "from-indigo-500 to-indigo-600" },
  { name: "LinkedIn", color: "from-blue-700 to-blue-800" },
  { name: "Spotify", color: "from-green-500 to-green-600" },
];

const benefits = [
  "No password required",
  "Instant order processing",
  "Real followers & engagement",
  "Refund guarantee",
  "Free support",
  "Secure payment",
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />

      {/* Hero Section - Premium Design */}
      <section className="relative pt-24 sm:pt-32 pb-16 sm:pb-24 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute top-60 -left-40 w-[400px] h-[400px] bg-accent/15 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '-2s' }} />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-t from-primary/5 to-transparent rounded-full blur-3xl" />
          
          {/* Grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,black,transparent)]" />
        </div>

        <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-center max-w-5xl mx-auto"
          >
            {/* Trust Badge */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 text-primary text-sm font-semibold mb-6 sm:mb-8 backdrop-blur-sm"
            >
              <div className="flex -space-x-1">
                <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
              </div>
              <span>Trusted by 100,000+ customers worldwide</span>
              <ChevronRight className="w-4 h-4" />
            </motion.div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold text-foreground leading-[1.1] mb-6 sm:mb-8 tracking-tight">
              {BRAND_TAGLINE}
              <span className="block mt-2 sm:mt-4 gradient-text">
                Grow Faster Than Ever
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10 leading-relaxed">
              The most reliable SMM panel with instant delivery, enterprise-grade security, 
              and the best prices in the market. Start growing your social presence today.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-8 sm:mb-12">
              <Button variant="hero" size="xl" asChild className="w-full sm:w-auto">
                <Link to="/register" className="gap-2">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild className="w-full sm:w-auto gap-2">
                <Link to="/services">
                  <Play className="w-4 h-4" />
                  View Services
                </Link>
              </Button>
            </div>

            {/* Benefits Strip */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {benefits.slice(0, 4).map((benefit) => (
                <div key={benefit} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-16 sm:mt-24 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 max-w-5xl mx-auto"
          >
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                whileHover={{ y: -5, scale: 1.02 }}
                className="relative text-center p-4 sm:p-6 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/60 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all duration-300 group"
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative z-10">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-primary">
                    {stat.icon}
                  </div>
                  <p className="text-2xl sm:text-3xl md:text-4xl font-display font-bold gradient-text mb-1">
                    {stat.value}
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground font-medium">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-secondary/30 to-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-4">
              Why Choose Us
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-display font-bold text-foreground mb-4 sm:mb-6">
              Everything You Need to Grow
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful features designed to help you scale your social media presence effectively and safely.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8 }}
                className="relative p-6 sm:p-8 rounded-2xl bg-card border border-border/60 hover:border-primary/40 shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden"
              >
                {/* Gradient accent */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` }} />
                
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-white mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg sm:text-xl font-display font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>

                {/* Decorative */}
                <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-sm font-semibold mb-4">
              <Globe className="w-4 h-4 inline mr-1" />
              All Platforms
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-display font-bold text-foreground mb-4 sm:mb-6">
              Every Platform, One Dashboard
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Manage all your social media growth from a single, powerful dashboard.
            </p>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-3 sm:gap-4 max-w-4xl mx-auto">
            {platforms.map((platform, idx) => (
              <motion.div
                key={platform.name}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ scale: 1.1, y: -4 }}
                className={`px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r ${platform.color} text-white font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all cursor-default`}
              >
                {platform.name}
              </motion.div>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-sm text-muted-foreground mt-8"
          >
            + 50 more platforms supported
          </motion.p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-24 bg-gradient-to-b from-background to-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12 sm:mb-16"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-warning/10 text-warning text-sm font-semibold mb-4">
              <Star className="w-4 h-4 inline mr-1 fill-warning" />
              Customer Reviews
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-display font-bold text-foreground mb-4">
              Loved by Thousands
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="p-6 sm:p-8 rounded-2xl bg-card border border-border/60 hover:border-primary/30 shadow-sm hover:shadow-lg transition-all"
              >
                {/* Stars */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-warning text-warning" />
                  ))}
                </div>
                
                <p className="text-sm sm:text-base text-foreground mb-6 leading-relaxed">
                  "{testimonial.content}"
                </p>
                
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.name}</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      {testimonial.role} • {testimonial.company}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl p-8 sm:p-12 md:p-16 text-center"
            style={{
              background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 50%, hsl(270 70% 55%) 100%)',
            }}
          >
            {/* Decorative elements */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
            <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute bottom-10 right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
            
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-display font-bold text-white mb-4 sm:mb-6">
                Ready to Grow Your Social Media?
              </h2>
              <p className="text-base sm:text-lg text-white/85 max-w-2xl mx-auto mb-8 sm:mb-10">
                Join thousands of satisfied customers and start growing your social media presence today. 
                No credit card required to start.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button
                  size="xl"
                  asChild
                  className="w-full sm:w-auto bg-white text-primary hover:bg-white/90 shadow-xl font-bold"
                >
                  <Link to="/register" className="gap-2">
                    Create Free Account
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="xl"
                  asChild
                  className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10"
                >
                  <Link to="/contact">Contact Sales</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 sm:py-16 border-t border-border bg-card/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg">
                  <img src={logoIcon} alt={BRAND_NAME} className="w-full h-full object-cover" />
                </div>
                <span className="text-xl font-display font-bold gradient-text">{BRAND_NAME}</span>
              </Link>
              <p className="text-sm text-muted-foreground mb-4">
                The most trusted SMM panel for social media growth. Fast, reliable, secure.
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4 text-success" />
                <span>SSL Secured</span>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Quick Links</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/services" className="text-muted-foreground hover:text-primary transition-colors">Services</Link></li>
                <li><Link to="/api-docs" className="text-muted-foreground hover:text-primary transition-colors">API Documentation</Link></li>
                <li><Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">Login</Link></li>
                <li><Link to="/register" className="text-muted-foreground hover:text-primary transition-colors">Register</Link></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Support</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact Us</Link></li>
                <li><Link to="/dashboard/support" className="text-muted-foreground hover:text-primary transition-colors">Help Center</Link></li>
                <li><a href="mailto:support@digitalfame.store" className="text-muted-foreground hover:text-primary transition-colors">Email Support</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-foreground mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/terms" className="text-muted-foreground hover:text-primary transition-colors">Terms of Service</Link></li>
                <li><Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link to="/refund" className="text-muted-foreground hover:text-primary transition-colors">Refund Policy</Link></li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                All systems operational
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

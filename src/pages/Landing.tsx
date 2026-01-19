import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import {
  Rocket,
  Shield,
  Clock,
  TrendingUp,
  DollarSign,
  Users,
  ArrowRight,
  Star,
} from "lucide-react";
import heroWoman from "@/assets/hero-woman.jpg";

const features = [
  {
    icon: <Rocket className="w-6 h-6" />,
    title: "Instant Delivery",
    description: "Most orders start within seconds and complete quickly.",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Secure & Private",
    description: "Your data is encrypted and never shared with third parties.",
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: "24/7 Support",
    description: "Round-the-clock support team ready to help you anytime.",
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: "Drip-Feed Orders",
    description: "Spread delivery over time for natural organic growth.",
  },
  {
    icon: <DollarSign className="w-6 h-6" />,
    title: "Best Prices",
    description: "Competitive pricing with bulk discounts available.",
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Reseller API",
    description: "Full API access to resell our services and earn.",
  },
];

const stats = [
  { value: "50M+", label: "Orders Delivered" },
  { value: "100K+", label: "Active Users" },
  { value: "99.9%", label: "Uptime" },
  { value: "24/7", label: "Support" },
];

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Social Media Manager",
    content: "Best SMM panel I've used. Fast delivery and great support!",
    rating: 5,
  },
  {
    name: "Rahul Verma",
    role: "Influencer",
    content: "The drip-feed feature is a game changer for organic growth.",
    rating: 5,
  },
  {
    name: "Anjali Patel",
    role: "Agency Owner",
    content: "Their API integration was seamless. Great for reselling.",
    rating: 5,
  },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute top-20 -left-40 w-80 h-80 bg-accent/20 rounded-full blur-3xl" />
        </div>

        <div className="container relative mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6">
                <Rocket className="w-4 h-4" />
                #1 SMM Panel for Social Media Growth
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground leading-tight mb-6">
                Grow Your Social Media
                <span className="block gradient-text">Faster Than Ever</span>
              </h1>

              <p className="text-lg text-muted-foreground max-w-xl mb-8">
                The most reliable SMM panel with instant delivery, 24/7 support,
                and the best prices in the market. Join 100K+ satisfied customers.
              </p>

              <div className="flex flex-col sm:flex-row items-start gap-4">
                <Button variant="hero" size="xl" asChild>
                  <Link to="/register" className="gap-2">
                    Get Started Free
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="xl" asChild>
                  <Link to="/services">Browse Services</Link>
                </Button>
              </div>
            </motion.div>

            {/* Right Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                {/* Decorative elements */}
                <div className="absolute -top-4 -left-4 w-72 h-72 bg-gradient-to-br from-primary/30 to-accent/30 rounded-full blur-3xl" />
                <div className="absolute -bottom-4 -right-4 w-72 h-72 bg-gradient-to-br from-accent/30 to-primary/30 rounded-full blur-3xl" />
                
                {/* Main image */}
                <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border/50">
                  <img
                    src={heroWoman}
                    alt="Social media marketing expert"
                    className="w-full h-auto object-cover"
                  />
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background/20 to-transparent" />
                </div>

                {/* Floating stats cards */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="absolute -bottom-6 -left-6 px-4 py-3 rounded-xl bg-card border border-border shadow-lg"
                >
                  <p className="text-2xl font-bold gradient-text">50M+</p>
                  <p className="text-xs text-muted-foreground">Orders Delivered</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="absolute -top-4 -right-4 px-4 py-3 rounded-xl bg-card border border-border shadow-lg"
                >
                  <p className="text-2xl font-bold text-success">99.9%</p>
                  <p className="text-xs text-muted-foreground">Uptime</p>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Mobile Stats */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 lg:hidden"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="text-center p-4 rounded-xl bg-card border border-border shadow-md"
              >
                <p className="text-2xl font-display font-bold gradient-text">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              Why Choose SmartSMM?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We provide the best tools and features to help you grow your social
              media presence effectively.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Platforms Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              All Major Platforms Supported
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We support all popular social media platforms with hundreds of
              services to choose from.
            </p>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-4">
            {[
              "Instagram",
              "YouTube",
              "TikTok",
              "Twitter",
              "Facebook",
              "Telegram",
              "Twitch",
              "Discord",
              "LinkedIn",
              "Spotify",
            ].map((platform) => (
              <motion.div
                key={platform}
                whileHover={{ scale: 1.05 }}
                className="px-6 py-3 rounded-xl bg-card border border-border hover:border-primary/50 text-foreground font-medium shadow-sm hover:shadow-md transition-all"
              >
                {platform}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
              What Our Customers Say
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-card border border-border"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <Star
                      key={i}
                      className="w-5 h-5 fill-warning text-warning"
                    />
                  ))}
                </div>
                <p className="text-foreground mb-4">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold text-foreground">
                    {testimonial.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {testimonial.role}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary to-accent p-12 md:p-16 text-center"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-display font-bold text-primary-foreground mb-4">
                Ready to Grow Your Social Media?
              </h2>
              <p className="text-lg text-primary-foreground/80 max-w-2xl mx-auto mb-8">
                Join thousands of satisfied customers and start growing your
                social media presence today.
              </p>
              <Button
                variant="secondary"
                size="xl"
                asChild
                className="bg-background text-foreground hover:bg-background/90"
              >
                <Link to="/register" className="gap-2">
                  Create Free Account
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-md">
                <span className="text-base font-bold text-white">S</span>
              </div>
              <span className="text-lg font-display font-bold text-foreground">
                SmartSMM
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <Link to="/services" className="hover:text-foreground transition-colors">
                Services
              </Link>
              <Link to="/pricing" className="hover:text-foreground transition-colors">
                Pricing
              </Link>
              <Link to="/api-docs" className="hover:text-foreground transition-colors">
                API
              </Link>
              <Link to="/terms" className="hover:text-foreground transition-colors">
                Terms
              </Link>
              <Link to="/privacy" className="hover:text-foreground transition-colors">
                Privacy
              </Link>
            </div>

            <p className="text-sm text-muted-foreground">
              © 2025 SmartSMM. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;

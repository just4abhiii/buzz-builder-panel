import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useTransform } from "framer-motion";
import { useState } from "react";
import {
  ArrowRight,
  Instagram,
  Star,
  Sparkles,
  Heart,
  Play,
  X,
} from "lucide-react";
import { BRAND_NAME } from "@/lib/brand";

// Import fashion images
import heroImage from "@/assets/hero-fashion.jpg";
import aboutImage from "@/assets/about-portrait.jpg";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import gallery4 from "@/assets/gallery-4.jpg";

const galleryItems = [
  { src: gallery1, category: "Street Style", title: "Urban Chic" },
  { src: gallery2, category: "Evening", title: "Elegant Nights" },
  { src: gallery3, category: "Editorial", title: "Bold & Beautiful" },
  { src: gallery4, category: "Casual", title: "Effortless Style" },
];

const testimonials = [
  {
    name: "Sarah M.",
    text: "Absolutely stunning experience! The service exceeded all my expectations.",
    rating: 5,
  },
  {
    name: "Emily R.",
    text: "Professional, stylish, and truly understands modern fashion.",
    rating: 5,
  },
  {
    name: "Jessica K.",
    text: "The best decision I made for my brand's visual identity.",
    rating: 5,
  },
];

const Landing = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 1.1]);

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-16 md:h-20">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl md:text-3xl font-serif font-bold tracking-tight">
                <span className="gold-text">Elegance</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {["Home", "About", "Gallery", "Blog", "Contact"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest"
                >
                  {item}
                </a>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" className="hidden md:flex" asChild>
                <Link to="/login">Sign In</Link>
              </Button>
              <Button variant="default" size="sm" className="btn-shimmer" asChild>
                <Link to="/register">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative h-screen min-h-[700px] flex items-center">
        <motion.div 
          className="absolute inset-0 z-0"
          style={{ opacity: heroOpacity, scale: heroScale }}
        >
          <img
            src={heroImage}
            alt="Fashion Hero"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />
        </motion.div>

        <div className="container relative z-10 mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm font-medium mb-6"
            >
              <Sparkles className="w-4 h-4" />
              Style That Speaks
            </motion.div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-white leading-[0.95] mb-6 text-shadow">
              Elegance
              <span className="block text-primary mt-2">&amp; Attitude</span>
            </h1>

            <p className="text-lg md:text-xl text-white/80 max-w-lg mb-8 leading-relaxed">
              Discover timeless fashion that celebrates your unique style. 
              Where sophistication meets modern confidence.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg" 
                className="btn-shimmer bg-primary hover:bg-primary/90 text-primary-foreground px-8 h-14 text-base"
              >
                Explore Looks
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-white/30 text-white hover:bg-white/10 px-8 h-14 text-base backdrop-blur-sm"
              >
                <Play className="mr-2 w-5 h-5" />
                Watch Story
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60"
        >
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/60 rounded-full animate-pulse" />
          </div>
        </motion.div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 md:py-32 bg-secondary/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative"
            >
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src={aboutImage}
                  alt="About"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-primary text-primary-foreground px-6 py-4 rounded-xl shadow-xl">
                <p className="text-3xl font-serif font-bold">10+</p>
                <p className="text-sm opacity-80">Years Experience</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
            >
              <span className="text-primary font-medium uppercase tracking-widest text-sm">About Us</span>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mt-4 mb-6">
                Where Fashion Meets 
                <span className="block gradient-text">Passion</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                We believe in the transformative power of style. Our mission is to help you 
                discover and express your unique fashion identity through carefully curated 
                looks and personalized styling experiences.
              </p>
              <p className="text-muted-foreground leading-relaxed mb-8">
                With over a decade of experience in the fashion industry, we've helped 
                thousands of clients unlock their style potential and feel confident in 
                every moment.
              </p>
              
              <div className="flex flex-wrap gap-8 mb-8">
                {[
                  { value: "500+", label: "Happy Clients" },
                  { value: "50+", label: "Brand Collabs" },
                  { value: "100%", label: "Satisfaction" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <p className="text-3xl font-serif font-bold gradient-text">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                ))}
              </div>

              <Button size="lg" className="btn-shimmer">
                Learn More
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium uppercase tracking-widest text-sm">Portfolio</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mt-4 mb-4">
              Style <span className="gradient-text">Gallery</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Explore our collection of stunning fashion photography and style inspiration.
            </p>
          </motion.div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {["All", "Casual", "Evening", "Street Style", "Editorial"].map((cat) => (
              <button
                key={cat}
                className="px-5 py-2 rounded-full text-sm font-medium transition-all border border-border hover:border-primary hover:text-primary"
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {galleryItems.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="gallery-item aspect-[3/4]"
                onClick={() => setSelectedImage(item.src)}
              >
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 z-20 flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="text-primary text-xs uppercase tracking-wider">{item.category}</span>
                  <h3 className="text-white font-serif text-lg font-semibold">{item.title}</h3>
                </div>
                <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Heart className="w-6 h-6 text-white hover:text-primary cursor-pointer transition-colors" />
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button variant="outline" size="lg">
              View All Photos
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2"
            onClick={() => setSelectedImage(null)}
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={selectedImage}
            alt="Gallery"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
          />
        </motion.div>
      )}

      {/* Testimonials */}
      <section className="py-20 md:py-32 bg-foreground text-background">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium uppercase tracking-widest text-sm">Testimonials</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold mt-4">
              What Clients <span className="text-primary">Say</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-background/5 border border-background/10"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-background/80 mb-4 leading-relaxed">"{item.text}"</p>
                <p className="font-semibold">{item.name}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section id="blog" className="py-20 md:py-32">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium uppercase tracking-widest text-sm">Trends</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mt-4">
              Style <span className="gradient-text">Blog</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Summer Trends 2026", date: "Jan 15, 2026", author: "Emma Style" },
              { title: "Accessorize Like a Pro", date: "Jan 10, 2026", author: "Sophie Chen" },
              { title: "Street Style Secrets", date: "Jan 5, 2026", author: "Mia Rose" },
            ].map((post, index) => (
              <motion.article
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden mb-4">
                  <img
                    src={galleryItems[index]?.src || gallery1}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex gap-4 text-sm text-muted-foreground mb-2">
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.author}</span>
                </div>
                <h3 className="text-xl font-serif font-semibold group-hover:text-primary transition-colors">
                  {post.title}
                </h3>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 md:py-32 bg-secondary/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <span className="text-primary font-medium uppercase tracking-widest text-sm">Get In Touch</span>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mt-4 mb-4">
                Let's <span className="gradient-text">Connect</span>
              </h2>
              <p className="text-muted-foreground text-lg">
                Ready to elevate your style? We'd love to hear from you.
              </p>
            </motion.div>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-6 bg-card p-8 rounded-2xl shadow-lg border border-border"
            >
              <div className="grid md:grid-cols-2 gap-6">
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full px-4 py-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  className="w-full px-4 py-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                />
              </div>
              <input
                type="text"
                placeholder="Subject"
                className="w-full px-4 py-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
              <textarea
                placeholder="Your Message"
                rows={5}
                className="w-full px-4 py-3 rounded-lg bg-background border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
              />
              <Button size="lg" className="w-full btn-shimmer h-14 text-base">
                Send Message
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.form>

            {/* Social Links */}
            <div className="flex justify-center gap-4 mt-8">
              {[
                { icon: Instagram, label: "Instagram" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-foreground text-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-serif font-bold mb-4">
                <span className="text-primary">Elegance</span>
              </h3>
              <p className="text-background/60 text-sm leading-relaxed">
                Where fashion meets passion. Discover your unique style journey with us.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm text-background/60">
                <li><a href="#home" className="hover:text-primary transition-colors">Home</a></li>
                <li><a href="#about" className="hover:text-primary transition-colors">About</a></li>
                <li><a href="#gallery" className="hover:text-primary transition-colors">Gallery</a></li>
                <li><a href="#contact" className="hover:text-primary transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-background/60">
                <li><a href="#" className="hover:text-primary transition-colors">Personal Styling</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Brand Collabs</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Photoshoots</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Consulting</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Newsletter</h4>
              <p className="text-sm text-background/60 mb-4">Subscribe for style tips & updates</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Your email"
                  className="flex-1 px-4 py-2 rounded-lg bg-background/10 border border-background/20 text-background placeholder:text-background/40 text-sm"
                />
                <Button size="sm" className="btn-shimmer">
                  Join
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t border-background/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-background/60">
              © {new Date().getFullYear()} Elegance. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-background/60">
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Login/Dashboard Link for SMM Panel */}
      <div className="fixed bottom-4 right-4 z-40">
        <Button asChild variant="default" size="sm" className="shadow-lg">
          <Link to="/dashboard">
            Dashboard →
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default Landing;

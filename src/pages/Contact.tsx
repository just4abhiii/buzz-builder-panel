import Navbar from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { BRAND_NAME, BRAND } from "@/lib/brand";
import { Mail, MessageSquare, Clock, MapPin, Phone, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const Contact = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast.success("Message sent successfully! We'll get back to you within 24 hours.");
    setIsSubmitting(false);
    (e.target as HTMLFormElement).reset();
  };

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, hsl(250 40% 99%) 0%, hsl(255 35% 97%) 50%, hsl(250 30% 98%) 100%)' }}>
      {/* Background Gradient Blobs */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-primary/20 via-purple/15 to-pink/10 blur-[120px]" />
        <div className="absolute top-1/2 -left-32 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-primary/12 via-purple/10 to-pink/8 blur-[100px]" />
        <div className="absolute bottom-20 right-1/4 w-[400px] h-[400px] rounded-full bg-gradient-to-tl from-purple/15 via-pink/10 to-primary/8 blur-[100px]" />
      </div>

      <Navbar />

      <section className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-6xl mx-auto"
          >
            {/* Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 mb-6">
                <MessageSquare className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                Contact Us
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Have questions or need help? We're here to assist you. Reach out to us and we'll respond as quickly as possible.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Contact Info Cards */}
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                      <Mail className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Email Support</h3>
                      <p className="text-muted-foreground text-sm mb-2">
                        Send us an email anytime
                      </p>
                      <a 
                        href={`mailto:${BRAND.contact.email}`}
                        className="text-primary hover:underline font-medium"
                      >
                        {BRAND.contact.email}
                      </a>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-success/10 border border-success/20 flex items-center justify-center shrink-0">
                      <Clock className="w-6 h-6 text-success" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Response Time</h3>
                      <p className="text-muted-foreground text-sm mb-2">
                        We typically respond within
                      </p>
                      <span className="text-success font-semibold">24 Hours</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple/10 border border-purple/20 flex items-center justify-center shrink-0">
                      <MessageSquare className="w-6 h-6 text-purple" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Live Support</h3>
                      <p className="text-muted-foreground text-sm mb-2">
                        For registered users
                      </p>
                      <Link to="/support" className="text-primary hover:underline font-medium">
                        Open Support Ticket
                      </Link>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-pink/10 border border-pink/20 flex items-center justify-center shrink-0">
                      <MapPin className="w-6 h-6 text-pink" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Business Hours</h3>
                      <p className="text-muted-foreground text-sm">
                        Monday - Sunday<br />
                        24/7 Online Support
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Contact Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="lg:col-span-2"
              >
                <div className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 md:p-8 hover:border-primary/30 transition-all duration-300">
                  <h2 className="text-2xl font-semibold text-foreground mb-6">
                    Send us a Message
                  </h2>
                  
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Your Name *
                        </label>
                        <Input 
                          placeholder="John Doe"
                          required
                          className="h-12 bg-background/50 border-primary/20 focus:border-primary/40"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">
                          Email Address *
                        </label>
                        <Input 
                          type="email"
                          placeholder="john@example.com"
                          required
                          className="h-12 bg-background/50 border-primary/20 focus:border-primary/40"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Subject *
                      </label>
                      <Input 
                        placeholder="How can we help you?"
                        required
                        className="h-12 bg-background/50 border-primary/20 focus:border-primary/40"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">
                        Message *
                      </label>
                      <Textarea 
                        placeholder="Please describe your query in detail..."
                        required
                        className="min-h-[150px] resize-none bg-background/50 border-primary/20 focus:border-primary/40"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      className="w-full h-12 gap-2 rounded-xl shadow-lg shadow-primary/20"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>Sending...</>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              </motion.div>
            </div>

            {/* FAQ Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-16"
            >
              <h2 className="text-2xl font-semibold text-foreground mb-6 text-center">
                Frequently Asked Questions
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                  <h3 className="font-semibold text-foreground mb-2">How long does order delivery take?</h3>
                  <p className="text-muted-foreground text-sm">
                    Most orders start within minutes and complete within the estimated timeframe shown on the service page.
                  </p>
                </div>
                <div className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                  <h3 className="font-semibold text-foreground mb-2">What payment methods do you accept?</h3>
                  <p className="text-muted-foreground text-sm">
                    We accept UPI, Credit/Debit Cards, Net Banking, and Cryptocurrency payments.
                  </p>
                </div>
                <div className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                  <h3 className="font-semibold text-foreground mb-2">Is my information secure?</h3>
                  <p className="text-muted-foreground text-sm">
                    Yes, we use industry-standard encryption and never ask for passwords. Your privacy is our priority.
                  </p>
                </div>
                <div className="rounded-2xl bg-card/80 backdrop-blur-sm border border-primary/15 p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
                  <h3 className="font-semibold text-foreground mb-2">Do you offer refunds?</h3>
                  <p className="text-muted-foreground text-sm">
                    Yes, we offer refunds for undelivered orders. Please check our <Link to="/refund" className="text-primary hover:underline">Refund Policy</Link> for details.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {BRAND_NAME}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Contact;

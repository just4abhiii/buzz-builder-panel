import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { BRAND_NAME } from "@/lib/brand";

const Terms = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-32 pb-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6">
              Terms of Service
            </h1>
            <p className="text-muted-foreground mb-8">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>

            <div className="prose prose-lg max-w-none">
              <div className="space-y-8">
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">1. Acceptance of Terms</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    By accessing and using {BRAND_NAME}, you accept and agree to be bound by the terms and 
                    provisions of this agreement. If you do not agree to these terms, please do not use our service.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">2. Description of Service</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {BRAND_NAME} provides social media marketing services including but not limited to followers, 
                    likes, views, and engagement services for various social media platforms. We reserve the right 
                    to modify or discontinue the service at any time without notice.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">3. User Responsibilities</h2>
                  <ul className="text-muted-foreground space-y-2">
                    <li>• You must be at least 18 years old to use this service</li>
                    <li>• You are responsible for maintaining the confidentiality of your account</li>
                    <li>• You agree not to use the service for any illegal or unauthorized purpose</li>
                    <li>• You must not violate any laws in your jurisdiction</li>
                    <li>• You are responsible for all activity that occurs under your account</li>
                  </ul>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">4. Payment Terms</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    All payments are processed securely. Prices are subject to change without notice. 
                    Refunds are available under our refund policy for services not delivered as described.
                    Your account balance is non-refundable except in cases of service failure.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">5. Service Delivery</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We strive to deliver all orders within the estimated timeframe. Delivery times may vary 
                    based on service type and demand. We are not responsible for delays caused by third-party 
                    platforms or technical issues beyond our control.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">6. Limitation of Liability</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {BRAND_NAME} shall not be liable for any indirect, incidental, special, consequential, 
                    or punitive damages resulting from your use of or inability to use the service. 
                    Our total liability shall not exceed the amount paid by you in the past 12 months.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">7. Contact Information</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    If you have any questions about these Terms of Service, please contact us through our 
                    <Link to="/dashboard/support" className="text-primary hover:underline mx-1">support page</Link>
                    or email us at support@{BRAND_NAME.toLowerCase()}.com
                  </p>
                </section>
              </div>
            </div>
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

export default Terms;

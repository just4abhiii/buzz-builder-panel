import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import { motion } from "framer-motion";
import { BRAND_NAME } from "@/lib/brand";
import { Shield } from "lucide-react";

const Privacy = () => {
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
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground">
                Privacy Policy
              </h1>
            </div>
            <p className="text-muted-foreground mb-8">
              Last updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>

            <div className="prose prose-lg max-w-none">
              <div className="space-y-8">
                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">1. Information We Collect</h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We collect information you provide directly to us, including:
                  </p>
                  <ul className="text-muted-foreground space-y-2">
                    <li>• Account information (name, email address, password)</li>
                    <li>• Payment information (processed securely through third-party providers)</li>
                    <li>• Order history and preferences</li>
                    <li>• Communications with our support team</li>
                    <li>• Usage data and analytics</li>
                  </ul>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">2. How We Use Your Information</h2>
                  <ul className="text-muted-foreground space-y-2">
                    <li>• To provide, maintain, and improve our services</li>
                    <li>• To process transactions and send related information</li>
                    <li>• To send you technical notices and support messages</li>
                    <li>• To respond to your comments and questions</li>
                    <li>• To prevent fraud and abuse of our services</li>
                    <li>• To comply with legal obligations</li>
                  </ul>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">3. Information Sharing</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We do not sell, trade, or otherwise transfer your personal information to third parties 
                    except as described in this policy. We may share information with service providers who 
                    assist us in operating our website and conducting our business, provided they agree to 
                    keep this information confidential.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">4. Data Security</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We implement appropriate security measures to protect your personal information against 
                    unauthorized access, alteration, disclosure, or destruction. This includes encryption, 
                    secure servers, and regular security audits. However, no method of transmission over the 
                    Internet is 100% secure.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">5. Cookies and Tracking</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We use cookies and similar technologies to enhance your experience, analyze trends, 
                    and administer the website. You can control cookie settings through your browser 
                    preferences. Disabling cookies may limit some features of our service.
                  </p>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">6. Your Rights</h2>
                  <ul className="text-muted-foreground space-y-2">
                    <li>• Access and receive a copy of your personal data</li>
                    <li>• Correct inaccurate personal information</li>
                    <li>• Request deletion of your personal data</li>
                    <li>• Object to processing of your personal data</li>
                    <li>• Data portability rights</li>
                  </ul>
                </section>

                <section className="rounded-xl bg-card border border-border p-6 md:p-8">
                  <h2 className="text-xl font-semibold text-foreground mb-4">7. Contact Us</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    If you have any questions about this Privacy Policy, please contact us through our 
                    <Link to="/dashboard/support" className="text-primary hover:underline mx-1">support page</Link>
                    or email us at privacy@{BRAND_NAME.toLowerCase()}.com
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

export default Privacy;
